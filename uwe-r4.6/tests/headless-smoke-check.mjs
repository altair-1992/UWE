#!/usr/bin/env node
// Lightweight real-browser smoke test for the built standalone application.
// Uses Chrome's native headless --dump-dom mode; no Playwright/WebDriver runtime.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const browser = process.argv[2];
const html = path.resolve(process.argv[3] || 'dist/UWE-v2.0-beta2-phase-H5.6l-content-integration.html');
if (!browser || !fs.existsSync(browser)) throw new Error('Usage: node tests/headless-smoke-check.mjs <chrome-headless-shell-path> [built-html-path]');
if (!fs.existsSync(html) || fs.statSync(html).size < 1000) throw new Error('Built standalone HTML is missing or unexpectedly small: ' + html);

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'uwe-headless-'));
try {
  const result = spawnSync(browser, [
    '--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--no-first-run', '--no-default-browser-check', '--allow-file-access-from-files',
    '--disable-background-networking', '--disable-extensions',
    '--user-data-dir=' + profile, '--virtual-time-budget=12000', '--dump-dom',
    pathToFileURL(html).href
  ], { encoding: 'utf8', timeout: 45000, maxBuffer: 12 * 1024 * 1024 });

  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('Headless Chrome exited ' + result.status + ': ' + (result.stderr || '').slice(-3000));
  const dom = result.stdout || '';
  if (!dom.includes('<title>Universal World Engine v2.0 Beta 2</title>')) throw new Error('Browser did not render the expected UWE document title.');
  const appStart = dom.indexOf('id="app"');
  if (appStart < 0) throw new Error('Application mount element #app is missing from rendered DOM.');
  const appOpen = dom.indexOf('>', appStart);
  const appClose = dom.indexOf('</div>', appOpen);
  const app = appClose >= 0 ? dom.slice(appOpen + 1, appClose) : '';
  if (app.trim().length < 40) throw new Error('Application mount element is empty; startup may have failed.');
  if (/Uncaught (?:Error|TypeError|ReferenceError)|SyntaxError:/i.test(result.stderr || '')) throw new Error('Browser reported a JavaScript startup error: ' + result.stderr.slice(-3000));
  console.log('Headless Chromium smoke test passed.');
  console.log('Rendered title, mounted #app (' + app.trim().length + ' characters), and completed 12-second virtual startup window.');
} finally {
  fs.rmSync(profile, { recursive: true, force: true });
}
