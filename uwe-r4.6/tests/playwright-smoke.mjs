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
  console.log('Playwright diagnostics:', JSON.stringify({ title: result.title, readyState: result.readyState, bodyChildren: result.bodyChildren, storageAvailable: result.storageAvailable, browserErrors: result.browserErrors, pageErrors, consoleErrors }, null, 2));
  assert.match(result.title, /Universal World Engine|UWE/i, 'application title is present');
  assert.ok(result.bodyText.trim().length > 40, 'application rendered visible body content');
  assert.match(result.bodyText, /Universal World Engine|Creation|World|Campaign|UWE/i, 'recognizable application shell rendered');
  assert.ok(result.bodyChildren > 0, 'document body has rendered children');
  assert.equal(result.storageAvailable, true, 'browser storage is available');
  assert.deepEqual(pageErrors, [], 'no uncaught JavaScript page errors');
  assert.deepEqual(consoleErrors, [], 'no browser console errors');

  await page.locator('.uwe-studio-mode').filter({ hasText: 'Custom' }).click();
  const stageLinks = page.locator('.uwe-stage-link');
  await stageLinks.first().waitFor({ state: 'visible' });
  assert.equal(await stageLinks.count(), 10, 'all ten semantic creation stages are available');

  await page.getByRole('button', { name: /Narrative Configuration/ }).click();
  await page.locator('.uwe-narrative-picker').waitFor({ state: 'attached' });
  assert.equal(await page.locator('.uwe-scenario-picker[aria-label="Starting scenarios"]').count(), 0,
    'Narrative Configuration does not render starting scenario controls');

  await page.getByRole('button', { name: /Starting Situation & Affiliations/ }).click();
  await page.locator('.uwe-scenario-picker[aria-label="Starting scenarios"]').waitFor({ state: 'attached' });
  assert.equal(await page.locator('.uwe-narrative-picker').count(), 0,
    'Starting Situation does not render narrative style controls');
  const startingText = await page.locator('.uwe-stage-main').innerText();
  assert.match(startingText, /Opening Event|Custom Opening Hook|Starting Scenario/,
    'Starting Situation retains opening circumstances');

  await page.getByRole('button', { name: /World Modifiers/ }).click();
  const modifierPreset = page.locator('select.uwe-modifier-preset-select');
  await modifierPreset.waitFor({ state: 'attached' });
  assert.ok(await modifierPreset.locator('option').count() >= 12,
    'modifier preset dropdown contains Manual Selection and built-in presets');

  const expectedStageHeadings = [
    'World Foundation',
    'World Modifiers',
    'Story Premise',
    'Protagonist Archetype',
    'Character Identity & Background',
    'Progression & Abilities',
    'Starting Situation & Affiliations',
    'Special Advantages',
    'Narrative Configuration'
  ];
  for (const stageName of expectedStageHeadings) {
    await page.locator('.uwe-stage-link').filter({ hasText: stageName }).click();
    await page.waitForFunction(expected => {
      const heading = document.querySelector('.uwe-stage-heading h2');
      return heading && heading.textContent.trim() === expected;
    }, stageName, { timeout: 10000 });
    const heading = page.locator('.uwe-stage-heading h2');
    assert.equal((await heading.innerText()).trim(), stageName, `stage heading renders: ${stageName}`);
  }
  await page.locator('.uwe-stage-link').filter({ hasText: 'Character Identity & Background' }).click();
  const identityPanel = page.locator('.uwe-character-stage-identity');
  await identityPanel.waitFor({ state: 'attached' });
  await identityPanel.locator('input[placeholder="Character name"]').fill('Playwright Acceptance Hero');
  await identityPanel.locator('input[type="number"]').first().fill('25');
  await identityPanel.locator('textarea[placeholder^="Describe appearance"]').fill('Silver eyes, weathered travel coat and a distinctive scar.');
  await identityPanel.locator('textarea[placeholder="Family history, formative events, education, hardships, achievements…"]').fill('Raised among travelling archivists; learned to preserve oral histories.');

  assert.equal(await identityPanel.locator('textarea[placeholder^="Describe appearance"]').inputValue(), 'Silver eyes, weathered travel coat and a distinctive scar.',
    'appearance input accepts text before navigation');

  await page.locator('.uwe-stage-link').filter({ hasText: 'World Foundation' }).click();
  await page.waitForFunction(() => document.querySelector('.uwe-stage-heading h2')?.textContent.trim() === 'World Foundation');
  await page.locator('.uwe-stage-link').filter({ hasText: 'Character Identity & Background' }).click();
  await page.waitForFunction(() => document.querySelector('.uwe-stage-heading h2')?.textContent.trim() === 'Character Identity & Background');
  const identityReloaded = page.locator('.uwe-character-stage-identity');
  assert.equal(await identityReloaded.locator('input[placeholder="Character name"]').inputValue(), 'Playwright Acceptance Hero',
    'identity name survives semantic stage navigation');
  assert.equal(await identityReloaded.locator('input[type="number"]').first().inputValue(), '25',
    'identity age survives semantic stage navigation');
  assert.equal(await identityReloaded.locator('textarea[placeholder^="Describe appearance"]').inputValue(), 'Silver eyes, weathered travel coat and a distinctive scar.',
    'appearance notes survive semantic stage navigation');
  assert.equal(await identityReloaded.locator('textarea[placeholder="Family history, formative events, education, hardships, achievements…"]').inputValue(), 'Raised among travelling archivists; learned to preserve oral histories.',
    'background notes survive semantic stage navigation');
  const backgroundPanel = identityReloaded.locator('.uwe-character-builder-panel').filter({ hasText: 'Life before the campaign' });
  await backgroundPanel.locator('input[placeholder="Add a custom background…"]').fill('Playwright Custom Background');
  await backgroundPanel.getByRole('button', { name: 'Add custom' }).click();
  await backgroundPanel.locator('.uwe-character-chip').filter({ hasText: 'Playwright Custom Background' }).waitFor({ state: 'attached' });
  await page.locator('.uwe-stage-link').filter({ hasText: 'World Foundation' }).click();
  await page.waitForFunction(() => document.querySelector('.uwe-stage-heading h2')?.textContent.trim() === 'World Foundation');
  await page.locator('.uwe-stage-link').filter({ hasText: 'Character Identity & Background' }).click();
  await page.waitForFunction(() => document.querySelector('.uwe-stage-heading h2')?.textContent.trim() === 'Character Identity & Background');
  assert.equal(await page.locator('.uwe-character-stage-identity .uwe-character-chip').filter({ hasText: 'Playwright Custom Background' }).count(), 1,
    'custom background selection survives semantic stage navigation');

  await page.locator('.uwe-studio-mode').filter({ hasText: 'Guided' }).click();
  await page.locator('.uwe-stage-link').filter({ hasText: 'World Foundation' }).click();
  await page.waitForFunction(() => document.querySelector('.uwe-stage-heading h2')?.textContent.trim() === 'World Foundation');
  assert.equal(await page.locator('.uwe-stage-link').nth(1).isDisabled(), true,
    'Guided mode locks future stages before they are reached');
  await page.getByRole('button', { name: /Continue guided setup/ }).click();
  await page.waitForFunction(() => document.querySelector('.uwe-stage-heading h2')?.textContent.trim() === 'World Modifiers');
  assert.equal(await page.locator('.uwe-stage-link').nth(2).isDisabled(), true,
    'Guided mode unlocks the next stage while keeping later stages locked');
  await page.getByRole('button', { name: /Previous stage/ }).click();
  await page.waitForFunction(() => document.querySelector('.uwe-stage-heading h2')?.textContent.trim() === 'World Foundation');
  await page.locator('.uwe-studio-mode').filter({ hasText: 'Custom' }).click();

  await page.locator('.uwe-stage-link').filter({ hasText: 'Review & Launch' }).click();
  await page.waitForTimeout(150);
  assert.match(await page.locator('body').innerText(), /Review|Launch|Campaign/i,
    'Review & Launch opens its review surface');

  assert.deepEqual(pageErrors, [], 'no uncaught JavaScript errors during Creation Studio navigation');
  assert.deepEqual(consoleErrors, [], 'no browser console errors during Creation Studio navigation');

  const quickPage = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const quickPageErrors = [];
  quickPage.on('pageerror', error => quickPageErrors.push(error.stack || error.message));
  await quickPage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await quickPage.getByRole('button', { name: 'Start with Quick Start' }).click();
  const quickCard = quickPage.locator('.uwe-quick-start-card');
  await quickCard.waitFor({ state: 'visible' });
  await quickPage.locator('.uwe-foundation-card').first().click();
  await quickCard.locator('input[placeholder="Character name"]').fill('Playwright QuickStart Hero');
  await quickCard.locator('input[type="number"]').fill('23');
  await quickPage.evaluate(() => {
    app.play = async () => { app.__quickStartPlayed = true; };
  });
  await quickCard.getByRole('button', { name: 'Start Campaign' }).click();
  await quickPage.waitForFunction(() => app.__quickStartPlayed === true, null, { timeout: 20000 });
  const quickResult = await quickPage.evaluate(() => ({
    name: app.state.char?.name,
    age: app.state.char?.age0,
    foundationId: app.state._setupDraft?.worldFoundationId,
    quickStartActive: app._quickStartActive === true
  }));
  assert.equal(quickResult.name, 'Playwright QuickStart Hero', 'Quick Start commits the entered protagonist name');
  assert.equal(quickResult.age, 23, 'Quick Start commits the entered protagonist age');
  assert.ok(quickResult.foundationId, 'Quick Start commits a selected world foundation');
  assert.equal(quickResult.quickStartActive, false, 'Quick Start exits its setup route after launch');
  assert.deepEqual(quickPageErrors, [], 'Quick Start launch has no uncaught JavaScript errors');
  await quickPage.close();



  console.log('PASS Playwright standalone browser smoke test');
  console.log('PASS Playwright Creation Studio semantic navigation and modifier preset UI checks');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
