# Focus Companion 1.1.1 · verification

19 December 2026 · Windows · Chrome for Testing 151.0.7922.34, headless, separate persistent test profile. Playwright loaded the unpacked repository with extension support enabled. The browser was muted. The table records assistant-run checks. The browser harness was external to the extension. The steps below let a reviewer repeat the checks manually.

Run `npm test` from the root with Node.js and npm (tested with Node 24.12.0). **PASS** 13 tests, 0 failures. The tests in `tests/` use built-in Node tools, simulated Chrome services, state transitions and real WAV files. They do not launch Chrome.

## Installed extension

Use a disposable Chrome profile, follow the [installation steps](../README.md) and use only sample data.

| Result | Repeat the check | Observed |
| --- | --- | --- |
| PASS | Open a new tab in a clean profile. Submit spaces, then Zoë 李. Change the name to Alex in Settings. | Empty storage initially. Blank rejected, Unicode greeting, dashboard and local date displayed. Simulated midnight advanced the date by one day. |
| PASS | Disconnect, enter two lines with Unicode and HTML tags, reopen the page and open another new tab. Edit in one view. | Literal text, greeting, tasks and paused time survived offline reload. Another tab received the edit. |
| PASS | Open the popup page, switch tools and close immediately after a note edit. Reopen. | The last edit persisted. The selected tool was remembered. |
| PASS | Add spaces and two matching task titles. Cancel then save an edit. Complete one, try each filter, reopen it, clear completed and delete, testing cancellation too. | Empty title rejected. Duplicate tasks stayed independent. Filters and counts followed state. Cancel kept the item. |
| PASS | Enter blank, 0, 1.5, 121, 120 and 1 minutes. Type 7 and start without Set. | Invalid lengths rejected. Endpoints accepted. Direct start showed 07:00. |
| PASS | Pause a minute session, restart Chrome, resume, restart while running and reset. | Paused 00:59 persisted with matching stored records. Running timer returned at 00:56. Reset restored 01:00. |
| PASS | Enable alerts. Start one minute, exit Chrome for over a minute and reopen. Check completion and start again. | 00:00, one Chrome notification record and no pending alarm. Disabled alerts produced zero records in a simulated expiry. |
| PASS | Select each recording, adjust volume to 22%, close the popup page, pause from another tab and restart. | All five reported playback across views with one offscreen document. Waves and 22% persisted. No autoplay on restart. |
| PASS | Paste 10,001 then 10,000 characters in notes and 201 then 200 in a task. Fill 200 tasks and try one more. | Oversized pastes displayed warnings. Exact limits saved. Seeded full list reloaded and rejected task 201. |
| PASS | Test widths 1920, 1366, 800, 400 and 320 px and a 380 × 600 popup viewport. | No horizontal overflow measured at the dashboard widths. Narrow views require vertical scrolling. Popup tools switched successfully. |

## Controlled failure checks

- **PASS** Two views started with the same note. After one saved, the other's stale Retry left the saved revision at 5. Copy the local draft before loading the saved version. A separate simulated write failure allowed Retry to save when writes resumed.
- **PASS** Injected an invalid task into test storage. The UI warned about skipped entries. A worker test verifies that saving a name leaves the original task array intact. Damaged audio preferences fell back to rain at 35% and selecting birds worked.
- **Not applicable** External API errors, weather responses and rate limits. The extension has no remote data service. Offline use and local storage failures are the relevant cases.

## Remaining manual checks · NOT VERIFIED

1. Pin the extension. Open the actual toolbar flyout, start audio and close it. Listen for gaps or overlapping loops through two track changes and pause from a new tab.
2. Allow OS notifications, start one minute, close the dashboard and put the computer to sleep. Wake after the deadline and check for at most one visible alert. Repeat with OS notifications blocked and confirm completion in the dashboard.
3. At 200% zoom, navigate all tools with Tab, Shift+Tab, Enter and Escape. Use a screen reader to check control labels, task actions, save errors and dialog focus return.
4. Repeat installation and playback in Chrome 116 if minimum-version certification is needed. The tested version was 151.
