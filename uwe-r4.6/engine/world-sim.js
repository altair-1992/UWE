// Off-screen simulation (factions, diplomacy, settlements, NPC growth) driven by elapsed in-world time. Entry point: simulateWorldElapsed.
// DEBUG: odd world events -> read S.worldSim.events / the chronicle.
// ------------------------------------------------------------
    // in-world minutes -> 'Year N, Day N, HH:MM' using the world's calendar
    function formatClock(S, mins = 0) {
      if (typeof uweFormatCalendarClock === 'function') return uweFormatCalendarClock(S, mins);
      const W = getWorld(S), mpd = W.calendar?.minutesPerDay || 1440, dpy = W.calendar?.daysPerYear || 365;
      const totalDays = Math.floor(Math.max(0, Number(mins) || 0) / mpd), mm = Math.floor(Math.max(0, Number(mins) || 0) % mpd);
      return `Year ${(W.calendar?.startYear ?? 1000) + Math.floor(totalDays / dpy)}, Day ${(totalDays % dpy) + 1}, ${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`;
    }

    // Deterministic, bounded background simulation. This creates low-impact
    // off-screen activity records for already-known NPCs and the player's known
    // faction; it never invents permanent NPCs or silently changes relationships.
    // stable numeric hash so off-screen sim is deterministic per seed
    function worldSimHash(text) {
      let h = 2166136261;
      for (let i = 0; i < String(text).length; i++) {
        h ^= String(text).charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
    }

    // slug id for a faction name
    function worldSimFactionKey(name) {
      return `faction_${worldSimHash(String(name || '').trim().toLowerCase()).toString(36)}`;
    }

    // order-independent key for a faction pair
    function worldSimDiplomacyKey(aId, bId) {
      return [String(aId || ''), String(bId || '')].sort().join('__');
    }

    // ensures S.worldSim exists with factions, settlements, events, diplomacy
    function normalizeWorldSimulation(S) {
      if (!S.worldSim || typeof S.worldSim !== 'object') S.worldSim = {};
      const sim = S.worldSim;
      sim.lastSimulatedMinute = Math.max(0, Number.isFinite(Number(sim.lastSimulatedMinute))
        ? Number(sim.lastSimulatedMinute) : (Number(S.t) || 0));
      sim.events = Array.isArray(sim.events) ? sim.events.filter(e => e && typeof e === 'object').slice(-120) : [];
      // The activity feed is deliberately short; the chronicle is the durable campaign record.
      sim.history = Array.isArray(sim.history) ? sim.history.filter(e => e && typeof e === 'object').slice(-500) : [];
      sim.npcActivities = sim.npcActivities && typeof sim.npcActivities === 'object' ? sim.npcActivities : {};
      sim.npcProfiles = sim.npcProfiles && typeof sim.npcProfiles === 'object' ? sim.npcProfiles : {};
      sim.factions = sim.factions && typeof sim.factions === 'object' ? sim.factions : {};
      sim.diplomacy = sim.diplomacy && typeof sim.diplomacy === 'object' ? sim.diplomacy : {};
      sim.settlements = sim.settlements && typeof sim.settlements === 'object' ? sim.settlements : {};
      sim.tradeRoutes = Array.isArray(sim.tradeRoutes) ? sim.tradeRoutes.filter(x => x && typeof x === 'object').slice(0, 500) : [];
      for (const [key, relation] of Object.entries(sim.diplomacy)) {
        if (!relation || typeof relation !== 'object') { delete sim.diplomacy[key]; continue; }
        relation.aId = String(relation.aId || '');
        relation.bId = String(relation.bId || '');
        relation.aName = String(relation.aName || sim.factions[relation.aId]?.name || 'Unknown faction').slice(0, 100);
        relation.bName = String(relation.bName || sim.factions[relation.bId]?.name || 'Unknown faction').slice(0, 100);
        relation.score = cl(Math.round(Number(relation.score) || 0), -100, 100);
        relation.updatedMinute = Math.max(0, Number(relation.updatedMinute) || 0);
      }
      for (const [id, settlement] of Object.entries(sim.settlements)) {
        if (!settlement || typeof settlement !== 'object') { delete sim.settlements[id]; continue; }
        settlement.id = String(settlement.id || id);
        settlement.name = String(settlement.name || 'Unnamed settlement').slice(0, 100);
        settlement.region = String(settlement.region || S.char?.loc || 'Unknown region').slice(0, 120);
        settlement.ownerFactionId = String(settlement.ownerFactionId || '');
        settlement.population = cl(Math.floor(Number(settlement.population) || 0), 0, 1000000000000);
        settlement.prosperity = cl(Math.round(Number(settlement.prosperity) || 50), 0, 100);
        settlement.security = cl(Math.round(Number(settlement.security) || 50), 0, 100);
        settlement.updatedMinute = Math.max(0, Number(settlement.updatedMinute) || 0);
        const eco = settlement.economy && typeof settlement.economy === 'object' ? settlement.economy : {};
        settlement.economy = { treasury: cl(Number(eco.treasury) || 0, -1000000000000, 1000000000000), infrastructure: cl(Math.round(Number(eco.infrastructure) || 0), 0, 100), resources: eco.resources && typeof eco.resources === 'object' ? eco.resources : {}, lastEconomyMinute: Math.max(0, Number(eco.lastEconomyMinute) || 0) };
        for (const [rid, stock] of Object.entries(settlement.economy.resources)) {
          if (!stock || typeof stock !== 'object') { delete settlement.economy.resources[rid]; continue; }
          stock.stock = cl(Number(stock.stock) || 0, 0, 1000000000000);
          stock.productionPerDay = cl(Number(stock.productionPerDay) || 0, 0, 1000000000);
          stock.consumptionPerDay = cl(Number(stock.consumptionPerDay) || 0, 0, 1000000000);
          stock.basePrice = cl(Number(stock.basePrice) || 1, 0.001, 1000000000);
          stock.price = cl(Number(stock.price) || stock.basePrice, 0.001, 1000000000);
        }
      }
      sim.tradeRoutes = sim.tradeRoutes.map((route, i) => ({
        id: String(route.id || `trade_route_${i}`), name: String(route.name || 'Trade route').slice(0, 100),
        fromId: String(route.fromId || ''), toId: String(route.toId || ''), resourceId: String(route.resourceId || ''),
        quantityPerDay: cl(Number(route.quantityPerDay) || 0, 0, 1000000000), active: route.active !== false,
        lastTradeMinute: Math.max(0, Number(route.lastTradeMinute) || 0)
      })).filter(r => r.fromId !== r.toId && r.fromId && r.toId && r.resourceId && r.quantityPerDay > 0);
      sim.totalTicks = Math.max(0, Math.floor(Number(sim.totalTicks) || 0));
      sim.totalEvents = Math.max(0, Math.floor(Number(sim.totalEvents) || sim.events.length));

      // Backfill profiles for known NPCs without overwriting player-defined details.
      for (const [id, rel] of Object.entries(S.rel || {})) {
        if (!rel || !String(rel.name || '').trim()) continue;
        const old = sim.npcProfiles[id] && typeof sim.npcProfiles[id] === 'object' ? sim.npcProfiles[id] : {};
        const scheduleEntries = Array.isArray(old.scheduleEntries) && typeof uweNormalizeScheduleWindowRecord === 'function'
          ? old.scheduleEntries.slice(0, 32).map(entry => uweNormalizeScheduleWindowRecord(entry, S)).filter(Boolean)
          : [];
        sim.npcProfiles[id] = {
          goal: String(old.goal || '').slice(0, 240),
          schedule: String(old.schedule || '').slice(0, 320),
          scheduleEntries,
          faction: String(old.faction || '').slice(0, 100),
          priority: cl(Math.round(Number(old.priority) || 2), 1, 5),
          behaviour: ['balanced','ambitious','cautious','social','independent'].includes(String(old.behaviour || '').toLowerCase()) ? String(old.behaviour).toLowerCase() : 'balanced',
          initiative: cl(Math.round(Number(old.initiative) || 50), 1, 100),
          riskTolerance: cl(Math.round(Number(old.riskTolerance) || 50), 1, 100),
          sociability: cl(Math.round(Number(old.sociability) || 50), 1, 100),
          focus: String(old.focus || '').slice(0, 160),
          lastDecisionMinute: Math.max(0, Number(old.lastDecisionMinute) || 0),
          lastActivityMinute: Math.max(0, Number(old.lastActivityMinute) || 0)
        };
      }

      // Normalize political records while preserving campaign-defined fields.
      for (const [fid, faction] of Object.entries(sim.factions)) {
        if (!faction || typeof faction !== 'object') { delete sim.factions[fid]; continue; }
        faction.name = String(faction.name || 'Unnamed faction').slice(0, 100);
        faction.goal = String(faction.goal || '').slice(0, 240);
        faction.stance = String(faction.stance || 'neutral').slice(0, 40);
        faction.relation = cl(Math.round(Number(faction.relation) || 0), -100, 100);
        faction.members = Array.isArray(faction.members) ? [...new Set(faction.members.map(x => String(x || '')).filter(Boolean))].slice(0, 500) : [];
        faction.leaderNpcId = String(faction.leaderNpcId || '');
        faction.rankLabels = Array.isArray(faction.rankLabels) ? faction.rankLabels.map(x => String(x || '').slice(0, 50)).filter(Boolean).slice(0, 20) : ['Recruit', 'Member', 'Veteran', 'Officer', 'Leader'];
        faction.lastActivityMinute = Math.max(0, Number(faction.lastActivityMinute) || 0);
      }

      const playerFaction = String(S.options?.faction || '').trim();
      if (playerFaction && playerFaction.toLowerCase() !== 'unaffiliated') {
        const key = worldSimFactionKey(playerFaction);
        const old = sim.factions[key] && typeof sim.factions[key] === 'object' ? sim.factions[key] : {};
        sim.factions[key] = {
          ...old,
          name: playerFaction,
          goal: String(old.goal || 'Maintain its position and pursue its established interests.').slice(0, 240),
          stance: String(old.stance || 'neutral').slice(0, 40),
          relation: cl(Math.round(Number(old.relation) || 0), -100, 100),
          lastActivityMinute: Math.max(0, Number(old.lastActivityMinute) || 0)
        };
      }
      return sim;
    }

    // appends an off-screen event to the world chronicle (capped)
    function recordWorldChronicle(sim, event) {
      if (!sim || !event || event.canonStatus !== 'confirmed') return false;
      if (!Array.isArray(sim.history)) sim.history = [];
      const id = String(event.id || '');
      if (!id || sim.history.some(entry => entry.id === id)) return false;
      sim.history.push({
        id, minute: Math.max(0, Number(event.minute) || 0),
        clock: String(event.clock || ''), kind: String(event.kind || 'world_event'),
        actor: String(event.actor || 'World event').slice(0, 120),
        location: String(event.location || '').slice(0, 160),
        summary: String(event.summary || 'A world event was confirmed.').slice(0, 1200),
        causeEventIds: Array.isArray(event.causeEventIds) ? [...new Set(event.causeEventIds.map(String))].filter(x => x && x !== id).slice(0, 5) : [],
        campaignEventId: String(event.campaignEventId || '').slice(0, 180),
        campaignCauseEventIds: Array.isArray(event.campaignCauseEventIds) ? [...new Set(event.campaignCauseEventIds.map(String))].filter(x => x && x !== event.campaignEventId).slice(0, 16) : [],
        consequence: event.consequence && typeof event.consequence === 'object' ? JSON.parse(JSON.stringify(event.consequence)) : null
      });
      sim.history = sim.history.slice(-500);
      return true;
    }

    // links a new event to earlier events that plausibly caused it
    function findWorldEventCauses(sim, event) {
      const history = Array.isArray(sim?.history) ? sim.history : [];
      const keys = [event?.factionId, event?.settlementId].filter(Boolean).map(String);
      const actor = String(event?.actor || '').toLowerCase();
      const location = String(event?.location || '').toLowerCase();
      const matches = history.filter(entry => {
        if (keys.length && (entry.consequence?.factionId || entry.consequence?.settlementId || entry.factionId || entry.settlementId)) {
          const entryKeys = [entry.factionId, entry.settlementId, entry.consequence?.factionId, entry.consequence?.settlementId].filter(Boolean).map(String);
          if (keys.some(k => entryKeys.includes(k))) return true;
        }
        return (!!actor && String(entry.actor || '').toLowerCase() === actor)
          || (!!location && String(entry.location || '').toLowerCase() === location);
      });
      return matches.slice(-3).map(entry => entry.campaignEventId || entry.id);
    }

    // applies an event's effect to factions/settlements/diplomacy
    function applyWorldSimConsequence(S, event) {
      const sim = normalizeWorldSimulation(S);
      const c = event?.consequence;
      if (!c || typeof c !== 'object') return false;
      if (c.type === 'faction_membership') {
        const faction = sim.factions[c.factionId];
        const npcId = String(c.npcId || '');
        if (!faction || !npcId || !S.rel?.[npcId] || !String(S.rel[npcId].name || '').trim()) return false;
        faction.members = Array.isArray(faction.members) ? faction.members : [];
        const action = c.action === 'leave' ? 'leave' : 'join';
        if (action === 'join') {
          if (!faction.members.includes(npcId)) faction.members.push(npcId);
          const profile = sim.npcProfiles[npcId] || (sim.npcProfiles[npcId] = {});
          profile.faction = faction.name;
        } else {
          faction.members = faction.members.filter(id => id !== npcId);
          if (faction.leaderNpcId === npcId) faction.leaderNpcId = '';
          if (String(sim.npcProfiles[npcId]?.faction || '').toLowerCase() === faction.name.toLowerCase()) sim.npcProfiles[npcId].faction = '';
        }
        faction.lastActivityMinute = Number(S.t) || Number(event.minute) || 0;
        return true;
      }
      if (c.type === 'faction_leadership') {
        const faction = sim.factions[c.factionId];
        const npcId = String(c.npcId || '');
        if (!faction || !npcId || !(faction.members || []).includes(npcId) || !S.rel?.[npcId]) return false;
        faction.leaderNpcId = npcId;
        faction.lastActivityMinute = Number(S.t) || Number(event.minute) || 0;
        return true;
      }
      if (c.type === 'territory_control') {
        const settlement = sim.settlements[c.settlementId];
        const faction = c.factionId ? sim.factions[c.factionId] : null;
        if (!settlement || (c.factionId && !faction)) return false;
        settlement.ownerFactionId = c.factionId || '';
        settlement.updatedMinute = Number(S.t) || Number(event.minute) || 0;
        return true;
      }
      if (c.type === 'diplomacy') {
        const a = sim.factions[c.aId], b = sim.factions[c.bId];
        if (!a || !b || c.aId === c.bId) return false;
        const key = worldSimDiplomacyKey(c.aId, c.bId);
        const old = sim.diplomacy[key] || { aId: c.aId, bId: c.bId, aName: a.name, bName: b.name, score: 0 };
        sim.diplomacy[key] = { ...old, aId: c.aId, bId: c.bId, aName: a.name, bName: b.name,
          score: cl(Math.round(Number(old.score || 0) + Number(c.delta || 0)), -100, 100), updatedMinute: Number(S.t) || Number(event.minute) || 0 };
        return true;
      }
      if (c.type === 'settlement') {
        const settlement = sim.settlements[c.settlementId];
        if (!settlement) return false;
        if (c.metric === 'prosperity') settlement.prosperity = cl(settlement.prosperity + Number(c.delta || 0), 0, 100);
        else if (c.metric === 'security') settlement.security = cl(settlement.security + Number(c.delta || 0), 0, 100);
        else return false;
        settlement.updatedMinute = Number(S.t) || Number(event.minute) || 0;
        return true;
      }
      if (c.type === 'economy_adjustment') {
        const settlement = sim.settlements[c.settlementId];
        if (!settlement) return false;
        const record = settlement.economy.resources[c.resourceId];
        if (!record) return false;
        if (c.metric === 'stock') record.stock = cl(record.stock + Number(c.delta || 0), 0, 1000000000000);
        else if (c.metric === 'production') record.productionPerDay = cl(record.productionPerDay + Number(c.delta || 0), 0, 1000000000);
        else return false;
        settlement.updatedMinute = Number(S.t) || Number(event.minute) || 0;
        return true;
      }
      if (c.type === 'social_bond') {
        const fromId = String(c.fromId || ''), toId = String(c.toId || '');
        const allowed = ['friend', 'ally', 'mentor', 'rival', 'colleague'];
        if (!fromId || !toId || fromId === toId || !allowed.includes(String(c.linkType || ''))) return false;
        const known = id => id === 'player' || !!S.npcRecords?.[id] || !!S.rel?.[id];
        if (!known(fromId) || !known(toId)) return false;
        if (typeof rgsNormalizeState === 'function') rgsNormalizeState(S);
        const result = rgsCreateRelationship(S, {
          id: `social_sim_${worldSimHash(`${event.id}|${fromId}|${toId}`).toString(36)}`,
          fromCharacterId: fromId, toCharacterId: toId, type: c.linkType,
          notes: `Established through a confirmed off-screen social interaction. ${String(c.notes || '').slice(0, 300)}`,
          start: event.clock || formatClock(S, event.minute || 0), status: 'active'
        }, { eventId: `rgs_world_${worldSimHash(String(event.id)).toString(36)}`, timestamp: event.minute || S.t || 0 });
        if (!result.ok && result.reason !== 'duplicate_relationship') return false;
        for (const id of [fromId, toId]) {
          if (id === 'player' || !S.rel?.[id]) continue;
          const rel = S.rel[id];
          if (rel && typeof rel === 'object') {
            const delta = cl(Number(c.affectionDelta) || 0, -3, 3);
            rel.affection = cl((Number(rel.affection) || 0) + delta, -100, 100);
          }
        }
        return true;
      }
      return false;
    }

    // time-of-day bucket for NPC routines
    function worldSimPeriod(minute, S) {
      if (typeof uweCalendarPeriodAt === 'function') return uweCalendarPeriodAt(minute, S);
      const mpd = getWorld(S).calendar?.minutesPerDay || 1440, mins = Math.floor(Math.max(0, minute) % mpd), hour = Math.floor(mins / 60);
      if (hour < 6) return 'Night';
      if (hour < 12) return 'Morning';
      if (hour < 18) return 'Afternoon';
      return 'Evening';
    }

    // what an NPC profile normally does in a period
    function worldSimScheduledActivity(profile, period, minute = null, S = null) {
      if (Number.isFinite(Number(minute)) && Array.isArray(profile?.scheduleEntries)) {
        const scheduled = profile.scheduleEntries.find(entry => typeof uweScheduleWindowActive === 'function' && uweScheduleWindowActive(minute, entry, S));
        if (scheduled) return String(scheduled.activity || '').slice(0, 200);
      }
      const schedule = String(profile?.schedule || '');
      const match = schedule.split(/[;\\n]+/).map(x => x.trim()).find(x => x.toLowerCase().startsWith(period.toLowerCase() + ':'));
      return match ? match.slice(match.indexOf(':') + 1).trim().slice(0, 160) : '';
    }

    // Selects a bounded autonomous action from the NPC's role, goal, behaviour
    // and personality settings. Decisions create reports only; they do not
    // silently mutate relationships, inventory, resources or faction status.
    // seeded choice of an NPC action
    function worldSimNpcDecision(npc, period, seed, minute = null, S = null) {
      const p = npc.profile || {};
      const role = String(npc.role || '').toLowerCase();
      const goal = String(p.goal || '').toLowerCase();
      const focus = String(p.focus || '').trim();
      const behaviour = String(p.behaviour || 'balanced').toLowerCase();
      const initiative = cl(Number(p.initiative) || 50, 1, 100);
      const risk = cl(Number(p.riskTolerance) || 50, 1, 100);
      const social = cl(Number(p.sociability) || 50, 1, 100);
      const options = [
        { action: 'pursued focused training or study', weight: 20 + (goal.match(/train|cultivat|study|learn|master|power|skill/) ? 35 : 0) + (behaviour === 'ambitious' ? 18 : 0) },
        { action: 'worked toward a personal or professional objective', weight: 18 + (goal.match(/work|craft|business|wealth|career|build|create/) ? 35 : 0) },
        { action: 'maintained social ties and exchanged information', weight: 12 + Math.round(social * 0.35) + (behaviour === 'social' ? 22 : 0) },
        { action: 'handled household, family, or community responsibilities', weight: 16 + (/spouse|family|child|parent|sibling/.test(role) ? 24 : 0) },
        { action: 'investigated an opportunity or gathered information', weight: 10 + Math.round(initiative * 0.25) + (behaviour === 'independent' ? 18 : 0) },
        { action: 'reviewed plans and avoided unnecessary risks', weight: 8 + Math.round((100 - risk) * 0.25) + (behaviour === 'cautious' ? 25 : 0) },
        { action: 'pursued a calculated opportunity despite uncertainty', weight: 5 + Math.round(risk * 0.3) + (behaviour === 'ambitious' ? 12 : 0) }
      ];
      if (focus) options.push({ action: `focused on ${focus}`, weight: 30 + Math.round(initiative * 0.2) });
      const total = options.reduce((sum, item) => sum + Math.max(1, item.weight), 0);
      let roll = worldSimHash(`${seed}|npc_decision|${npc.id}`) % total;
      let chosen = options[0];
      for (const item of options) { roll -= Math.max(1, item.weight); if (roll < 0) { chosen = item; break; } }
      const scheduled = worldSimScheduledActivity(p, period, minute, S);
      return { action: scheduled || chosen.action, focus: focus || (goal ? String(p.goal).slice(0, 100) : 'personal priorities'), behaviour };
    }

    // NPC age at a given world minute
    function npcAgeAt(S, npcId, atMinute = Number(S?.t) || 0) {
      const dossier = S?.npcRecords?.[npcId];
      if (!dossier || dossier.ageBase === null || dossier.ageBase === undefined || dossier.ageBase === '') return null;
      const baseAge = Number(dossier.ageBase);
      if (!Number.isFinite(baseAge) || baseAge < 0) return null;
      const anchor = Math.max(0, Number(dossier.ageAnchorMinute) || 0);
      const elapsedMinutes = Math.max(0, (Math.max(0, Number(atMinute) || 0) - anchor));
      const W = getWorld(S);
      const elapsedYears = typeof uweCalendarElapsedYears === 'function'
        ? Math.floor(uweCalendarElapsedYears(elapsedMinutes, S))
        : Math.floor(elapsedMinutes / (Math.max(1, Number(W.calendar?.minutesPerDay) || 1440) * Math.max(1, Number(W.calendar?.daysPerYear) || 365)));
      return cl(Math.floor(baseAge) + elapsedYears, 0, 100000);
    }

    // refreshes every NPC's age
    function updateNpcAges(S, atMinute = Number(S?.t) || 0) {
      if (!S || !S.npcRecords || typeof S.npcRecords !== 'object') return;
      for (const [id, dossier] of Object.entries(S.npcRecords)) {
        if (!dossier || typeof dossier !== 'object') continue;
        const age = npcAgeAt(S, id, atMinute);
        if (age !== null) dossier.age = age;
      }
    }

    // which life stage an NPC is in
    function npcDevelopmentStageIndex(S, dossier) {
      const stages = Array.isArray(getWorld(S).progression?.stages) ? getWorld(S).progression.stages : [];
      const development = dossier?.development || {};
      let index = stages.findIndex((stage, i) => String(stage?.id || `stage_${i + 1}`) === String(development.stageId || ''));
      if (index < 0) {
        const current = String(dossier?.progression || '').trim().toLocaleLowerCase();
        if (current) index = stages.findIndex(stage => String(stage?.name || '').trim().toLocaleLowerCase() === current);
      }
      return index;
    }

    // NPC advancement is opt-in and uses the campaign's configured progression order.
    // It never guesses a character's current stage from an unrelated free-form label.
    // advances NPC growth over an interval
    function simulateNpcDevelopmentTick(S, minute, intervalHours) {
      const generated = [];
      const stages = Array.isArray(getWorld(S).progression?.stages) ? getWorld(S).progression.stages : [];
      if (stages.length < 2) return generated;
      normalizeNpcDossiers(S);
      const sim = normalizeWorldSimulation(S);
      for (const [id, dossier] of Object.entries(S.npcRecords || {})) {
        const development = dossier?.development;
        if (!development?.enabled || Number(development.trainingHoursPerDay) <= 0) continue;
        const dossierStatus = String(dossier.status || 'Active').toLowerCase();
        const bondStatus = String(S.rel?.[id]?.status || 'Active').toLowerCase();
        if ([dossierStatus, bondStatus].some(status => ['deceased', 'dead', 'missing'].includes(status))) continue;
        if (minute <= Number(development.lastTickMinute || 0)) continue;
        development.lastTickMinute = minute;
        const stageIndex = npcDevelopmentStageIndex(S, dossier);
        if (stageIndex < 0 || stageIndex >= stages.length - 1) continue;
        const trainingHours = cl(Number(development.trainingHoursPerDay) || 0, 0, 16) * (cl(Number(intervalHours) || 1, 1, 24) / 24);
        const requiredHours = cl(Number(development.requiredHoursPerStage) || 160, 10, 100000);
        const aptitudeFactor = 0.65 + cl(Number(development.aptitude) || 50, 1, 100) / 200;
        const disciplineFactor = 0.75 + cl(Number(development.discipline) || 50, 1, 100) / 200;
        const gain = (trainingHours / requiredHours) * 100 * aptitudeFactor * disciplineFactor;
        const accumulated = Math.max(0, Number(development.progress || 0)) + gain;
        if (accumulated < 100) {
          development.progress = cl(accumulated, 0, 99.99);
          continue;
        }

        const previousStage = stages[stageIndex];
        const stagesGained = Math.max(1, Math.floor(accumulated / 100));
        const nextIndex = Math.min(stages.length - 1, stageIndex + stagesGained);
        if (nextIndex === stageIndex) {
          development.progress = 99.99;
          continue;
        }
        const nextStage = stages[nextIndex];
        development.progress = nextIndex === stages.length - 1 ? 0 : cl(accumulated - ((nextIndex - stageIndex) * 100), 0, 99.99);
        development.stageId = String(nextStage.id || `stage_${nextIndex + 1}`);
        dossier.progression = String(nextStage.name || `Stage ${nextIndex + 1}`);
        dossier.updatedClock = formatClock(S, minute);
        const clock = formatClock(S, minute);
        const detail = `${dossier.name} advanced independently from ${previousStage.name || 'the previous stage'} to ${nextStage.name || 'the next stage'} through their recorded training. This advancement was enabled in their NPC development profile.`;
        const lifeEvent = {
          id: `npc_advance_${id}_${minute}`,
          type: 'Independent advancement',
          minute,
          clock,
          detail
        };
        dossier.lifeEvents = [...(Array.isArray(dossier.lifeEvents) ? dossier.lifeEvents : []), lifeEvent].slice(-40);
        dossier.history = [dossier.history, `${clock}: ${detail}`].filter(Boolean).join('\n').slice(-2000);
        const event = {
          id: `sim_${minute}_npc_breakthrough_${id}`,
          minute,
          clock,
          kind: 'npc_breakthrough',
          actorId: id,
          actor: dossier.name,
          canonStatus: 'confirmed',
          summary: detail
        };
        sim.events.push(event);
        recordWorldChronicle(sim, event);
        sim.totalEvents++;
        generated.push(event);
      }
      return generated;
    }

    // Deterministic settlement economy. Stocks, prices and trade are bounded and
    // processed once per simulation tick; no campaign NPC or faction is invented.
    // advances settlement prosperity/economy over an interval
    function simulateSettlementEconomyTick(S, minute, intervalHours) {
      const sim = normalizeWorldSimulation(S);
      const days = cl(Number(intervalHours) || 1, 1, 24) / 24;
      const reports = [];
      const settlements = sim.settlements;
      for (const settlement of Object.values(settlements)) {
        const economy = settlement.economy;
        if (minute <= Number(economy.lastEconomyMinute || 0)) continue;
        for (const [resourceId, record] of Object.entries(economy.resources)) {
          const before = record.stock;
          record.stock = cl(before + (record.productionPerDay - record.consumptionPerDay) * days, 0, 1000000000000);
          const dailyDemand = Math.max(0, record.consumptionPerDay);
          const coverageDays = dailyDemand > 0 ? record.stock / dailyDemand : Infinity;
          const scarcity = dailyDemand > 0 ? cl(30 / Math.max(1, coverageDays), 0.5, 3.5) : 1;
          const infrastructureFactor = 1 - (economy.infrastructure / 500);
          record.price = cl(record.basePrice * scarcity * infrastructureFactor, record.basePrice * 0.25, record.basePrice * 5);
          if (before > 0 && record.stock <= 0 && record.consumptionPerDay > 0) {
            reports.push({ id: `economy_shortage_${settlement.id}_${resourceId}_${minute}`, minute, clock: formatClock(S, minute), kind: 'economic_shortage', actor: settlement.name, canonStatus: 'confirmed', summary: `${settlement.name} has exhausted its recorded ${resourceId} stock. Production and consumption settings remain unchanged; further shortage depends on future supply.` });
          }
        }
        // Modest annual population drift based on living conditions.
        const annualRate = cl(((settlement.prosperity - 50) * 0.00035) + ((settlement.security - 50) * 0.00025), -0.02, 0.03);
        if (settlement.population > 0 && annualRate !== 0) {
          const change = Math.round(settlement.population * annualRate * (days / 365));
          settlement.population = cl(settlement.population + change, 0, 1000000000000);
        }
        economy.lastEconomyMinute = minute;
      }
      for (const route of sim.tradeRoutes) {
        if (!route.active || minute <= Number(route.lastTradeMinute || 0)) continue;
        const from = settlements[route.fromId], to = settlements[route.toId];
        const source = from?.economy?.resources?.[route.resourceId];
        const target = to?.economy?.resources?.[route.resourceId];
        if (!from || !to || !source || !target) { route.lastTradeMinute = minute; continue; }
        const requested = route.quantityPerDay * days;
        const moved = Math.min(source.stock, requested);
        if (moved > 0) {
          source.stock = cl(source.stock - moved, 0, 1000000000000);
          target.stock = cl(target.stock + moved, 0, 1000000000000);
          const unitPrice = (source.price + target.price) / 2;
          const value = moved * unitPrice;
          from.economy.treasury = cl(from.economy.treasury + value, -1000000000000, 1000000000000);
          to.economy.treasury = cl(to.economy.treasury - value, -1000000000000, 1000000000000);
        }
        route.lastTradeMinute = minute;
      }
      return reports;
    }

    // MAIN off-screen simulation; runs after each turn for elapsed time. DEBUG: odd world events start here
    function simulateWorldElapsed(S, targetMinute, cfg = {}) {
      const sim = normalizeWorldSimulation(S);
      const requestedTarget = Math.max(0, Number(targetMinute) || 0);
      // Simulation time is monotonic. A stale/backward caller must not rewind the
      // cursor, age NPCs backwards, or make already-processed ticks eligible again.
      const target = Math.max(requestedTarget, sim.lastSimulatedMinute);
      // Character aging is part of the world's calendar, not an optional background event.
      // It therefore continues even when background activity generation is disabled.
      updateNpcAges(S, target);
      const from = sim.lastSimulatedMinute;
      if (cfg.backgroundSim === false) {
        sim.lastSimulatedMinute = target;
        return [];
      }

      const intervalHours = cl(Math.round(Number(cfg.backgroundSimRate) || 6), 1, 24);
      const interval = intervalHours * (typeof uweCalendarConfig === 'function' ? uweCalendarConfig(S).minutesPerHour : 60);
      const maxDays = cl(Math.round(Number(cfg.maxCatchupDays) || 14), 1, 90);
      const catchupMinutes = typeof uweCalendarCatchupMinutes === 'function' ? uweCalendarCatchupMinutes(maxDays, S) : maxDays * 1440;
      const maxTicks = Math.max(1, Math.ceil(catchupMinutes / interval));
      let firstTick = Math.floor(from / interval) + 1;
      const lastTick = Math.floor(target / interval);
      const totalTicks = Math.max(0, lastTick - firstTick + 1);
      if (totalTicks > maxTicks) firstTick = lastTick - maxTicks + 1;

      const generated = [];
      const npcList = Object.entries(S.rel || {})
        .filter(([id, r]) => {
          const dossierStatus = String(S.npcRecords?.[id]?.status || '').toLowerCase();
          const bondStatus = String(r?.status || '').toLowerCase();
          return r && String(r.name || '').trim()
            && !['deceased', 'dead', 'missing'].includes(dossierStatus)
            && !['deceased', 'dead', 'missing'].includes(bondStatus);
        })
        .map(([id, r]) => ({ id, name: String(r.name).trim(), role: String(r.role || 'acquaintance').toLowerCase(), profile: sim.npcProfiles[id] || {} }));
      const region = String(S.char?.loc || 'the surrounding region').trim();
      const worldId = String(S.worldConfig?.id || S.worldConfig?.name || 'world');
      const factionList = Object.entries(sim.factions).map(([id, f]) => ({ id, ...f })).filter(f => f.name);

      for (let tick = firstTick; tick <= lastTick; tick++) {
        const minute = tick * interval;
        const seed = `${worldId}|${tick}|${Math.floor(minute / (typeof uweCalendarConfig === 'function' ? uweCalendarConfig(S).minutesPerDay : 1440))}`;
        const roll = worldSimHash(seed) % 100;
        sim.totalTicks++;
        // Opted-in NPCs train and may advance even on ticks with no ambient event.
        generated.push(...simulateNpcDevelopmentTick(S, minute, intervalHours));
        const economyReports = simulateSettlementEconomyTick(S, minute, intervalHours);
        for (const report of economyReports) { sim.events.push(report); recordWorldChronicle(sim, report); generated.push(report); sim.totalEvents++; }
        if (roll >= 23) continue;

        const pick = worldSimHash(`${seed}|actor`);
        let event;
        if (npcList.length && (pick % 100) < 70) {
          const npc = npcList[pick % npcList.length];
          const period = worldSimPeriod(minute, S);
          const decision = worldSimNpcDecision(npc, period, seed, minute, S);
          const goalText = npc.profile.goal ? ` Their stated goal is: ${npc.profile.goal}.` : '';
          event = {
            id: `sim_${tick}_${npc.id}`, minute, clock: formatClock(S, minute), kind: 'npc_activity',
            actorId: npc.id, actor: npc.name, location: String(S.npcRecords?.[npc.id]?.location || region), period,
            decision: decision.action, focus: decision.focus, behaviour: decision.behaviour,
            summary: `${npc.name} ${decision.action}.${goalText} This is an inferred off-screen decision, not a confirmed change to relationships, possessions, status or resources.`
          };
          sim.npcActivities[npc.id] = { minute, clock: event.clock, period, decision: decision.action, focus: decision.focus, behaviour: decision.behaviour, summary: event.summary };
          npc.profile.lastActivityMinute = minute;
          npc.profile.lastDecisionMinute = minute;
        } else if (npcList.length >= 2 && (pick % 100) < 85) {
          const firstIndex = pick % npcList.length;
          const secondOffset = 1 + (worldSimHash(`${seed}|social_pair`) % (npcList.length - 1));
          const first = npcList[firstIndex];
          const second = npcList[(firstIndex + secondOffset) % npcList.length];
          const firstProfile = first.profile || {}, secondProfile = second.profile || {};
          const socialScore = (Number(firstProfile.sociability || 50) + Number(secondProfile.sociability || 50)) / 2;
          const rivalry = worldSimHash(`${seed}|social_tone`) % 100 >= socialScore + 25;
          const linkType = rivalry ? 'rival' : (worldSimHash(`${seed}|social_kind`) % 100 < 35 ? 'ally' : 'friend');
          const firstLocation = String(S.npcRecords?.[first.id]?.location || '').trim();
          const secondLocation = String(S.npcRecords?.[second.id]?.location || '').trim();
          const sameFaction = firstProfile.faction && secondProfile.faction && firstProfile.faction.toLowerCase() === secondProfile.faction.toLowerCase();
          const context = sameFaction ? `Their recorded faction affiliations overlap (${firstProfile.faction}).` : (firstLocation && secondLocation && firstLocation.toLowerCase() === secondLocation.toLowerCase() ? `They are both recorded in ${firstLocation}.` : 'Their paths crossed through ordinary social or professional circumstances.');
          event = {
            id: `sim_${tick}_social_${worldSimHash(`${first.id}|${second.id}`).toString(36)}`,
            minute, clock: formatClock(S, minute), kind: 'social_proposal',
            actor: `${first.name} / ${second.name}`, canonStatus: 'unconfirmed',
            consequence: { type: 'social_bond', fromId: first.id, toId: second.id, linkType, affectionDelta: 0, notes: context },
            summary: `${first.name} and ${second.name} had a notable ${linkType === 'rival' ? 'competitive or adversarial' : 'constructive social'} interaction. ${context} A ${linkType} connection is proposed, not established, until confirmed.`
          };
        } else if (sim.settlements && Object.keys(sim.settlements).length && (pick % 100) < 24) {
          const settlements = Object.values(sim.settlements);
          const settlement = settlements[pick % settlements.length];
          const metric = (worldSimHash(`${seed}|settlement_metric`) % 2) ? 'prosperity' : 'security';
          const delta = (worldSimHash(`${seed}|settlement_delta`) % 2) ? 2 : -2;
          event = {
            id: `sim_${tick}_settlement_${settlement.id}`, minute, clock: formatClock(S, minute), kind: 'settlement_proposal',
            actor: settlement.name, settlementId: settlement.id, canonStatus: 'unconfirmed',
            consequence: { type: 'settlement', settlementId: settlement.id, metric, delta },
            summary: `${settlement.name}: a minor ${metric} development has been proposed (${delta > 0 ? '+' : ''}${delta}). This is only a report until confirmed.`
          };
        } else if (factionList.length >= 2 && (pick % 100) < 48) {
          const a = factionList[pick % factionList.length];
          const b = factionList[(pick + 1 + (worldSimHash(`${seed}|pair`) % (factionList.length - 1))) % factionList.length];
          const delta = (worldSimHash(`${seed}|diplomacy_delta`) % 2) ? 3 : -3;
          event = {
            id: `sim_${tick}_diplomacy_${worldSimDiplomacyKey(a.id, b.id)}`, minute, clock: formatClock(S, minute), kind: 'diplomacy_proposal',
            actor: `${a.name} / ${b.name}`, canonStatus: 'unconfirmed',
            consequence: { type: 'diplomacy', aId: a.id, bId: b.id, delta },
            summary: `${a.name} and ${b.name}: a minor diplomatic shift has been proposed (${delta > 0 ? '+' : ''}${delta} relation). No change is established unless confirmed.`
          };
        } else if (factionList.length && npcList.length && (pick % 100) < 60) {
          const faction = factionList[pick % factionList.length];
          const members = Array.isArray(faction.members) ? faction.members : [];
          const candidates = npcList.filter(n => !members.includes(n.id) && String(n.profile?.faction || '').toLowerCase() !== String(faction.name).toLowerCase());
          if (candidates.length) {
            const npc = candidates[worldSimHash(`${seed}|recruit_candidate`) % candidates.length];
            event = {
              id: `sim_${tick}_recruit_${faction.id}_${npc.id}`, minute, clock: formatClock(S, minute), kind: 'faction_membership_proposal',
              actor: npc.name, factionId: faction.id, canonStatus: 'unconfirmed',
              consequence: { type: 'faction_membership', action: 'join', factionId: faction.id, npcId: npc.id },
              summary: `${npc.name} has shown interest in joining ${faction.name}, whose stated priority is ${faction.goal || 'pursuing its organizational interests'}. Membership is only proposed; no affiliation changes until confirmed.`
            };
          }
        } else if (factionList.length && factionList.some(f => (f.members || []).length) && (pick % 100) < 72) {
          const eligible = factionList.filter(f => (f.members || []).length);
          const faction = eligible[pick % eligible.length];
          const memberId = faction.members[worldSimHash(`${seed}|leader_candidate`) % faction.members.length];
          if (memberId && memberId !== faction.leaderNpcId && S.rel?.[memberId]) {
            event = {
              id: `sim_${tick}_leadership_${faction.id}_${memberId}`, minute, clock: formatClock(S, minute), kind: 'faction_leadership_proposal',
              actor: `${S.rel[memberId].name} / ${faction.name}`, factionId: faction.id, canonStatus: 'unconfirmed',
              consequence: { type: 'faction_leadership', factionId: faction.id, npcId: memberId },
              summary: `${S.rel[memberId].name} has emerged as a possible leadership candidate within ${faction.name}. This is a succession or appointment proposal, not a recorded change of leadership.`
            };
          }
        } else if (factionList.length && Object.keys(sim.settlements || {}).length && (pick % 100) < 82) {
          const faction = factionList[pick % factionList.length];
          const settlements = Object.values(sim.settlements).filter(x => x.ownerFactionId !== faction.id);
          if (settlements.length) {
            const settlement = settlements[worldSimHash(`${seed}|territory_target`) % settlements.length];
            event = {
              id: `sim_${tick}_territory_${faction.id}_${settlement.id}`, minute, clock: formatClock(S, minute), kind: 'territory_proposal',
              actor: faction.name, factionId: faction.id, canonStatus: 'unconfirmed',
              consequence: { type: 'territory_control', factionId: faction.id, settlementId: settlement.id },
              summary: `${faction.name} has considered extending its influence over ${settlement.name}. This is an ambition or political claim only; ownership remains unchanged unless confirmed.`
            };
          }
        }
        if (!event && factionList.length) {
          const faction = factionList[pick % factionList.length];
          const developments = [
            'A senior member advanced an internal proposal, but its adoption is unconfirmed.',
            'A resource or personnel concern prompted discussion among faction members; no final decision is recorded.',
            'A dispute over priorities surfaced within the organization and remains unresolved.',
            'The faction reviewed its external posture. No alliance, feud, or territorial change is established.'
          ];
          const impactRoll = worldSimHash(`${seed}|impact`) % 100;
          event = {
            id: `sim_${tick}_${faction.id}`, minute, clock: formatClock(S, minute), kind: 'faction_proposal',
            actor: faction.name, factionId: faction.id, location: region,
            impact: impactRoll < 8 ? 'major_proposal' : impactRoll < 38 ? 'moderate_proposal' : 'minor_proposal',
            canonStatus: 'unconfirmed',
            summary: `${faction.name}: ${developments[worldSimHash(`${seed}|faction`) % developments.length]}${faction.goal ? ` Its stated priority remains: ${faction.goal}` : ''}`
          };
          faction.lastActivityMinute = minute;
        } else if (!event) {
          const ambient = [
            `Routine activity continued around ${region}; no major incident was recorded.`,
            `Local trade, travel, and ordinary affairs continued around ${region}.`,
            `Minor rumors circulated around ${region}, but none has been verified.`
          ];
          event = { id: `sim_${tick}_world`, minute, clock: formatClock(S, minute), kind: 'regional_activity', actor: region, canonStatus: 'unconfirmed', summary: ambient[worldSimHash(`${seed}|ambient`) % ambient.length] };
        }
        if (event.canonStatus === 'confirmed') recordWorldChronicle(sim, event);
        else event.causeEventIds = findWorldEventCauses(sim, event);
        sim.events.push(event);
        generated.push(event);
        sim.totalEvents++;
      }

      sim.events = sim.events.slice(-120);
      sim.lastSimulatedMinute = target;
      // RGS is campaign-owned. Process only its durable domain journal, never ambient
      // world-simulation proposals; bounded work keeps large catch-up intervals safe.
      if (S.rgs && typeof rgsRunSocialSimulationCycle === 'function' && cfg.relationshipSocialSimulation !== false) {
        const rgsCycle = rgsRunSocialSimulationCycle(S, {
          maxEvents: cl(Math.floor(Number(cfg.rgsMaxEventsPerCycle) || 30), 1, 100),
          maxReactions: cl(Math.floor(Number(cfg.rgsMaxReactionsPerCycle) || 40), 1, 200),
          maxCascadeObservers: cl(Math.floor(Number(cfg.rgsMaxCascadeObservers) || 30), 1, 100),
          timestamp: String(target)
        });
        if (rgsCycle.ok) {
          const social = S.rgs.socialSimulation || (S.rgs.socialSimulation = {});
          social.lastWorldMinute = target;
          social.lastWorldCycleSummary = { processedEvents: rgsCycle.processedEvents, reactionsCreated: rgsCycle.reactionsCreated, cursor: rgsCycle.cursor, cycles: rgsCycle.cycles };
        }
      }
      return generated;
    }
