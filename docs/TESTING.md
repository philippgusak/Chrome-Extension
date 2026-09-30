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

Six automated tests passed, including a mocked Chrome service-worker test for queued writes, completion deduplication, disabled notifications and storage failures. These simulations do not replace installed Chrome testing. Preview checks use isolated preview storage, not user data.
