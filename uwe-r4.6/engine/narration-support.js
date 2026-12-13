// Offline/local narration, bond detection, suggestion chips, token budgeting and long-term memory text.
// ------------------------------------------------------------
    // repairs a codex record
    function normalizeCodexRecord(raw) {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
      const id = String(raw.id || '').trim().slice(0, 100);
      const title = String(raw.title || '').trim().slice(0, 120);
      const categories = new Set(['ents', 'bonds', 'factions', 'gear', 'places', 'lore']);
      const category = categories.has(raw.category) ? raw.category : 'ents';
      const status = ['canon', 'rumour', 'draft'].includes(String(raw.status || '').toLowerCase()) ? String(raw.status).toLowerCase() : 'canon';
      if (!id || !title) return null;
      const tags = Array.isArray(raw.tags) ? raw.tags.map(x => String(x).trim().slice(0, 40)).filter(Boolean).slice(0, 20) : [];
      const now = new Date().toISOString();
      return {
        id, category, title,
        subtype: String(raw.subtype || 'General').trim().slice(0, 80) || 'General',
        description: String(raw.description || '').slice(0, 4000),
        tags, status,
        createdAt: String(raw.createdAt || now).slice(0, 40),
        updatedAt: String(raw.updatedAt || now).slice(0, 40)
      };
    }

    // codex kind for a tab/index
    function codexKindFor(tab, idx) {
      const l = String(tab?.label || '').toLowerCase();
      if (/bond|kin\b|companion|lover|partner|consort|retinue/.test(l)) return 'bonds';
      if (/faction|sect|guild|syndicate|court|order|cabal|clan|settlement|power|house/.test(l)) return 'factions';
      if (/gear|art|relic|treasure|hardware|arms|salvage|technique|weapon|blade|charm|grimoire|pill|manual|ore|ship/.test(l)) return 'gear';
      if (/place|locale|zone|floor|ruin|sector|node|ward|front|road|keep|river|town|peak|star|estate|fief|raid|spirit peaks/.test(l)) return 'places';
      if (/lore|secret|rumor|log|scroll|chronicle|decree|fable|intel|text|tale|alert|threat|horror/.test(l)) return 'lore';
      return 'ents';
    }
    // extra prompt sections (options, rules) appended to the system prompt
    function promptExtras(a) {
      const S = a.state, c = S.char, o = S.options || {};
      const fence = '\u0060\u0060\u0060';
      return [
        'Formatting: put inner thoughts as [THOUGHT: ...], realm/stage changes as [REALM TRANSITION: ...] and mechanical notices as [SYSTEM NOTICE: ...] on their own lines. Use "double quotes" for dialogue.',
        'Time: the clock is in-world and time of day matters. Report how long this turn took via "minutes" in the patch (a short exchange 5-20, a fight 1-15, travel hours, sleep/rest 360-540, training or cultivation hours to days, explicit durations as the player states them). Never reuse a fixed amount.',
        'Patch rules (optional keys children[], marketMood, names[]): send DELTAS never absolutes; res/attrs keys must be exact ids from the state; xpDelta -50..300, tensionDelta -25..25. Roles for bonds: ' + BOND_TYPES.join(', ') + '. List any new named character you introduce under "names" (given name, or "Given Surname"). Example: ' + fence + 'patch {"minutes":45,"xpDelta":20,"res":{"<resource_id>":-5},"bonds":[{"name":"Mei","role":"ally","affectionDelta":5,"trustDelta":3,"note":"short note"}],"names":["Soren","Marchetti"],"nextChoices":["action 1","action 2"]} ' + fence,
        c ? `Setup Choices: pacing ${o.pacing || 'Balanced'}; challenge ${o.difficulty || 'Standard'}; gender ${c.gender || 'Unspecified'}; faction ${o.faction || 'Unaffiliated'} (${o.factionRank || 'Outsider'})${c.appearance ? '; appearance ' + c.appearance : ''}.` : ''
      ].filter(Boolean).join('\n');
    }

    // offline effects (time, resources) when no AI answers
    async function applyOfflineConsequences(S, input, stepMins) {
      const W = getWorld(S);
      const c = S.char;
      const log = [`+${stepMins}m`];
      if (!c) return log;

      const lower = String(input || '').toLowerCase();
      const days = Math.max(0.25, stepMins / (W.calendar?.minutesPerDay || 1440));
      // Doing nothing earns almost no XP; real actions earn a reduced baseline.
      const xpGain = isIdleInput(input) ? Math.round(days * 28 * MECHANIC_LIMITS.idleGainScale) : Math.max(4, Math.min(300, Math.round(days * 20)));
      const appliedXP = awardXP(S, xpGain);
      log.push(`xp+${appliedXP}`);

      let tensionDelta = 0;
      if (/\b(fight|combat|attack|duel|ambush|raid|breach|infiltrat|steal|hack|defy|risk)\b/.test(lower)) tensionDelta += 8;
      if (/\b(rest|meditat|heal|recover|treat|relax|celebrat|bond|gift|pray|cultivat)\b/.test(lower)) tensionDelta -= 7;
      if (tensionDelta !== 0) {
        c.tension = cl((Number(c.tension) || 0) + tensionDelta, 0, 100);
        log.push(`tension${tensionDelta >= 0 ? '+' : ''}${tensionDelta}`);
      }

      const resList = W.resources || [];
      const primaryRes = resList[0];
      if (primaryRes && c.res) {
        let delta = 0;
        if (/\b(trade|deal|sell|contract|earn|commission|negotiate|mine|salvage)\b/.test(lower)) delta = 15;
        else if (/\b(buy|pay|bribe|hire|upgrade|craft|forge|train)\b/.test(lower)) delta = -8;
        if (delta !== 0) {
          const applied = applyResourceDelta(S, primaryRes.id, delta);
          if (applied) log.push(`${primaryRes.name}${applied >= 0 ? '+' : ''}${applied}`);
        }
      }

      const attrList = W.attributes || [];
      if (attrList.length && c.attrs) {
        let matchedAttr = null;
        if (/\b(train|sparr|lift|fight|strike|duel|march|climb)\b/.test(lower)) {
          matchedAttr = attrList.find(a => /might|physique|strength|combat|martial|reflex|swordplay|ferocity|grit|inner_qi/i.test(a.id + a.name)) || attrList[0];
        } else if (/\b(meditat|study|comprehend|cultivat|research|hack|analyze|craft|brew)\b/.test(lower)) {
          matchedAttr = attrList.find(a => /comprehension|intellect|soul|tech|wits|magic|stewardship|arcana|scavenging/i.test(a.id + a.name)) || attrList[0];
        }
        if (matchedAttr) {
          const applied = applyAttributeDelta(S, matchedAttr.id, 1);
          if (applied) log.push(`${matchedAttr.name}+${applied}`);
        }
      }

      const gearMatch = input.match(/\b(?:acquire|obtain|claim|loot|pick\s+up|find)\s+(?:a|an|the)?\s*([A-Z][A-Za-z0-9'\-\s]{2,28})/);
      if (gearMatch && !/\b(?:travel|move|head|enter|visit|depart)\b/i.test(gearMatch[0])) {
        const itemName = gearMatch[1].split(/\s+(?:and|then|to|while|but|with|before|after|from)\s+/i)[0].trim().replace(/[.!?]+$/, '');
        if (itemName && !(S.inventory.items || []).some(it => it.name.toLowerCase() === itemName.toLowerCase())) {
          S.inventory.items.push({
            id: `item_${Date.now()}_${(S.inventory.items || []).length}`,
            name: itemName,
            category: 'Acquired Gear',
            powerBonus: 5,
            qty: 1,
            equipped: false
          });
          log.push(`item:+${itemName}`);
        }
      }

      const travelMatch = input.match(/\b(?:travel|move|head|enter|visit|depart)\s+(?:toward|to|into|for)?\s*([A-Z][A-Za-z0-9'\-\s]{2,32})/);
      if (travelMatch) {
        const dest = travelMatch[1].split(/\s+(?:and|then|to|while|but|with|before|after|from)\s+/i)[0].trim().replace(/[.!?]+$/, '');
        if (dest && dest.toLowerCase() !== String(c.loc || '').toLowerCase()) {
          registerAtlasPlace(S, { name: dest, visited: true });
          log.push(`loc:${dest}`);
        }
      }

      return log;
    }

    // regex-detects bonds/spouses in the text and updates S.rel
    async function syncRelationshipsFromTurn(S, userInput, narrativeText) {
      if (!S || typeof S !== 'object') return [];
      if (!S.rel || typeof S.rel !== 'object') S.rel = {};
      const combined = `${String(userInput || '')}\n${String(narrativeText || '')}`;
      const updatedNames = [];

      const NM = "([A-Z][a-zA-Z'\\-]+(?:\\s+[A-Z][a-zA-Z'\\-]+)?)";
      const POSS = "(?:[Hh]is|[Hh]er|[Tt]heir|[Mm]y|[Yy]our)";
      const roleNouns = { wife: 'wife', girlfriend: 'girlfriend', concubine: 'concubine', mistress: 'mistress', lover: 'lovers?', spouse: 'spouse|betrothed|fianc[ée]e?', mentor: 'mentor|master', rival: 'rival', enemy: '(?:bitter\\s+)?enemy', ally: '(?:sworn\\s+)?ally|friend' };
      const roleMatchers = [];
      for (const [role, noun] of Object.entries(roleNouns)) {
        roleMatchers.push({ role, re: new RegExp(`${NM}\\s+(?:is|was|became|becomes|is now|as)\\s+(?:now\\s+)?${POSS}\\s+(?:${noun})\\b`, 'g') });
        roleMatchers.push({ role, re: new RegExp(`\\b${POSS}\\s+(?:${noun})\\s*,?\\s+${NM}`, 'g') });
      }
      roleMatchers.push({ role: 'wife', re: new RegExp(`\\b(?:married|wed|wedded)\\s+${NM}`, 'g') });

      const stopWords = new Set([
        'You', 'Your', 'The', 'This', 'That', 'There', 'Here', 'When', 'Where', 'What',
        'Why', 'How', 'Who', 'They', 'Them', 'Their', 'His', 'Her', 'She', 'He', 'It',
        'We', 'Our', 'Around', 'After', 'Before', 'During', 'Into', 'Toward', 'Turn',
        'Chapter', 'Floor', 'Day', 'Scene', 'Log', 'Year', 'System', 'Realm', 'Dao',
        'Gate', 'Tower', 'Guild', 'Sect', 'House', 'Clan', 'Order', 'World',
        'Lord', 'Lady', 'Master', 'Captain', 'Baron', 'Duke', 'King', 'Queen', 'Prince', 'Princess',
        'Elder', 'Saint', 'Monarch', 'Operative', 'Hunter', 'Climber'
      ]);

      const sanitizeNpcName = (raw) => {
        const leadingAdverbs = new Set(['Suddenly', 'Slowly', 'Meanwhile', 'However', 'Finally', 'Soon', 'Later', 'Then', 'Quietly', 'Abruptly']);
        const parts = String(raw || '').trim().split(/\s+/).filter(Boolean);
        while (parts.length > 1 && (stopWords.has(parts[0]) || leadingAdverbs.has(parts[0]))) parts.shift();
        if (!parts.length || parts.length > 3) return '';
        if (stopWords.has(parts[0]) || leadingAdverbs.has(parts[0])) return '';
        const candidate = parts.join(' ');
        return relationshipText(candidate, '');
      };

      const operations=[];
      for (const { role, re } of roleMatchers) {
        for (const m of combined.matchAll(re)) {
          const cleanName=sanitizeNpcName(m[1]);
          if(!cleanName)continue;
          if(S.char?.name&&cleanName.toLowerCase()===String(S.char.name).toLowerCase())continue;
          {const ctx=combined.slice(Math.max(0,m.index-80),m.index+m[0].length+20);if(!/\b(you|your|I|my)\b/.test(ctx)&&!(S.char?.name&&ctx.includes(S.char.name)))continue;}
          const slug=stableNameSlug(cleanName,'npc').replace(/^-|-$/g,'');
          if(!slug)continue;
          const npcId='npc:'+slug,prev=S.rel[npcId]||{};
          const lifecycleStatus=String(S.npcRecords?.[npcId]?.status||prev.status||'').toLowerCase();
          if(['deceased','dead','missing','retired'].includes(lifecycleStatus))continue;
          const romantic=ROMANTIC_BOND_ROLES.has(role),activeRole=prev.manualRole&&prev.role?prev.role:role;
          const snippet=String(m[0]||'').trim().replace(/\s+/g,' ').slice(0,180);
          operations.push({type:'relationship.bond_upsert',payload:{
            name:cleanName,role:activeRole,status:'Established',
            stance:activeRole==='enemy'?'Hostile':activeRole==='rival'?'Competitive':ROMANTIC_BOND_ROLES.has(activeRole)?'Deeply Attached':'Allied',
            affectionDelta:romantic?12:8,trustDelta:role==='enemy'?-10:8,
            initialAffection:romantic?75:60,initialTrust:role==='enemy'?15:65,
            note:snippet||prev.notes||`Bond established as ${activeRole}.`
          }});
        }
      }
      if(operations.length&&typeof queueCampaignEvent==='function'&&typeof processCampaignEvent==='function'){
        const eventId=`gameplay:turn:${Math.max(0,Math.floor(Number(S.n)||0))}:narration-bonds`;
        const queued=queueCampaignEvent(S,{id:eventId,type:'gameplay.narration.bonds',minute:Math.max(0,Number(S.t)||0),actorId:'character:protagonist',participantIds:['character:protagonist'],visibility:'private',consequence:{type:'gameplay.patch.batch',payload:{operations}}});
        const processed=queued.ok?processCampaignEvent(S,eventId):queued;
        if(processed.ok){
          for(const entry of processed.result?.results||[]){
            const result=entry.result||{};
            if(entry.type==='relationship.bond_upsert'&&result.npcId&&!result.duplicate){
              const label=`${result.name} (${result.role})`;
              if(!updatedNames.includes(label))updatedNames.push(label);
            }
          }
        }
      }
      // External entity writes are drained only after the campaign candidate commits.
      for(const pending of [...(Array.isArray(S.entityWriteOutbox)?S.entityWriteOutbox:[])]){
        try{await put('ents',{id:pending.id,type:pending.type||'npc',name:pending.name});S.entityWriteOutbox=S.entityWriteOutbox.filter(item=>item.id!==pending.id);}
        catch(error){/* keep the durable outbox entry for a later retry */}
      }

      // A name mention alone is not a relationship event. Do not change affection,
      // trust, stance or lifecycle status merely because the narrator mentioned an NPC.

      normalizeFamilyRelationshipRecords(S);
      normalizeRelationshipRecords(S);
      normalizeNpcDossiers(S);
      normalizeSocialLinks(S);
      return updatedNames;
    }

    // built-in 'Local Engine' narration used when no model is set
    async function generateLocalNarrativeTurn(S, input) {
      const W = getWorld(S);
      const c = S.char || { name: 'Nameless', loc: 'Starting Frontier', persona: {} };
      const stepMins = estimateStepMins(input, '', null);
      S.n = (S.n || 0) + 1;
      S.t = (S.t || 0) + stepMins;

      const cleanAct = String(input || '').trim();
      const isBegin = cleanAct.startsWith('[BEGIN]');
      const log = isBegin ? [`+${stepMins}m`, 'campaign-start'] : await applyOfflineConsequences(S, cleanAct, stepMins);

      const actionDesc = isBegin
        ? `Your journey begins in ${c.loc} across ${W.name}.`
        : `You act: "${cleanAct}"`;

      const temp = c.persona?.temperament || 'Measured & Observant';
      const amb = c.persona?.ambition || 'carve your path forward';
      const prof = c.persona?.profession ? ` as a ${c.persona.profession.toLowerCase()}` : '';
      const text = [
        `${actionDesc}`,
        `Around ${c.loc}, the mood shifts subtly as ${formatClock(S, S.t)} unfolds. Your ${temp.toLowerCase()} approach${prof} shapes how nearby figures react as you pursue ${amb}.`
      ].join('\n\n');

      return { text, log };
    }

    // builds the 4 suggestion chips shown above the input
    function deriveDynamicSuggestions(S, turns = [], ents = []) {
      const c = S?.char;
      if (!c) return [];

      const recentTurns = (turns || []).slice(-5);
      const latestTurn = recentTurns[recentTurns.length - 1] || null;
      const combinedText = recentTurns
        .map(t => `${t.input || ''} ${t.text || ''}`)
        .join(' ')
        .toLowerCase();

      const loc = c.loc || 'current location';
      const ambition = 'your ambition';
      const proposals = [];

      const pushUnique = (action) => {
        const clean = String(action || '').trim().replace(/\s+/g, ' ');
        if (!clean) return;
        const norm = clean.toLowerCase();
        if (!proposals.some(p => p.action.toLowerCase() === norm)) {
          proposals.push({ action: clean });
        }
      };

      const mentionedEnts = (ents || []).filter(e =>
        e && e.name && combinedText.includes(String(e.name).toLowerCase())
      );
      const focusEnt = mentionedEnts[mentionedEnts.length - 1] || null;

      if (/\b(fight|combat|attack|enemy|hostile|ambush|sword|blade|strike|threat|rival|guard|monster)\b/.test(combinedText)) {
        pushUnique(`Press the advantage in ${loc} and watch for counter-moves.`);
        pushUnique(`Shift stance, guard your flanks, and test openings against the threat.`);
      }
      if (/\b(offer|deal|trade|negotiate|parley|price|payment|contract|alliance|faction|sect|guild|syndicate)\b/.test(combinedText)) {
        pushUnique(`Negotiate firmer terms and probe what the other side really wants.`);
        pushUnique(`Look for leverage or an alternative angle before committing to the deal.`);
      }
      if (/\b(clue|rumor|whisper|secret|hidden|door|ruin|chamber|signal|trace|investigate|search|examine)\b/.test(combinedText)) {
        pushUnique(`Examine the details closely around ${loc} for hidden leads.`);
        pushUnique(`Quietly cross-check recent clues before drawing attention.`);
      }
      if (/\b(travel|move|head|enter|leave|path|road|gate|station|sector|climb|depart)\b/.test(combinedText)) {
        pushUnique(`Scout ahead around ${loc} and map out risks before moving deeper.`);
        pushUnique(`Move deliberately toward ${ambition} while staying alert to pursuit.`);
      }
      if (/\b(train|cultivat|meditat|practice|study|refine|heal|rest|recover|breakthrough)\b/.test(combinedText)) {
        pushUnique(`Consolidate what you just learned and advance toward ${ambition}.`);
        pushUnique(`Stay vigilant in ${loc} while pacing your recovery and preparation.`);
      }

      if (focusEnt) {
        pushUnique(`Engage directly with ${focusEnt.name} and see how they react.`);
      }

      if (latestTurn && !latestTurn.input.startsWith('[BEGIN]')) {
        const lastAct = latestTurn.input.replace(/[.!?]+$/, '').trim();
        if (lastAct.length > 4 && lastAct.length <= 72) {
          pushUnique(`Follow up on "${lastAct}" and see how it unfolds in ${loc}.`);
        }
      }

      pushUnique(`Survey ${loc} and react to the immediate situation.`);
      pushUnique(`Push your next move toward ${ambition}.`);

      return proposals.slice(0, 4);
    }

    // rough token estimate (chars/4)
    function estimateTokensFromChars(str) {
      return Math.ceil(String(str || '').length / 4);
    }

    // trims text to a token budget
    function trimTextToTokenBudget(str, maxTokens) {
      const capTokens = cl(Math.round(Number(maxTokens) || 12000), 256, 96000);
      const maxChars = capTokens * 4;
      const clean = String(str || '');
      if (clean.length <= maxChars) return clean;
      const head = Math.floor(maxChars * 0.25); return clean.slice(0, head) + '\n…[trimmed]…\n' + clean.slice(clean.length - (maxChars - head));
    }

    // assembles the long-term memory text for the prompt
    function buildExtraMemorySnapshot(S, turns = [], ents = [], maxTokens = 24000) {
      const W = getWorld(S);
      const c = S.char;
      if (!c) return '';
      const st = getStage(S);
      const lines = [
        `[EXTRA MEMORY ROLLUP · Turn ${S.n || 0} · ${formatClock(S, S.t || 0)}]`,
        `World: ${W.name} (${W.genre}) | Protagonist: ${c.name}, Age ${getAge(S)}, ${st.info.name}, Loc: ${c.loc}`,
        `Persona: ${c.persona?.archetype || '—'} / ${c.persona?.temperament || '—'} · Body: ${c.persona?.body || '—'} · Profession: ${c.persona?.profession || '—'} | Ambition: ${c.persona?.ambition || '—'}`,
        `Attributes: ${Object.entries(c.attrs || {}).map(([k, v]) => `${k}:${v}`).join(', ') || 'None'}`,
        `Resources: ${Object.entries(c.res || {}).map(([k, v]) => `${k}:${v}`).join(', ') || 'None'}`,
        `Gear: ${(S.inventory?.items || []).map(i => `${i.name}(x${i.qty || 1})`).join(', ') || 'None'}`,
        `Techniques: ${(S.inventory?.techniques || []).map(t => `${t.name} Lv.${t.mastery || 1}`).join(', ') || 'None'}`,
        `Bonds: ${Object.values(S.rel || {}).map(r => `${r.name}[${r.role}, aff:${r.affection ?? '—'}, tr:${r.trust ?? '—'}]`).join('; ') || 'None'}`,
        `NPC Dossiers: ${Object.entries(normalizeNpcDossiers(S)).slice(0, 24).map(([id, n]) => `${n.name} [${n.status || 'Active'}; age:${npcAgeAt(S, id, S.t || 0) ?? 'unknown'}; personality:${n.personality || 'unspecified'}; ambition:${n.ambition || 'unspecified'}; progression:${n.progression || 'unspecified'}; autonomous advancement:${n.development?.enabled ? `enabled (${Number(n.development.progress || 0).toFixed(1)}% toward next stage)` : 'paused'}; faction:${n.faction || 'none'}; location:${n.location || 'unknown'}; recent life events:${(n.lifeEvents || []).slice(-3).map(e => e.type).join(', ') || 'none'}]`).join('; ') || 'None'}`,
        `Atlas Places: ${Object.values(S.atlas?.places || {}).map(p => `${p.name}(${p.region}, ${p.danger})`).join('; ') || 'None'}`,
        `Milestones: ${(c.milestones || []).map(m => `${m.title || m}${m.clock ? ' @ ' + m.clock : ''}`).join(' | ') || 'None'}`
      ];
      const recentSlice = (turns || []).slice(-24);
      if (recentSlice.length) {
        lines.push('Recent Turn Digest:');
        for (const t of recentSlice) {
          const act = t.input?.startsWith('[BEGIN]') ? 'Opening' : String(t.input || '').slice(0, 110);
          const sum = String(t.text || '').replace(/\s+/g, ' ').slice(0, 220);
          lines.push(`- T${t.id}: [${act}] -> ${sum}`);
        }
      }
      if (ents && ents.length) {
        lines.push(`Entities: ${ents.slice(0, 40).map(e => `${e.name}(${e.type})`).join(', ')}`);
      }
      return trimTextToTokenBudget(lines.join('\n'), maxTokens);
    }
