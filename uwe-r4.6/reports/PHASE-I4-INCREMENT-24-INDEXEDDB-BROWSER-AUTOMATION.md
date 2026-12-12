# UWE v2.0 Beta 2 — Phase I4 Increment 24: IndexedDB Browser Automation

**Branch:** `src-r4.6`  
**Scope:** Execute the isolated native IndexedDB acceptance page in CI instead of leaving it as a manual-only browser test.

## Implemented

- Added a Node 22 HTTP + Chrome DevTools Protocol runner for the existing isolated IndexedDB acceptance page.
- The runner clicks the page's test control, waits for a pass/fail result, captures the browser log, and fails CI on test failure or uncaught browser exceptions.
- Wired the test into GitHub Actions after the lightweight headless Chromium installation and standalone application smoke test.
- Uses only the dedicated test database `uwe_v15_db_i4_acceptance_test`; the page's fixtures do not target the user's production UWE database.
- No Playwright, WebDriver, or browser automation framework added.

## Coverage

The acceptance page verifies native IndexedDB transaction abort behavior, preservation of original records after a failed multi-store replacement, successful atomic replacement, preservation of unrelated settings, and persistence after closing and reopening the database connection.

## Limitations

This is isolated browser storage acceptance, not a full browser-process crash/power-loss simulation, multi-tab contention test, or Android/WebView run. Those remain separate acceptance items.

**Phase I4 remains open.**
