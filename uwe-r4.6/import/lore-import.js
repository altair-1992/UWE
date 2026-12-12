// Lore/canon document import (md, txt, json, docx) -> lorebook records.
// ------------------------------------------------------------
    // Document import: Markdown/text are parsed directly; DOCX is read from its
    // standard ZIP container using the browser's DecompressionStream API.
    // reads one file out of a ZIP (DOCX) with DecompressionStream
    async function readZipEntry(arrayBuffer, wantedName) {
      const view = new DataView(arrayBuffer);
      const bytes = new Uint8Array(arrayBuffer);
      const decoder = new TextDecoder();
      let eocd = -1;
      for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
        if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
      }
      if (eocd < 0) throw new Error('This DOCX file is not a valid ZIP document.');
      const count = view.getUint16(eocd + 10, true);
      let offset = view.getUint32(eocd + 16, true);
      for (let n = 0; n < count; n++) {
        if (view.getUint32(offset, true) !== 0x02014b50) break;
        const method = view.getUint16(offset + 10, true);
        const compressedSize = view.getUint32(offset + 20, true);
        const nameLen = view.getUint16(offset + 28, true);
        const extraLen = view.getUint16(offset + 30, true);
        const commentLen = view.getUint16(offset + 32, true);
        const localOffset = view.getUint32(offset + 42, true);
        const name = decoder.decode(bytes.slice(offset + 46, offset + 46 + nameLen));
        if (name === wantedName) {
          const localNameLen = view.getUint16(localOffset + 26, true);
          const localExtraLen = view.getUint16(localOffset + 28, true);
          const start = localOffset + 30 + localNameLen + localExtraLen;
          const compressed = bytes.slice(start, start + compressedSize);
          if (method === 0) return compressed;
          if (method !== 8 || typeof DecompressionStream === 'undefined') {
            throw new Error('DOCX decompression is not supported by this browser. Try exporting the document as Markdown or TXT.');
          }
          const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
          return new Uint8Array(await new Response(stream).arrayBuffer());
        }
        offset += 46 + nameLen + extraLen + commentLen;
      }
      throw new Error('The DOCX document does not contain its main document.xml content.');
    }

    // splits text into titled lore sections by headings/size
    function splitLoreSections(text, sourceName = 'Imported Lore') {
      const clean = String(text || '').replace(/\r/g, '').replace(/\u0000/g, '').trim();
      if (!clean) return [];
      const lines = clean.split('\n');
      const sections = [];
      let title = sourceName.replace(/\.[^.]+$/, '') || 'Imported Lore';
      let body = [];
      const flush = () => {
        const content = body.join('\n').trim();
        if (content) sections.push({ title, content });
        body = [];
      };
      for (const raw of lines) {
        const line = raw.trim();
        const md = line.match(/^#{1,6}\s+(.+)$/);
        const docHeading = line.match(/^\[\[\s*(.{1,100}?)\s*\]\]$/);
        const underlineHeading = line && body.length && /^\s*(={3,}|-{3,})\s*$/.test(line);
        if (md || docHeading) {
          flush(); title = (md?.[1] || docHeading?.[1] || '').replace(/[*_`]/g, '').trim() || 'Untitled Entry';
        } else if (underlineHeading) {
          const previous = body.pop(); flush(); title = String(previous || 'Untitled Entry').trim();
        } else {
          body.push(raw);
        }
      }
      flush();
      if (!sections.length) {
        const paragraphs = clean.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
        let part = '', index = 1;
        for (const para of paragraphs) {
          if (part && (part.length + para.length > 2600)) {
            sections.push({ title: `${title} ${index++}`, content: part }); part = '';
          }
          part += (part ? '\n\n' : '') + para;
        }
        if (part) sections.push({ title: paragraphs.length === 1 ? title : `${title} ${index}`, content: part });
      }
      // Keep entries bounded even when a source contains one enormous paragraph.
      const out = [];
      for (const section of sections) {
        const paragraphs = section.content.split(/\n\s*\n/).filter(Boolean);
        let chunk = '', n = 1;
        const emit = () => {
          if (!chunk.trim()) return;
          out.push({ title: n === 1 ? section.title : `${section.title} (${n})`, content: chunk.trim() });
          chunk = ''; n++;
        };
        for (const rawPara of paragraphs) {
          let para = rawPara;
          while (para.length > 3000) {
            if (chunk) emit();
            let cut = para.lastIndexOf(' ', 3000);
            if (cut < 1500) cut = 3000;
            chunk = para.slice(0, cut);
            emit();
            para = para.slice(cut).trimStart();
          }
          if (chunk && chunk.length + para.length + 2 > 3000) emit();
          chunk += (chunk ? '\n\n' : '') + para;
        }
        emit();
      }
      return out;
    }

    // turns imported JSON into lore sections
    function jsonDocumentToSections(value, sourceName = 'Imported JSON') {
      const sections = [];
      const scalarText = v => {
        if (v === null || v === undefined) return '';
        if (typeof v === 'string') return v.trim();
        if (typeof v === 'number' || typeof v === 'boolean') return String(v);
        if (Array.isArray(v)) return v.map(x => scalarText(x)).filter(Boolean).join(', ');
        return '';
      };
      const cleanTitle = v => String(v || '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
      const addRecord = (record, fallbackTitle) => {
        const title = cleanTitle(record.title || record.name || record.key || record.id || fallbackTitle);
        const contentParts = [];
        for (const key of ['content', 'text', 'body', 'description', 'details', 'lore', 'summary', 'rules']) {
          const text = scalarText(record[key]);
          if (text) contentParts.push(text);
        }
        if (!contentParts.length) {
          const rest = Object.entries(record).filter(([k, v]) => !['title','name','key','id','keywords','enabled','content','text','body','description','details','lore','summary','rules'].includes(k) && v !== null && v !== undefined)
            .map(([k, v]) => `${cleanTitle(k)}: ${typeof v === 'object' ? JSON.stringify(v, null, 2) : String(v)}`);
          contentParts.push(...rest);
        }
        if (title && contentParts.join('\n\n').trim()) sections.push({
          title,
          content: contentParts.join('\n\n').trim(),
          keywords: scalarText(record.keywords),
          enabled: record.enabled !== false
        });
      };
      const walk = (node, path = []) => {
        if (node === null || node === undefined) return;
        if (Array.isArray(node)) {
          node.forEach((item, i) => {
            const fallback = [...path, `Entry ${i + 1}`].filter(Boolean).join(' — ');
            if (item && typeof item === 'object' && !Array.isArray(item)) {
              const hasBody = ['content','text','body','description','details','lore','summary','rules'].some(k => scalarText(item[k]));
              if (hasBody) addRecord(item, fallback);
              else walk(item, [...path, item.title || item.name || `Entry ${i + 1}`]);
            } else {
              const text = scalarText(item);
              if (text) sections.push({ title: fallback, content: text });
            }
          });
          return;
        }
        if (typeof node !== 'object') {
          const text = scalarText(node);
          if (text) sections.push({ title: path.map(cleanTitle).filter(Boolean).join(' — ') || sourceName.replace(/\.[^.]+$/, ''), content: text });
          return;
        }
        const directBody = ['content','text','body','description','details','lore','summary','rules'].some(k => scalarText(node[k]));
        if (directBody) addRecord(node, path.join(' — ') || sourceName.replace(/\.[^.]+$/, ''));
        for (const [key, child] of Object.entries(node)) {
          if (['id','keywords','enabled','source','title','name','key','content','text','body','description','details','lore','summary','rules'].includes(key) && directBody) continue;
          if (child === null || child === undefined) continue;
          const next = [...path, cleanTitle(key)];
          if (typeof child === 'object') walk(child, next);
          else {
            const text = scalarText(child);
            if (text) sections.push({ title: next.join(' — '), content: text });
          }
        }
      };
      // Common exported lorebook/save shapes are unwrapped without losing their keys.
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        const preferred = ['lorebook','entries','lore','sections','codex'];
        const found = preferred.filter(k => Array.isArray(value[k]));
        if (found.length) {
          for (const key of found) walk(value[key], [cleanTitle(key)]);
          for (const [key, child] of Object.entries(value)) if (!preferred.includes(key)) walk(child, [cleanTitle(key)]);
        } else walk(value, []);
      } else walk(value, []);
      return sections.filter(x => x.title && x.content).map((x, i) => ({
        title: String(x.title || `Entry ${i + 1}`),
        content: String(x.content || ''),
        keywords: Array.isArray(x.keywords) ? x.keywords.map(String).join(', ') : String(x.keywords || ''),
        enabled: x.enabled !== false
      }));
    }

    // plain text from md/txt/docx
    async function extractDocumentText(file) {
      const name = String(file?.name || 'Imported Document');
      const ext = name.toLowerCase().split('.').pop();
      if (ext === 'docx') {
        const zip = await readZipEntry(await file.arrayBuffer(), 'word/document.xml');
        const xml = new TextDecoder().decode(zip);
        const xmlDoc = new DOMParser().parseFromString(xml, 'application/xml');
        if (xmlDoc.querySelector('parsererror')) throw new Error('Could not read the DOCX document XML.');
        const paragraphs = [...xmlDoc.getElementsByTagNameNS('*', 'p')].map(p => {
          const style = p.getElementsByTagNameNS('*', 'pStyle')[0]?.getAttribute('w:val') || '';
          const text = [...p.getElementsByTagNameNS('*', 't')].map(t => t.textContent || '').join('');
          return { style, text: text.trim() };
        }).filter(p => p.text);
        return paragraphs.map(p => /^heading[1-6]$/i.test(p.style)
          ? `\n## ${p.text}\n` : p.text).join('\n');
      }
      if (['md', 'markdown', 'txt', 'text'].includes(ext)) return await file.text();
      throw new Error('Supported formats: JSON (.json), DOCX, Markdown (.md) and plain text (.txt).');
    }

    // Keep JSON lorebook metadata (especially trigger keywords and enabled state)
    // intact instead of flattening JSON to Markdown and parsing it a second time.
    // text -> sections
    async function extractDocumentSections(file) {
      if (!file) return [];
      const name = String(file.name || 'Imported Document');
      const ext = name.toLowerCase().split('.').pop();
      if (ext === 'json') {
        let parsed;
        try { parsed = JSON.parse(await file.text()); }
        catch (err) { throw new Error(`Invalid JSON document: ${err.message}`); }
        const sections = jsonDocumentToSections(parsed, name);
        if (!sections.length) throw new Error('The JSON file contains no readable lore or world sections.');
        return sections;
      }
      const raw = await extractDocumentText(file);
      return splitLoreSections(raw, name);
    }

    // sections -> lorebook records
    function makeLoreRecords(sections, sourceName = 'Imported Document') {
      const stamp = Date.now();
      return sections.map((section, i) => {
        const title = String(section.title || `Lore Entry ${i + 1}`).trim().slice(0, 180);
        const autoKeywords = [...new Set((title.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || []).filter(w => !['the','and','for','from','with','about','world','entry'].includes(w)))].slice(0, 12).join(', ');
        const keywords = (Array.isArray(section.keywords) ? section.keywords.join(', ') : String(section.keywords || autoKeywords)).trim().slice(0, 500);
        return {
          id: `lore_${stamp}_${i}_${Math.random().toString(36).slice(2,8)}`,
          title,
          keywords,
          enabled: section.enabled !== false,
          content: String(section.content || '').slice(0, 20000),
          source: sourceName
        };
      }).filter(entry => entry.title && entry.content.trim());
    }

    // decides lore vs canon sections
    function classifyImportedSections(sections) {
      const premise = [], rules = [];
      for (const section of sections || []) {
        const key = String(section.title || '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().replace(/[_-]+/g, ' ');
        if (/\b(premise|overview|setting|world concept|world summary|synopsis)\b/.test(key)) premise.push(section.content);
        if (/\b(rule|rules|law|laws|canon|mechanic|mechanics|system|magic|technology|cultivation)\b/.test(key)) rules.push(`${section.title}\n${section.content}`);
      }
      return { premise, rules };
    }

    // merges lore, skipping duplicates
    function mergeUniqueLore(existing, incoming) {
      const list = Array.isArray(existing) ? existing.slice() : [];
      const signatures = new Set(list.map(e => `${String(e.title || '').trim().toLowerCase()}\u0000${String(e.content || '').trim().toLowerCase()}`));
      const added = [];
      for (const entry of incoming || []) {
        const signature = `${String(entry.title || '').trim().toLowerCase()}\u0000${String(entry.content || '').trim().toLowerCase()}`;
        if (signatures.has(signature)) continue;
        signatures.add(signature);
        list.push(entry);
        added.push(entry);
      }
      return { list, added };
    }

    // appends canon text, skipping duplicates
    function appendUniqueCanon(existing, incoming) {
      const current = String(existing || '').trim();
      const blocks = current ? current.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean) : [];
      const seen = new Set(blocks.map(x => x.toLowerCase()));
      for (const raw of incoming || []) {
        const block = String(raw || '').trim();
        if (!block) continue;
        const key = block.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        blocks.push(block);
      }
      return blocks.join('\n\n');
    }

    // entry point for lore/canon document import
    async function importLoreDocument(file, target = 'campaign') {
      if (!file) return [];
      if (Number(file.size) > 20 * 1024 * 1024) throw new Error('Document exceeds the 20 MB import limit.');
      const sections = await extractDocumentSections(file);
      if (!sections.length) throw new Error('No readable sections or text were found in this document.');
      const entries = makeLoreRecords(sections, file.name || 'Imported Document');
      if (target === 'campaign') {
        const { premise, rules } = classifyImportedSections(sections);
        if (premise.length) app.state.worldPremise = appendUniqueCanon(app.state.worldPremise, premise);
        if (rules.length) app.state.worldRules = appendUniqueCanon(app.state.worldRules, rules);
        const merged = mergeUniqueLore(app.state.lorebook, entries);
        app.state.lorebook = merged.list;
        await app.save();
        return merged.added;
      }
      return entries;
    }
