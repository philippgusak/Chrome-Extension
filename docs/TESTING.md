# Acceptance checklist

Record Chrome and Windows versions during installed-extension testing. Core tests do not verify desktop alerts or restart recovery.

| Check | Status |
| --- | --- |
| Timer transitions and duplicate start protection | Automated test |
| Notes revision conflicts and character limits | Automated test |
| Task validation, capacity and duplicate titles | Automated test |
| Load unpacked; new tab and popup | Manual check required |
| Timer across popup close, Chrome restart and sleep/wake | Manual check required |
| Desktop notification once; disabled/blocked notifications | Manual check required |
| Notes saved on immediate popup close | Manual check required |
| Multiple views and simultaneous editing | Manual check required |
| Failed storage reads/writes preserve content | Manual check required |
| Timer, notes, task completion and reload persistence in web preview | Passed in headless Chrome |
| Dashboard at 1366×768, 800-pixel layout and popup preview | Passed and visually inspected |
| Keyboard, screen reader and 200 percent zoom | Manual check required |
| Offline operation, permissions and performance | Manual check required |
| Philipp approves appearance | Awaiting review |

Ten automated tests passed, including mocked Chrome service-worker tests for queued writes, completion deduplication, disabled notifications, storage failures and a single shared sound player. These simulations do not replace installed Chrome testing. Preview checks use isolated preview storage, not user data.

## Nature sounds

- Passed in headless Chrome: all five bundled WAV recordings decode and play, switching tracks, play/pause, volume, saved track and volume after reload, no autoplay on reload, and a readable failure message when a recording cannot load.
- Dashboard and 380-pixel popup sound controls were visually inspected; no horizontal overflow was detected.
- Mocked Chrome checks verify one offscreen player for concurrent requests, saved preferences, invalid-input rejection and paused state after the player is gone.
- Installed Chrome checks still required: start sound in the popup and close it; confirm uninterrupted sound, control it from a new tab, verify no doubled audio with multiple dashboards, then pause. Restart Chrome and confirm sound stays paused until Play is pressed. Repeat with the internet disconnected.
- Audio sources, licenses and excerpt processing are documented in `audio/CREDITS.html`.
