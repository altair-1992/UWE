import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appPath = path.join(root, 'dist', 'UWE-v2.0-beta2-phase-H5.6l-content-integration.html');
const idbHarnessPath = path.join(root, 'tests', 'phase-i4-increment-7-indexeddb-acceptance.html');
assert.ok(fs.existsSync(appPath), `standalone build exists: ${appPath}`);
assert.ok(fs.existsSync(idbHarnessPath), `IndexedDB acceptance harness exists: ${idbHarnessPath}`);

const server = http.createServer((request, response) => {
  const pathname = String(request.url || '/').split('?')[0];
  const filePath = pathname === '/phase-i4-increment-7-indexeddb-acceptance.html' ? idbHarnessPath : appPath;
  response.writeHead(200, {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-store'
  });
  fs.createReadStream(filePath).pipe(response);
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
  const quickConsoleErrors = [];
  quickPage.on('pageerror', error => quickPageErrors.push(error.stack || error.message));
  quickPage.on('console', message => { if (message.type() === 'error') quickConsoleErrors.push(message.text()); });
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
  try {
    await quickPage.waitForFunction(() => app.__quickStartPlayed === true, null, { timeout: 30000 });
  } catch (error) {
    const diagnostic = await quickPage.evaluate(() => ({
      toast: document.querySelector('#toast')?.textContent || '',
      quickStartActive: app._quickStartActive,
      char: app.state.char,
      buttonText: document.querySelector('.uwe-quick-start-actions .btn:not(.g)')?.textContent || '',
      quickCardText: document.querySelector('.uwe-quick-start-card')?.innerText || ''
    }));
    console.log('Quick Start launch diagnostic:', JSON.stringify({ diagnostic, quickPageErrors, quickConsoleErrors }, null, 2));
    throw error;
  }
  const quickResult = await quickPage.evaluate(() => ({
    name: app.state.char?.name,
    age: app.state.char?.age0,
    foundationId: app.state.worldComposition?.foundationId,
    quickStartActive: app._quickStartActive === true
  }));
  assert.equal(quickResult.name, 'Playwright QuickStart Hero', 'Quick Start commits the entered protagonist name');
  assert.equal(quickResult.age, 23, 'Quick Start commits the entered protagonist age');
  assert.ok(quickResult.foundationId, 'Quick Start commits a selected world foundation');
  assert.equal(quickResult.quickStartActive, false, 'Quick Start exits its setup route after launch');

  await quickPage.reload({ waitUntil: 'domcontentloaded', timeout: 20000 });
  await quickPage.waitForFunction(() => typeof app !== 'undefined' && app.state.char?.name === 'Playwright QuickStart Hero', null, { timeout: 20000 });
  const quickReloaded = await quickPage.evaluate(() => ({
    name: app.state.char?.name,
    age: app.state.char?.age0,
    foundationId: app.state.worldComposition?.foundationId
  }));
  assert.equal(quickReloaded.name, 'Playwright QuickStart Hero', 'launched campaign protagonist survives a fresh browser page reload');
  assert.equal(quickReloaded.age, 23, 'launched campaign age survives a fresh browser page reload');
  assert.ok(quickReloaded.foundationId, 'launched campaign foundation survives a fresh browser page reload');
  assert.deepEqual(quickPageErrors, [], 'Quick Start launch and reload have no uncaught JavaScript errors');
  assert.deepEqual(quickConsoleErrors, [], 'Quick Start launch and reload have no browser console errors');
  await quickPage.close();

  const aiPage = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const aiPageErrors = [];
  aiPage.on('pageerror', error => aiPageErrors.push(error.stack || error.message));
  await aiPage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await aiPage.locator('.uwe-studio-mode').filter({ hasText: 'AI-assisted' }).click();
  await aiPage.locator('textarea[placeholder^="Type your custom campaign outline"]').fill('A frontier world with ancient observatories and competing city-states.');
  const aiInitial = await aiPage.evaluate(() => ({
    genre: app.state.worldConfig.genre,
    defaultRules: app.state.worldConfig.defaultRules
  }));
  await aiPage.evaluate(() => {
    app.state._setupDraft.name = 'AI Proposal Test Hero';
    app._creationProposal = {
      preset: {
        name: 'Playwright Proposed World',
        genre: 'Proposed Genre',
        description: 'A proposed world description.',
        defaultRules: 'Proposed world rules.',
        narrationDirective: 'Proposed narration direction.',
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 1000 },
        progression: { name: 'Proposed Progression', baseNeed: 100, stages: [{ id: 'novice', name: 'Novice' }] },
        attributes: [{ id: 'strength', name: 'Strength', base: 10 }],
        resources: [{ id: 'energy', name: 'Energy', start: 10 }],
        factionRanks: ['Novice'],
        origins: [{ name: 'Outsider', stage: 0, resources: {} }]
      },
      selected: {
        name: true, genre: false, description: true, defaultRules: false,
        narrationDirective: false, calendar: false, progression: false,
        attributes: false, resources: false, factionRanks: false, origins: false
      }
    };
    app._creationReviewOpen = true;
    app.paint();
  });
  const proposalCard = aiPage.locator('.uw-creation-review');
  await proposalCard.waitFor({ state: 'visible' });
  const proposalChecks = proposalCard.locator('input[type="checkbox"]');
  assert.equal(await proposalChecks.nth(0).isChecked(), true, 'AI proposal world name is selected by default');
  assert.equal(await proposalChecks.nth(1).isChecked(), false, 'AI proposal genre can remain unchecked');
  await proposalCard.getByRole('button', { name: 'Accept selected fields' }).click();
  const acceptedProposal = await aiPage.evaluate(() => ({
    worldName: app.state.worldConfig.name,
    genre: app.state.worldConfig.genre,
    description: app.state.worldConfig.description,
    defaultRules: app.state.worldConfig.defaultRules,
    protagonistName: app.state._setupDraft.name,
    draftWorldName: app.state._setupDraft.worldName,
    proposalCleared: app._creationProposal === null
  }));
  assert.equal(acceptedProposal.worldName, 'Playwright Proposed World', 'selected AI world name is applied');
  assert.equal(acceptedProposal.genre, aiInitial.genre, 'unchecked AI genre remains unchanged');
  assert.equal(acceptedProposal.description, 'A proposed world description.', 'selected AI description is applied');
  assert.equal(acceptedProposal.defaultRules, aiInitial.defaultRules, 'unchecked AI world rules remain unchanged');
  assert.equal(acceptedProposal.protagonistName, 'AI Proposal Test Hero', 'AI proposal application preserves protagonist identity');
  assert.equal(acceptedProposal.draftWorldName, 'Playwright Proposed World', 'accepted world name is synchronized to the shared draft');
  assert.equal(acceptedProposal.proposalCleared, true, 'accepted AI proposal is cleared');

  await aiPage.evaluate(() => {
    app._creationProposal = {
      preset: { name: 'Rejected World' },
      selected: { name: true }
    };
    app._creationReviewOpen = true;
    app.paint();
  });
  await aiPage.locator('.uw-creation-review').getByRole('button', { name: 'Reject proposal' }).click();
  const rejectedProposal = await aiPage.evaluate(() => ({
    worldName: app.state.worldConfig.name,
    proposalCleared: app._creationProposal === null
  }));
  assert.equal(rejectedProposal.worldName, 'Playwright Proposed World', 'rejecting an AI proposal does not change the accepted world');
  assert.equal(rejectedProposal.proposalCleared, true, 'rejected AI proposal is cleared');
  assert.deepEqual(aiPageErrors, [], 'AI-assisted proposal review has no uncaught JavaScript errors');
  await aiPage.close();

  const idbPage = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  const idbErrors = [];
  idbPage.on('pageerror', error => idbErrors.push(error.stack || error.message));
  await idbPage.goto(`http://127.0.0.1:${address.port}/phase-i4-increment-7-indexeddb-acceptance.html`, {
    waitUntil: 'domcontentloaded',
    timeout: 20000
  });
  await idbPage.getByRole('button', { name: 'Run IndexedDB acceptance tests' }).click();
  await idbPage.waitForFunction(
    () => document.querySelector('#status')?.textContent.includes('All browser IndexedDB acceptance checks passed.'),
    null,
    { timeout: 15000 }
  );
  const idbLog = await idbPage.locator('#log').innerText();
  assert.match(idbLog, /Invalid candidate caused the replacement transaction to fail/);
  assert.match(idbLog, /Failed replacement preserved original campaign state/);
  assert.match(idbLog, /Valid campaign replacement committed successfully/);
  assert.match(idbLog, /Committed campaign survives closing and reopening the database connection/);
  assert.deepEqual(idbErrors, [], 'native IndexedDB acceptance harness has no uncaught JavaScript errors');
  await idbPage.close();

  const rollbackPage = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await rollbackPage.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await rollbackPage.getByRole('button', { name: 'Start with Quick Start' }).click();
  const rollbackCard = rollbackPage.locator('.uwe-quick-start-card');
  await rollbackCard.waitFor({ state: 'visible' });
  await rollbackPage.locator('.uwe-foundation-card').first().click();
  await rollbackCard.locator('input[placeholder="Character name"]').fill('Playwright Rollback Hero');
  await rollbackCard.locator('input[type="number"]').fill('31');
  const rollbackBefore = await rollbackPage.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('uwe_v15_db', 2);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const read = store => new Promise((resolve, reject) => {
      const transaction = db.transaction(store, 'readonly');
      const request = transaction.objectStore(store).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const result = {
      name: app.state.char?.name,
      worldName: app.state.worldConfig?.name,
      turns: (await read('turns')).map(item => item.id).sort(),
      entities: (await read('ents')).map(item => item.id).sort(),
      codex: (await read('codex')).map(item => item.id).sort()
    };
    db.close();
    return result;
  });
  await rollbackPage.evaluate(() => {
    app.__rollbackPlayCalled = false;
    app.play = async () => { app.__rollbackPlayCalled = true; };
    app.save = async () => { throw new Error('Playwright simulated campaign save failure'); };
  });
  await rollbackCard.getByRole('button', { name: 'Start Campaign' }).click();
  try {
    await rollbackPage.waitForFunction(
      () => document.querySelector('#toast')?.textContent.includes('previous campaign was restored'),
      null,
      { timeout: 20000 }
    );
  } catch (error) {
    const diagnostic = await rollbackPage.evaluate(() => ({
      toast: document.querySelector('#toast')?.textContent || '',
      quickStartActive: app._quickStartActive,
      character: app.state.char,
      worldName: app.state.worldConfig?.name,
      playCalled: app.__rollbackPlayCalled,
      buttonText: document.querySelector('.uwe-quick-start-actions .btn:not(.g)')?.textContent || '',
      quickStartVisible: !!document.querySelector('.uwe-quick-start-card')
    }));
    console.log('Campaign rollback diagnostic:', JSON.stringify(diagnostic, null, 2));
    throw error;
  }
  const rollbackAfter = await rollbackPage.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('uwe_v15_db', 2);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const read = store => new Promise((resolve, reject) => {
      const transaction = db.transaction(store, 'readonly');
      const request = transaction.objectStore(store).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const result = {
      name: app.state.char?.name,
      worldName: app.state.worldConfig?.name,
      turns: (await read('turns')).map(item => item.id).sort(),
      entities: (await read('ents')).map(item => item.id).sort(),
      codex: (await read('codex')).map(item => item.id).sort(),
      quickStartActive: app._quickStartActive,
      playCalled: app.__rollbackPlayCalled
    };
    db.close();
    return result;
  });
  assert.equal(rollbackAfter.name, rollbackBefore.name, 'failed campaign save restores the previous in-memory character');
  assert.equal(rollbackAfter.worldName, rollbackBefore.worldName, 'failed campaign save restores the previous world configuration');
  assert.deepEqual(rollbackAfter.turns, rollbackBefore.turns, 'failed campaign save restores previous turn records');
  assert.deepEqual(rollbackAfter.entities, rollbackBefore.entities, 'failed campaign save restores previous entity records');
  assert.deepEqual(rollbackAfter.codex, rollbackBefore.codex, 'failed campaign save restores previous codex records');
  assert.equal(rollbackAfter.quickStartActive, true, 'Quick Start remains open after a failed launch for recovery');
  assert.equal(rollbackAfter.playCalled, false, 'gameplay does not start after a failed campaign save');
  await rollbackPage.close();






  console.log('PASS Playwright standalone browser smoke test');
  console.log('PASS Playwright Creation Studio semantic navigation and modifier preset UI checks');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
