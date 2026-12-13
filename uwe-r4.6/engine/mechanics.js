// Game rules and AI-output safety: time estimate, XP/resource math, the patch sanitizer, stream parsing.
// DEBUG: wrong time jumps -> estimateStepMins; AI changes ignored -> sanitizeAIPatch/MECHANIC_LIMITS.
// ------------------------------------------------------------
    // weighted random pick
    function pickWeighted(options = []) {
      if (!options.length) return { name: '', mult: 1 };
      const total = options.reduce((sum, o) => sum + (Number(o.weight) || 1), 0);
      let roll = Math.random() * total;
      for (const opt of options) {
        roll -= (Number(opt.weight) || 1);
        if (roll <= 0) return opt;
      }
      return options[0];
    }

    // XP multiplier from the protagonist's traits
    function traitMult(S) {
      const W = getWorld(S);
      const c = S?.char;
      if (!c) return 1;
      const optA = (W.traits?.optionsA || []).find(o => o.name === c.traitA);
      const optB = (W.traits?.optionsB || []).find(o => o.name === c.traitB);
      const a = cl(finiteNumber(optA?.mult, 1), 0.1, 5);
      const b = cl(finiteNumber(optB?.mult, 1), 0.1, 5);
      return a * b;
    }

    // combat/power score from stage, attributes, items, techniques
    function powerRating(S) {
      const c = S?.char;
      if (!c) return 0;
      const attrSum = Object.values(c.attrs || {}).reduce((s, v) => s + (Number(v) || 0), 0);
      const gearSum = (S.inventory?.items || []).reduce((s, it) => s + ((Number(it.powerBonus) || 0) * (Number(it.qty) || 1)), 0);
      const techSum = (S.inventory?.techniques || []).reduce((s, tc) => s + ((Number(tc.powerBonus) || 0) * (Number(tc.mastery) || 1)), 0);
      return Math.round((attrSum * (1 + (Number(c.stage) || 0) * 0.5)) + gearSum + techSum);
    }

    // raises technique mastery from the player's input
    function trainTechniques(S, input, log = []) {
      const techs = S?.inventory?.techniques || [];
      if (!techs.length) return;
      const low = String(input || '').toLowerCase();
      if (!/\b(train|practice|fight|duel|attack|strike|slash|cultivat|meditat|use|cast|channel)\b/.test(low)) return;
      const target = techs.find(t => low.includes(String(t.name || '').toLowerCase())) || techs[0];
      if (target) {
        target.exp = (Number(target.exp) || 0) + 1;
        if (target.exp >= (Number(target.mastery) || 1) * 3) {
          target.exp = 0;
          target.mastery = (Number(target.mastery) || 1) + 1;
          log.push(`art-up:${target.name} Lv.${target.mastery}`);
          if (typeof appendUweProgressionEvent === 'function') appendUweProgressionEvent(S,{type:'technique_mastered',ownerId:'character:protagonist',frameworkId:'skill_mastery',amount:1,description:`${target.name} reached mastery level ${target.mastery}.`,source:'legacy_technique_adapter',metadata:{techniqueId:String(target.id||target.name)}});
        }
        if (typeof syncUweTechniqueProgression === 'function') syncUweTechniqueProgression(S,target);
      }
    }

    // Records mastery only when the player explicitly names a skill in a productive action.
    function recordUweGameplaySkillPractice(S, input, log = []) {
      if (typeof recordUweSkillPractice !== 'function') return [];
      const text = String(input || '').trim();
      if (!text || /^\[BEGIN\]/i.test(text)) return [];
      const low = text.toLowerCase();
      const focused = /\b(train|practice|meditat|cultivat|study|research|learn|rehearse|drill)\b/.test(low);
      // Attribute practice only to a declared gameplay action category. These
      // tags describe the player's submitted action, not an AI narrative guess.
      const actionCategories = [
        ['combat', /\b(fight|spar|duel|attack|strike|cast|channel|parry|block|shoot|defend)\b/],
        ['crafting', /\b(craft|forge|brew|smith|sew|cook|enchant|refine|repair|build|assemble)\b/],
        ['social', /\b(negotiate|bargain|persuade|debate|mediate|intimidate|perform|teach|lead)\b/],
        ['healing', /\b(heal|treat|diagnos|bandage|stabiliz|resuscitat|tend)\b/],
        ['exploration', /\b(explore|scout|survey|map|navigate|climb|swim|traverse)\b/],
        ['investigation', /\b(investigat|inspect|examine|interrogate|decipher|analy[sz]e|research|search)\b/],
        ['stealth', /\b(sneak|hide|infiltrat|pickpocket|lockpick|disguise|evade)\b/],
        ['survival', /\b(hunt|track|forage|gather|fish|camp|forage|purif|shelter)\b/],
        ['travel', /\b(travel|journey|march|ride|sail|hike|trek|pilot|drive)\b/]
      ];
      const action = actionCategories.find(([, pattern]) => pattern.test(low));
      const applied = Boolean(action);
      if (!focused && !applied) return [];
      const actionType = focused ? 'training' : action[0];
      // Practice can be attributed to any active party member, but only when the
      // player explicitly names that member's skill. Never infer a companion action.
      const partyProfiles = [
        ...(Array.isArray(S?.party?.playerControlled) ? S.party.playerControlled : []),
        ...(Array.isArray(S?.party?.companions) ? S.party.companions : [])
      ];
      const profiles = [
        { id: 'character:protagonist', profile: S?.char?.characterProfile },
        ...partyProfiles.filter(profile => profile?.id && profile.id !== 'character:protagonist')
          .map(profile => ({ id: String(profile.id), profile }))
      ].filter(item => item.profile && Array.isArray(item.profile.skills));
      const events = [];
      for (const owner of profiles) {
        const matches = owner.profile.skills.filter(skill => {
          const id = String(skill?.id || '').trim();
          const name = String(skill?.name || '').trim();
          const acquisition = skill?.acquisitionState;
          if (!id || !name || !['starting', undefined, null, ''].includes(acquisition)) return false;
          return text.includes('[skill:' + id + ']') || low.includes(name.toLowerCase());
        });
        for (const skill of matches) {
          const result = recordUweSkillPractice(S, { ...skill, acquisitionState: skill.acquisitionState || 'starting' }, {
            ownerId: owner.id, amount: focused ? 5 : 2, source: 'player_gameplay_action:' + actionType
          });
          if (result?.event) events.push(result.event);
          if (result?.advancementEvent) events.push(result.advancementEvent);
          // Repeat-practice milestones are deterministic, skill-specific achievements.
          // Count persisted practice events rather than trusting narrative claims.
          if (typeof awardUweProgressionAchievement === 'function') {
            const practiceCount = (S?.progressionState?.events || []).filter(event =>
              event?.type === 'practice' && event.ownerId === owner.id &&
              event.metadata?.skillId === String(skill.id) &&
              event.trackId === result.track?.id
            ).length;
            const practiceMilestones = [1, 10, 25, 50].filter(threshold => practiceCount >= threshold &&
              (S?.progressionState?.events || []).some(event => event?.type === 'achievement' &&
                event.ownerId === owner.id && event.metadata?.achievementId === 'skill_practice:' + String(skill.id) + ':sessions_' + threshold) === false);
            for (const threshold of practiceMilestones) {
              const achievementId = 'skill_practice:' + String(skill.id) + ':sessions_' + threshold;
              const award = awardUweProgressionAchievement(S, achievementId, {
                ownerId: owner.id, source: 'skill_practice_milestone',
                description: owner.profile.name + ' completed ' + threshold + ' practice sessions in ' + String(skill.name || skill.id) + '.'
              });
              if (award?.event) events.push(award.event);
            }
          }
          if (result?.advanced) {
            const ownerName = String(owner.profile.name || owner.profile.identity?.name || owner.id);
            log.push('skill-mastery:' + ownerName + ':' + String(skill.name || skill.id));
            // A mastery threshold is a deterministic gameplay achievement. Its
            // stable ID can satisfy explicitly authored ability unlock gates.
            if (typeof awardUweProgressionAchievement === 'function' && result.track?.level > 0) {
              const achievementId = 'skill_mastery:' + String(skill.id) + ':' + String(result.track.level);
              const award = awardUweProgressionAchievement(S, achievementId, {
                ownerId: owner.id,
                source: 'skill_mastery_threshold',
                description: ownerName + ' reached mastery stage ' + result.track.level + ' in ' + String(skill.name || skill.id) + '.'
              });
              if (award?.event) events.push(award.event);
              for (const ability of award?.unlocked || []) {
                const unlockEvent = S?.progressionState?.events?.find(event => event.type === 'achievement' && event.ownerId === owner.id && event.metadata?.abilityId === ability.id);
                if (unlockEvent) events.push(unlockEvent);
                log.push('ability-unlocked:' + ownerName + ':' + String(ability.name || ability.id));
              }
            }
          }
        }
      }
      return events;
    }

    // Parses SSE streams (OpenAI/Anthropic). A stalled stream, provider error,
    // malformed event, refusal, or empty final body is a failed request, never a turn.
    async function readStreamed(res, prov, onDelta, idleTimeoutMs = 90000) {
      if (!res.body?.getReader) throw new Error('This browser could not read the AI response stream.');
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = '', full = '', think = '', finishReason = '';
      const processLine = line => {
        const s = line.trim();
        if (!s.startsWith('data:')) return;
        const d = s.slice(5).trim();
        if (!d || d === '[DONE]') return;
        let j;
        try { j = JSON.parse(d); }
        catch (_) { throw new Error('Could not parse the AI response stream.'); }
        if (j.error || j.type === 'error') throw new Error(j.error?.message || j.message || 'AI stream returned an error.');
        if (prov === 'anthropic') {
          if (j.type === 'content_block_delta') {
            if (j.delta?.type === 'thinking_delta') think += j.delta.thinking || '';
            else if (j.delta?.text) full += j.delta.text;
          } else if (j.type === 'message_delta' && j.delta?.stop_reason) {
            finishReason = j.delta.stop_reason;
          }
          if (finishReason === 'refusal') throw new Error('Anthropic refused this response; the turn was not applied.');
        } else {
          const choice = j.choices?.[0];
          if (choice?.finish_reason) finishReason = choice.finish_reason;
          if (['content_filter', 'error'].includes(finishReason)) throw new Error(`AI response was stopped (${finishReason}); the turn was not applied.`);
          const delta = choice?.delta;
          if (delta?.reasoning_content) think += delta.reasoning_content;
          else if (delta?.reasoning) think += delta.reasoning;
          if (typeof delta?.content === 'string') full += delta.content;
        }
        let displayFull = full, displayThink = think;
        const openThinkIdx = displayFull.indexOf('<think>');
        if (openThinkIdx !== -1) {
          const closeThinkIdx = displayFull.indexOf('</think>', openThinkIdx);
          if (closeThinkIdx !== -1) {
            const extracted = displayFull.slice(openThinkIdx + 7, closeThinkIdx);
            displayThink = [displayThink, extracted].filter(Boolean).join('\n');
            displayFull = (displayFull.slice(0, openThinkIdx) + displayFull.slice(closeThinkIdx + 8)).trim();
          } else {
            const partialExtracted = displayFull.slice(openThinkIdx + 7);
            displayThink = [displayThink, partialExtracted].filter(Boolean).join('\n');
            displayFull = displayFull.slice(0, openThinkIdx).trim();
          }
        }
        onDelta(displayFull, displayThink);
      };
      try {
        for (;;) {
          let timer;
          const chunk = await Promise.race([
            reader.read(),
            new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`AI response stream stalled for ${Math.round(idleTimeoutMs / 1000)} seconds.`)), idleTimeoutMs); })
          ]).finally(() => clearTimeout(timer));
          if (chunk.done) break;
          buf += dec.decode(chunk.value, { stream: true });
          const lines = buf.split('\n');
          buf = lines.pop() || '';
          for (const line of lines) processLine(line);
        }
        buf += dec.decode();
        if (buf.trim()) processLine(buf);
      } catch (err) {
        try { await reader.cancel(); } catch (_) {}
        throw err;
      }
      if (!full.trim()) throw new Error('The AI provider returned an empty streamed response; the turn was not applied.');
      return prov === 'anthropic'
        ? { content: [...(think ? [{ type: 'thinking', thinking: think }] : []), { type: 'text', text: full }], stop_reason: finishReason }
        : { choices: [{ finish_reason: finishReason, message: { content: full, reasoning_content: think } }] };
    }

    // number or fallback
    const num = (v, d) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
    // response.json() wrapper
    async function readJson(res) {
      const t = await res.text();
      try { return JSON.parse(t); } catch (_) { throw new Error(`HTTP ${res.status}: ${t.slice(0, 160)}`); }
    }
    // in-world minutes for a turn: AI patch minutes first, else parsed from player text/keywords
    function estimateStepMins(input, aiText, patchMins, calendarSource = null) {
      const pm = Number(patchMins);
      if (Number.isFinite(pm) && pm > 0) return cl(Math.round(pm), 1, 5256000);
      const t = String(input || '');
      if (/^\[BEGIN\]/.test(t)) return 5;
      const low = t.toLowerCase();
      const words = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, few: 3, several: 4, half: 0.5 };
      // Ignore quoted speech and past-tense references ("died three years ago",
      // "a ten-year-old") so dialogue and backstory never advance the clock.
      const spoken = low.replace(/"[^"]*"|\u201c[^\u201d]*\u201d/g, ' ');
      const durRe = /\b(\d+(?:\.\d+)?|an?|one|two|three|four|five|six|seven|eight|nine|ten|few|several|half)(?:\s+an?)?[\s-]*(minutes?|mins?|hours?|hrs?|days?|weeks?|months?|years?)\b(?![\s-]*(?:ago|old|earlier|before|back|past|prior))/g;
      let m = null, dm;
      while ((dm = durRe.exec(spoken))) {
        const lead = spoken.slice(Math.max(0, dm.index - 12), dm.index);
        if (/\b(?:last|past|every|each|per)\s+$/.test(lead)) continue;
        m = dm; break;
      }
      if (m) {
        const v = Number.isFinite(parseFloat(m[1])) ? parseFloat(m[1]) : (words[m[1]] || 1);
        const u = m[2];
        const source = calendarSource || (typeof app !== 'undefined' ? app.state : null);
        const converted = typeof uweDurationToMinutes === 'function'
          ? uweDurationToMinutes(v, u.replace(/s$/, '').replace(/^mins?$/, 'minute').replace(/^hrs?$/, 'hour'), source)
          : v * (/^mo/.test(u) ? 43200 : /^mi/.test(u) ? 1 : /^h/.test(u) ? 60 : /^d/.test(u) ? 1440 : /^w/.test(u) ? 10080 : 525600);
        return cl(Math.round(converted), 1, 5256000);
      }
      const rules = [
        [/\b(overnight|sleep|till morning|until morning|until dawn)\b/, {value:8,unit:'hours'}],
        [/\b(retreat|seclusion|closed-door)\b/, {value:7,unit:'days'}],
        [/\b(fight|attack|duel|strike|slash|ambush|dodge|parry|shoot|block|charge)/, {value:5,unit:'minutes'}],
        [/\b(?:meditat|cultivat|practice|study|forge|brew|craft|refine)|\btrain(?:s|ed|ing)?\b(?!\s+(?:station|schedule|tracks?|cars?|tickets?|platform|conductor))/, {value:4,unit:'hours'}],
        [/\b(travel|journey|march|ride|sail|hike|head to|trek|depart)/, {value:3,unit:'hours'}],
        [/\b(wait|rest|recover|heal)\b/, {value:2,unit:'hours'}],
        [/\b(search|examine|investigate|inspect|explore|scout|look)/, {value:30,unit:'minutes'}],
        [/\b(shop|buy|sell|trade|eat|drink)/, {value:30,unit:'minutes'}],
        [/\b(talk|ask|say|speak|greet|whisper|reply|answer|negotiate|bargain)/, {value:15,unit:'minutes'}]
      ];
      const source = calendarSource || (typeof app !== 'undefined' ? app.state : null);
      for (const [re, duration] of rules) if (re.test(low)) {
        const mins = typeof uweDurationToMinutes === 'function'
          ? uweDurationToMinutes(duration.value, duration.unit, source)
          : duration.value * (duration.unit === 'hours' ? 60 : duration.unit === 'days' ? 1440 : 1);
        return cl(Math.round(mins),1,5256000);
      }
      return cl(Math.round(num(app.cfg.simAdvanceMinutes, 20)), 1, 10080);
    }
    // promotes the stage while XP is enough
    function checkPromotion(S, log = []) {
      const c = S.char; if (!c) return;
      const max = (getWorld(S).progression?.stages?.length || 1) - 1;
      while (c.stage < max && c.xp >= xpNeeded(S)) {
        const previousStage=Number(c.stage)||0;
        c.xp -= xpNeeded(S); c.stage++;
        addMilestone(S, `Advanced to ${getStage(S).info.name}`, 'Breakthrough');
        log.push('promote:' + getStage(S).info.name);
        if (typeof syncUweLegacyPrimaryProgression === 'function') syncUweLegacyPrimaryProgression(S,'stage_advanced',1,previousStage);
        // Primary breakthroughs are authoritative achievements: this runs only
        // after the engine has crossed the configured XP threshold.
        if (typeof awardUweProgressionAchievement === 'function') {
          const primaryTrack = S?.progressionState?.characters?.['character:protagonist']?.primary;
          const frameworkId = String(primaryTrack?.frameworkId || getWorld(S).progression?.frameworkId || 'primary');
          const achievementId = 'primary_stage:' + frameworkId + ':' + String(c.stage);
          awardUweProgressionAchievement(S, achievementId, {
            ownerId: 'character:protagonist',
            source: 'primary_stage_breakthrough',
            description: 'Reached ' + String(getStage(S).info?.name || ('stage ' + c.stage)) + '.'
          });
        }
      }
      if (typeof syncUweLegacyPrimaryProgression === 'function') syncUweLegacyPrimaryProgression(S);
    }
    // Centralized mechanical boundaries: AI output is a proposal, never trusted state.
    // hard caps on what one AI patch may change
    const MECHANIC_LIMITS = Object.freeze({
      xpDelta: 300, tensionDelta: 25, resourceDelta: 1000000,
      attributeDelta: 1000, attributeValue: 1000000, resourceValue: 1000000000,
      itemCount: 40, techniqueCount: 40, bondCount: 40, childCount: 20,
      milestoneCount: 20, choiceCount: 4, textLength: 240,
      idleGainScale: 0.1   // XP / resource gains are multiplied by this when the player is just waiting
    });
    // true for plain {} objects
    const isPlainRecord = v => !!v && typeof v === 'object' && !Array.isArray(v);
    // finite number or fallback
    const finiteNumber = (v, fallback = null) => {
      if (v === '' || v === null || v === undefined || typeof v === 'boolean') return fallback;
      const n = Number(v);
      return Number.isFinite(n) ? n : fallback;
    };
    // trimmed, control-char-free, length-capped text
    const cleanLabel = (v, max = MECHANIC_LIMITS.textLength) => {
      if (v === null || v === undefined || typeof v === 'object' || typeof v === 'boolean') return '';
      const text = String(v).replace(/[\u0000-\u001f\u007f]/g, '').trim();
      return isPlaceholderText(text) ? '' : text.slice(0, max);
    };

    // true when the player is only passing time (wait / rest / look around) with no productive action word
    function isIdleInput(input) {
      const t = String(input || '').toLowerCase();
      const idle = /\b(wait|waits|waiting|rest|resting|sleep|nap|idle|loiter|linger|relax|stay|hang\s+out|nothing|pass(?:es)?\s+(?:the\s+)?time|look\s+around|watch|observe|wander|daydream|sit)\b/.test(t);
      const active = /\b(fight|attack|train|spar|meditat|cultivat|study|research|craft|forge|brew|trade|sell|buy|hunt|mine|explore|travel|investigate|search|negotiate|steal|heal|practice|work|build|gather|quest|battle|duel)\b/.test(t);
      return idle && !active;
    }

    // applies XP with option/trait multipliers and clamps
    function awardXP(S, requestedDelta) {
      const c = S?.char;
      const base = finiteNumber(requestedDelta, 0);
      if (!c || !base) return 0;
      const mult = cl(finiteNumber(S.options?.xpMult, 1), 0, 10);
      const trait = cl(finiteNumber(traitMult(S), 1), 0.1, 5);
      const applied = base > 0 ? Math.round(base * mult * trait) : Math.round(base);
      c.xp = cl((finiteNumber(c.xp, 0) || 0) + applied, 0, 1000000000);
      if (typeof syncUweLegacyPrimaryProgression === 'function') syncUweLegacyPrimaryProgression(S,'xp_awarded',applied);
      return applied;
    }

    // changes a resource by a clamped amount; unknown ids ignored
    function applyResourceDelta(S, id, delta) {
      const c = S?.char;
      const def = (getWorld(S).resources || []).find(x => x && String(x.id) === id);
      const d = finiteNumber(delta, null);
      if (!c || !def || !c.res || d === null) return null;
      const before = finiteNumber(c.res[id], finiteNumber(def.start, 0)) || 0;
      const after = cl(before + cl(d, -MECHANIC_LIMITS.resourceDelta, MECHANIC_LIMITS.resourceDelta), 0, MECHANIC_LIMITS.resourceValue);
      c.res[id] = after;
      return after - before;
    }

    // changes an attribute by a clamped amount
    function applyAttributeDelta(S, id, delta) {
      const c = S?.char;
      const def = (getWorld(S).attributes || []).find(x => x && String(x.id) === id);
      const d = finiteNumber(delta, null);
      if (!c || !def || !c.attrs || d === null) return null;
      const before = finiteNumber(c.attrs[id], finiteNumber(def.base, 10)) ?? 10;
      const after = cl(before + cl(d, -MECHANIC_LIMITS.attributeDelta, MECHANIC_LIMITS.attributeDelta), 0, MECHANIC_LIMITS.attributeValue);
      c.attrs[id] = after;
      return after - before;
    }

    // VALIDATES the AI's patch JSON; every number/string is clamped or whitelisted. DEBUG: AI change ignored -> check here
    function sanitizeAIPatch(S, raw) {
      if (!isPlainRecord(raw)) return null;
      const out = {};
      const n = finiteNumber(raw.minutes, null);
      if (n !== null && n > 0) out.minutes = cl(Math.round(n), 1, 5256000);
      const xp = finiteNumber(raw.xpDelta, null);
      if (xp !== null) out.xpDelta = cl(Math.round(xp), -50, MECHANIC_LIMITS.xpDelta);
      const tension = finiteNumber(raw.tensionDelta, null);
      if (tension !== null) out.tensionDelta = cl(Math.round(tension), -MECHANIC_LIMITS.tensionDelta, MECHANIC_LIMITS.tensionDelta);
      const loc = cleanLabel(raw.loc, 120);
      if (loc) out.loc = loc;
      const locParent = cleanLabel(raw.locParent, 120);   // the larger place that contains loc (dungeon, secret realm, gate, city...)
      if (loc && locParent) out.locParent = locParent;

      const allowedResources = new Set((getWorld(S).resources || []).filter(x => x?.id).map(x => String(x.id)));
      if (isPlainRecord(raw.res)) {
        out.res = {};
        for (const [key, value] of Object.entries(raw.res).slice(0, 40)) {
          const v = finiteNumber(value, null);
          if (allowedResources.has(key) && v !== null) out.res[key] = cl(v, -MECHANIC_LIMITS.resourceDelta, MECHANIC_LIMITS.resourceDelta);
        }
      }
      const allowedAttributes = new Set((getWorld(S).attributes || []).filter(x => x?.id).map(x => String(x.id)));
      if (isPlainRecord(raw.attrs)) {
        out.attrs = {};
        for (const [key, value] of Object.entries(raw.attrs).slice(0, 40)) {
          const v = finiteNumber(value, null);
          if (allowedAttributes.has(key) && v !== null) out.attrs[key] = cl(v, -MECHANIC_LIMITS.attributeDelta, MECHANIC_LIMITS.attributeDelta);
        }
      }
      if (Array.isArray(raw.items)) out.items = raw.items.slice(0, MECHANIC_LIMITS.itemCount).map(it => {
        const obj = typeof it === 'string' ? { name: it } : (isPlainRecord(it) ? it : {});
        const name = cleanLabel(obj.name, 100);
        if (!name) return null;
        return { name, category: cleanLabel(obj.category || 'Gear', 40) || 'Gear',
          powerBonus: cl(finiteNumber(obj.powerBonus, 5), -10000, 10000),
          qty: cl(Math.floor(finiteNumber(obj.qty, 1)), 1, 9999), equipped: obj.equipped === true };
      }).filter(Boolean);
      if (Array.isArray(raw.techniques)) out.techniques = raw.techniques.slice(0, MECHANIC_LIMITS.techniqueCount).map(tc => {
        const obj = typeof tc === 'string' ? { name: tc } : (isPlainRecord(tc) ? tc : {});
        const name = cleanLabel(obj.name, 100);
        if (!name) return null;
        return { name, kind: cleanLabel(obj.kind || 'Art', 40) || 'Art', rank: cleanLabel(obj.rank || 'Tier I', 40) || 'Tier I',
          mastery: cl(Math.floor(finiteNumber(obj.mastery, 1)), 1, 10000),
          powerBonus: cl(finiteNumber(obj.powerBonus, 8), -10000, 10000) };
      }).filter(Boolean);
      if (Array.isArray(raw.milestones)) out.milestones = raw.milestones.slice(0, MECHANIC_LIMITS.milestoneCount).map(m => {
        const obj = typeof m === 'string' ? { title: m } : (isPlainRecord(m) ? m : {});
        const title = cleanLabel(obj.title, 120);
        return title ? { title, detail: cleanLabel(obj.detail, 500) } : null;
      }).filter(Boolean);
      if (Array.isArray(raw.bonds)) out.bonds = raw.bonds.slice(0, MECHANIC_LIMITS.bondCount).map(b => {
        const obj = typeof b === 'string' ? { name: b } : (isPlainRecord(b) ? b : {});
        const name = cleanLabel(obj.name, 100);
        if (!name) return null;
        const role = String(obj.role || '').toLowerCase();
        const fam = isPlainRecord(obj.family) ? {
          relation: cleanLabel(obj.family.relation, 40),
          name: cleanLabel(obj.family.name, 100),
          age: finiteNumber(obj.family.age, null),
          revealed: obj.family.revealed === true
        } : null;
        return { name, role: BOND_TYPES.includes(role) ? role : '',
          affectionDelta: cl(finiteNumber(obj.affectionDelta, 0), -25, 25),
          trustDelta: cl(finiteNumber(obj.trustDelta, 0), -25, 25),
          stance: cleanLabel(obj.stance, 60), note: cleanLabel(obj.note, 240), family: fam };
      }).filter(Boolean);
      if (Array.isArray(raw.children)) out.children = raw.children.slice(0, MECHANIC_LIMITS.childCount).map(ch => {
        const obj = typeof ch === 'string' ? { name: ch } : (isPlainRecord(ch) ? ch : {});
        const name = cleanLabel(obj.name, 100);
        return name ? { name, age: cl(Math.floor(finiteNumber(obj.age, 0)), 0, 10000), aptitude: cleanLabel(obj.aptitude || 'Awakening', 80) } : null;
      }).filter(Boolean);
      if (Array.isArray(raw.names)) out.names = raw.names.slice(0, MECHANIC_LIMITS.bondCount).map(x => cleanLabel(typeof x === 'string' ? x : x?.name, 100)).filter(Boolean);
      if (isPlainRecord(raw.cheat)) {
        const stage = cleanLabel(raw.cheat.stage, 40), note = cleanLabel(raw.cheat.note, 300);
        if (stage || note) out.cheat = { stage, note };
      }
      if (raw.marketMood !== undefined) out.marketMood = cleanLabel(raw.marketMood, 40);
      if (Array.isArray(raw.nextChoices)) out.nextChoices = raw.nextChoices.slice(0, MECHANIC_LIMITS.choiceCount).map(x => cleanLabel(x, 180)).filter(Boolean);
      return out;
    }

    // display name for a resource id
    const resLabel = (S, k) => (getWorld(S).resources || []).find(r => r.id === k)?.name || k;
    // display name for an attribute id
    const attrLabel = (S, k) => (getWorld(S).attributes || []).find(a => a.id === k)?.name || k;
    // compact JSON snapshot of state for undo
    function slimSnap(S) { const o = clone(S); delete o.lorebook; delete o.recaps; delete o.extraMemory; delete o.worldPremise; delete o.worldRules; return JSON.stringify(o); }
    // restores a snapshot and re-normalizes it
    function parseSnap(str) {
      const o = JSON.parse(str); const cur = app.state;
      for (const k of ['lorebook', 'recaps', 'extraMemory', 'worldPremise', 'worldRules']) if (o[k] === undefined) o[k] = clone(cur[k]);
      if (o.extraMemory) o.extraMemory.lastSyncTurn = Math.min(o.extraMemory.lastSyncTurn || 0, o.n || 0);
      return normalizeState(o);
    }
