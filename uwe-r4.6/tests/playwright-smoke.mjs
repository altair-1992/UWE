import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appPath = path.join(root, 'dist', 'UWE-v2.0-beta2-phase-H5.6l-content-integration.html');
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const pageErrors = [];
page.on('pageerror', error => pageErrors.push(error.message));

try {
  const response = await page.goto(pathToFileURL(appPath).href, { waitUntil: 'commit', timeout: 15000 });
  assert.equal(response, null, 'file:// navigation should not require a network response');
  await page.waitForTimeout(3000);

  const title = await page.title();
  const bodyText = await page.locator('body').innerText();
  assert.match(title, /Universal World Engine|UWE/i, 'standalone page title is present');
  assert.ok(bodyText.trim().length > 40, 'application rendered visible body content');
  assert.match(bodyText, /Universal World Engine|Creation|World|Campaign|UWE/i, 'application shell rendered recognizable content');

  const diagnostics = await page.evaluate(() => ({
    readyState: document.readyState,
    bodyChildren: document.body.children.length,
    appElementCount: document.querySelectorAll('#app, #root, main, [data-app]').length,
    storageAvailable: (() => { try { localStorage.setItem('__uwe_pw__', '1'); localStorage.removeItem('__uwe_pw__'); return true; } catch { return false; } })()
  }));
  assert.equal(diagnostics.readyState, 'complete', 'document completed loading');
  assert.ok(diagnostics.bodyChildren > 0, 'document body has rendered children');
  assert.equal(diagnostics.storageAvailable, true, 'browser storage is available');
  assert.deepEqual(pageErrors, [], 'no uncaught JavaScript page errors');

  console.log('PASS Playwright standalone browser smoke test');
  console.log(JSON.stringify({ title, diagnostics, pageErrors }, null, 2));
} finally {
  await browser.close();
}
