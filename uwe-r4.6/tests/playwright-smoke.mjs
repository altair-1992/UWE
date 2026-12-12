import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appPath = path.join(root, 'dist', 'UWE-v2.0-beta2-phase-H5.6l-content-integration.html');
assert.ok(fs.existsSync(appPath), `standalone build exists: ${appPath}`);

const server = http.createServer((_request, response) => {
  response.writeHead(200, {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-store'
  });
  fs.createReadStream(appPath).pipe(response);
});
await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', resolve);
});
const address = server.address();
const browser = await chromium.launch({
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage']
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(10000);
const pageErrors = [];
const consoleErrors = [];
await page.addInitScript(() => {
  window.__uweBrowserErrors = [];
  window.addEventListener('error', event => window.__uweBrowserErrors.push({ message: event.message, filename: event.filename, line: event.lineno, column: event.colno }));
});
page.on('pageerror', error => pageErrors.push(error.stack || error.message));
page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });

try {
  const sourceLines = fs.readFileSync(appPath, 'utf8').split('\n');
  console.log('Standalone HTML source around reported line:', JSON.stringify(sourceLines.slice(26537, 26545).map((line, index) => ({ line: 26538 + index, text: line.slice(0, 700) })), null, 2));
  const response = await page.goto(`http://127.0.0.1:${address.port}/`, {
    waitUntil: 'domcontentloaded',
    timeout: 20000
  });
  assert.equal(response?.status(), 200, 'standalone app served successfully');
  await page.locator('body').waitFor({ state: 'visible' });
  await page.waitForTimeout(500);

  const result = await page.evaluate(() => ({
    title: document.title,
    readyState: document.readyState,
    bodyText: document.body.innerText,
    browserErrors: window.__uweBrowserErrors || [],
    failingSourceLines: (() => { const lines = document.documentElement.outerHTML.split('\n'); return lines.slice(16554, 16562).map((line, index) => ({ line: 16555 + index, text: line.slice(0, 500) })); })(),
    bodyChildren: document.body.children.length,
    storageAvailable: (() => {
      try {
        localStorage.setItem('__uwe_pw__', '1');
        localStorage.removeItem('__uwe_pw__');
        return true;
      } catch {
        return false;
      }
    })()
  }));
  console.log('Playwright diagnostics:', JSON.stringify({ title: result.title, bodyText: result.bodyText.slice(0, 1200), browserErrors: result.browserErrors, failingSourceLines: result.failingSourceLines, pageErrors, consoleErrors }, null, 2));
  assert.match(result.title, /Universal World Engine|UWE/i, 'application title is present');
  assert.ok(result.bodyText.trim().length > 40, 'application rendered visible body content');
  assert.match(result.bodyText, /Universal World Engine|Creation|World|Campaign|UWE/i, 'recognizable application shell rendered');
  assert.ok(result.bodyChildren > 0, 'document body has rendered children');
  assert.equal(result.storageAvailable, true, 'browser storage is available');
  assert.deepEqual(pageErrors, [], 'no uncaught JavaScript page errors');
  assert.deepEqual(consoleErrors, [], 'no browser console errors');

  console.log('PASS Playwright standalone browser smoke test');
  console.log(JSON.stringify({ title: result.title, readyState: result.readyState, bodyChildren: result.bodyChildren, storageAvailable: result.storageAvailable, pageErrors }, null, 2));
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
