# Focus Companion

My version of Momentum Dash for Applied AI. Opening a new Chrome tab gives me a place to choose one task, start a focus session and leave a note for later. The same tools are available from the toolbar. The gradient background and five nature recordings work offline.

![Installed dashboard with a personal greeting, focus timer, notes, tasks and sound controls using sample data](docs/dashboard.png)

## Install and run

1. Use desktop Google Chrome 116 or later. [Download the ZIP](https://github.com/philippgusak/Chrome-Extension/archive/refs/heads/main.zip) and extract it, or run `git clone https://github.com/philippgusak/Chrome-Extension.git`.
2. Keep the extracted folder in a stable location. In Chrome, open `chrome://extensions`, enable **Developer mode**, click **Load unpacked** and select the folder directly containing `manifest.json`. With a ZIP this is usually the inner `Chrome-Extension-main` folder.
3. Open a blank tab with Ctrl+T (Cmd+T on Mac). Keep the new tab change if Chrome asks. Enter a name such as Alex and continue. The greeting, local date and three tools should appear.
4. Optionally pin **Focus Companion** from Chrome's Extensions menu. Add a task in the popup and check it in another new tab.

**Dependencies and configuration.** Plain HTML, CSS and JavaScript with Manifest V3. No build, package installation, server or account is required. API keys and configuration examples are **Not applicable** because the extension uses only local resources and browser APIs. Opening `index.html` directly does not install it.

If the dashboard disappears, check that the extension is enabled, the original directory still exists and another extension hasn't taken over new tabs. Restore the original path if possible. Click **Reload** on the extension card after source changes and reopen the tab. Loading a different path may create a separate extension ID and storage area. Copy important notes first.

## Try it

- **Focus timer** starts at 25 minutes. Enter 1–120 whole minutes, press Set or start directly, then pause, resume or reset. Closing the page does not cancel a running session.
- **Quick notes** saves plain text automatically. Wait for “Saved on this device”. The limit is 10,000 characters. For a temporary failure, retry. If another tab saved a different version, copy your draft before choosing **Load saved notes** and merge manually.
- **To do list** accepts up to 200 tasks of 200 characters each. Add, edit, complete, reopen, filter, delete or clear completed tasks. Identical titles are independent.
- **Settings & help** lets you change your name (1–50 characters), toggle completion notifications and find audio credits.
- **Nature sounds** offers rain, birds, stream, wind and waves. Press Play, change the volume or pause from any view. One player continues when you close the popup. After restarting Chrome, press Play again.

## Data collection and persistence

The extension reads form inputs and the device date and time. It does not collect browsing history, send analytics or request website access. Weather and external data APIs are **Not applicable** to this offline design. Opening a credit link visits the external source.

| Stored in `chrome.storage.local` | Why |
| --- | --- |
| `preferences` | Remember the name, notification choice and selected popup section. |
| `timer` | Restore duration, status, remaining time, session ID and deadline across restarts. |
| `notes` | Save the text and a revision number to detect conflicting edits. |
| `tasks` | Keep each task's ID, title and completion state across views. |
| `soundSettings` | Restore the track and volume without restarting playback. |

The `storage` permission supports these records. `alarms` wakes the worker for a deadline, `notifications` provides the optional alert and `offscreen` hosts the shared audio player. The manifest overrides the new tab page. Data stays in this Chrome profile with no cloud backup. Uninstalling removes local extension data. Avoid storing secrets.

## What I learned

I started by asking which simple features I could build. I picked a timer, notes and tasks and asked for a requirements document before starting the code. Then I realised that opening a toolbar popup was an extra step every time I wanted to see my list. I wanted the dashboard to be there when I opened a tab. That decision also made a small design choice important to me. I wanted to see my name when I came back, without having to type it every time.

When I couldn't find the extension in Chrome again, I had to ask whether I should select the whole folder. I learned what “unpacked” means in practice. Chrome needs the directory containing the manifest to stay available. That's why I now explain which folder to choose after extracting the ZIP.

The most useful test for me was opening the same note twice. I thought that seeing my text after a refresh was enough to show that saving worked. The two-tab test showed that Retry could overwrite a newer note. The fix keeps the revision that my draft started from. If someone has saved a different version since then, I can copy my draft and decide what to keep. Next time I would include that situation in my requirements from the start.

## Limitations and assistance

- No automatic merging, cross-device sync or backup. If damaged tasks are detected, editing the list keeps only valid entries. Length limits use JavaScript string length, so some emoji count twice.
- Chrome or the operating system can delay or block alerts during sleep or shutdown. The worker checks overdue sessions when it runs again. The time display is a countdown. A separate wall clock is outside this version's scope.
- I chose the features and requested the changes to the new tab, welcome flow and nature sounds. I used ChatGPT and Codex extensively for planning, generating and revising code, preparing audio, debugging, automated browser tests, the screenshot, audit and drafting the documentation including this reflection. The browser results below are assistant-run checks.
- The extension uses native browser APIs. No third-party runtime library or tutorial code is identified in the project. [Audio credits](audio/CREDITS.html) lists the five Wikimedia Commons sources, authors, public-domain or CC0 terms and loop edits. The background uses local CSS.

## Project files and verification

[Original requirements](docs/Focus-Companion-Requirements.docx) record the initial scope before onboarding and audio were added. `app.js` connects the dashboard and popup to `core.js` and the worker in `background.js`. `sound-service.js` coordinates the offscreen player.

Optional tests require Node.js 18+ with npm. From the repository root run `npm test` without installing packages. See [test results and repeatable browser checks](docs/TESTING.md) and [publication audit](AUDIT.md).
