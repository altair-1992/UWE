#!/usr/bin/env node
// Lightweight Chromium smoke test using HTTP + Chrome DevTools Protocol.
// No Playwright, WebDriver, or external browser automation framework.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const browser = process.argv[2];
const html = path.resolve(process.argv[3] || 'dist/UWE-v2.0-beta2-phase-H5.6l-content-integration.html');
if (!browser || !fs.existsSync(browser)) throw new Error('Usage: node tests/headless-smoke-check.mjs <chrome-headless-shell-path> [built-html-path]');
if (!fs.existsSync(html) || fs.statSync(html).size < 1000) throw new Error('Built standalone HTML is missing or unexpectedly small: ' + html);
if (typeof WebSocket !== 'function') throw new Error('Node.js WebSocket support is required (Node 22+).');

const htmlContent = fs.readFileSync(html);
const server = http.createServer((req, res) => {
  if (req.method !== 'GET' || (req.url !== '/' && req.url !== '/index.html')) {
    res.writeHead(404); res.end('Not found'); return;
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'content-length': htmlContent.length, 'cache-control': 'no-store' });
  res.end(htmlContent);
});
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'uwe-headless-'));
let chrome, ws, stderr = '', nextId = 0;
const pending = new Map(), runtimeErrors = [];

function send(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(new Error('CDP command timed out: ' + method)); }, 30000);
    pending.set(id, { resolve, reject, timer });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

try {
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  const address = server.address(), url = 'http://127.0.0.1:' + address.port + '/';
  const portFile = path.join(profile, 'DevToolsActivePort');
  chrome = spawn(browser, [
    '--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
    '--disable-extensions', '--remote-debugging-port=0', '--remote-debugging-address=127.0.0.1',
    '--remote-allow-origins=*', '--user-data-dir=' + profile, 'about:blank'
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  chrome.stderr.setEncoding('utf8');
  chrome.stderr.on('data', chunk => { stderr = (stderr + chunk).slice(-12000); });

  const deadline = Date.now() + 15000;
  while (!fs.existsSync(portFile) && Date.now() < deadline) {
    if (chrome.exitCode !== null) throw new Error('Headless Chrome exited before DevTools started: ' + stderr);
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  if (!fs.existsSync(portFile)) throw new Error('Timed out waiting for Chrome DevTools endpoint: ' + stderr);
  const [port] = fs.readFileSync(portFile, 'utf8').trim().split(/\r?\n/);
  let target;
  const targetDeadline = Date.now() + 10000;
  while (Date.now() < targetDeadline && !target) {
    const response = await fetch('http://127.0.0.1:' + port + '/json/list');
    const targets = await response.json();
    target = targets.find(item => item.type === 'page' && (item.url === 'about:blank' || item.url === url));
    if (!target) await new Promise(resolve => setTimeout(resolve, 100));
  }
  if (!target?.webSocketDebuggerUrl) throw new Error('Chrome did not expose a DevTools page target for ' + url + ': ' + stderr);

  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timed out connecting to the page DevTools target.')), 10000);
    ws.addEventListener('open', () => { clearTimeout(timer); resolve(); }, { once: true });
    ws.addEventListener('error', () => { clearTimeout(timer); reject(new Error('Could not connect to page DevTools: ' + stderr)); }, { once: true });
  });
  ws.addEventListener('message', event => {
    let message;
    try { message = JSON.parse(event.data); } catch { return; }
    if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails?.exception?.description || message.params.exceptionDetails?.text || 'Uncaught browser exception');
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') runtimeErrors.push('console.error: ' + (message.params.args || []).map(arg => arg.value ?? arg.description ?? '').join(' '));
    if (message.id && pending.has(message.id)) {
      const item = pending.get(message.id); pending.delete(message.id); clearTimeout(item.timer);
      if (message.error) item.reject(new Error(message.error.message)); else item.resolve(message.result || {});
    }
  });

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Page.navigate', { url });
  const evaluation = await send('Runtime.evaluate', {
    expression: `(async () => {
      const deadline = Date.now() + 20000;
      let app = document.querySelector('#app');
      while (Date.now() < deadline) {
        app = document.querySelector('#app');
        if (document.readyState === 'complete' && app && app.innerHTML.trim().length > 40) break;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      return { title: document.title, readyState: document.readyState, url: location.href,
        appFound: !!app, appHtmlLength: app ? app.innerHTML.trim().length : 0,
        appTextLength: app ? (app.innerText || '').trim().length : 0 };
    })()`,
    awaitPromise: true, returnByValue: true
  });
  const result = evaluation.result?.value;
  if (!result) throw new Error('Chrome did not return browser evaluation results: ' + JSON.stringify(evaluation.exceptionDetails || {}));
  if (result.title !== 'Universal World Engine v2.0 Beta 2') throw new Error('Unexpected document title: ' + result.title);
  if (runtimeErrors.length) throw new Error('Browser runtime error(s): ' + runtimeErrors.join(' | ') + ' | mount=' + JSON.stringify(result));
  if (!result.appFound || result.appHtmlLength < 40) throw new Error('Application mount #app did not render content and no uncaught exception was captured: ' + JSON.stringify(result));
  console.log('Headless Chromium smoke test passed.');
  console.log('HTTP served standalone app; title verified; #app rendered ' + result.appHtmlLength + ' HTML characters and ' + result.appTextLength + ' text characters.');
} finally {
  try { ws?.close(); } catch {}
  if (chrome && chrome.exitCode === null) {
    chrome.kill('SIGTERM');
    await new Promise(resolve => {
      const timer = setTimeout(() => { chrome.kill('SIGKILL'); resolve(); }, 2000);
      chrome.once('exit', () => { clearTimeout(timer); resolve(); });
    });
  }
  await new Promise(resolve => server.close(resolve));
  fs.rmSync(profile, { recursive: true, force: true });
}
