# Phase I4 Increment 25 — Multi-context IndexedDB upgrade and recovery

## Scope
Added a native-browser acceptance test using an isolated IndexedDB database and separate same-origin browsing contexts. It does not modify the production UWE database.

## Coverage
- A second browsing context holds an older database connection while a version upgrade is requested.
- The upgrade emits the blocked event while that connection remains open.
- Closing the older context's connection allows the pending upgrade to complete.
- A later upgrade verifies cooperative `versionchange` handling: both older connections close and the upgrade proceeds.
- Reopening at the newest version verifies schema continuity and preservation of an existing record.

## Automation
The existing Node 22 + HTTP + CDP browser runner is reused. No Playwright, WebDriver, or additional browser framework is introduced. The workflow runs this acceptance after the existing IndexedDB transaction/reconnect test.

## Boundaries
This verifies same-origin multi-context IndexedDB connection coordination in headless Chromium. It does not claim to test simultaneous campaign-level writes, cross-device synchronization, browser-process crashes, or Android/WebView behavior.
