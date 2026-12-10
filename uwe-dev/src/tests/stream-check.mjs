import fs from 'node:fs';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'engine/mechanics.js'), 'utf8');
const start = source.indexOf('async function readStreamed(');
const end = source.indexOf('\n    // number or fallback', start);
assert(start >= 0 && end > start, 'readStreamed function should exist');
const readStreamed = new Function(`${source.slice(start, end)}; return readStreamed;`)();

function responseFromChunks(chunks) {
  let i = 0;
  return { body: { getReader: () => ({
    async read() { return i < chunks.length ? { done: false, value: new TextEncoder().encode(chunks[i++]) } : { done: true }; },
    async cancel() {}
  }) } };
}

const deltas = [];
const finalEvent = 'data: {"choices":[{"delta":{"content":"valid reply"},"finish_reason":"stop"}]}';
const parsed = await readStreamed(responseFromChunks([finalEvent]), 'openai', (text, thinking) => deltas.push([text, thinking]));
assert.equal(parsed.choices[0].message.content, 'valid reply');
assert.equal(deltas.at(-1)[0], 'valid reply');

const refusal = 'data: {"type":"message_delta","delta":{"stop_reason":"refusal"}}\n';
await assert.rejects(
  readStreamed(responseFromChunks([refusal]), 'anthropic', () => {}, 50),
  /refused this response/
);

const stalled = { body: { getReader: () => ({ read: () => new Promise(() => {}), async cancel() {} }) } };
await assert.rejects(readStreamed(stalled, 'openai', () => {}, 5), /stream stalled/);

console.log('PASS streaming final event without newline');
console.log('PASS Anthropic refusal event rejected');
console.log('PASS stalled stream times out');
