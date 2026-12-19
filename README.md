# Focus Companion

A calm new-tab dashboard with a focus timer, quick notes and a to do list. Includes a compact toolbar popup. Works offline without accounts or tracking.

## Install in Chrome

1. Open `chrome://extensions` in Chrome.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this project folder (the folder containing `manifest.json`).
4. Open a new blank tab and accept Chrome's new tab change if prompted.
5. Pin **Focus Companion** from the extensions menu for quick toolbar access.

After source changes, click Reload on the extension card and reopen its pages. If another extension controls new tabs, disable its new-tab override first.

## Use

- On first use, enter your name in the welcome screen. A gentle transition reveals the three tools. Your name is stored locally and used for future greetings; change it in Settings & help. Reduced-motion preferences are respected.
- Set a duration from 1 to 120 minutes, then start, pause, resume or reset your timer.
- Notes save automatically; check the save status. The limit is 10,000 characters.
- Add, edit, complete and delete tasks. Filter active or completed tasks. Supports 200 tasks, with titles up to 200 characters.
- Use Settings & help to control desktop completion notifications.
- **Nature sounds:** choose Soft rain, Morning birds, Flowing stream, Whistling wind or Gentle waves, then press Play. Adjust the volume or pause at any time. One shared background player continues across tabs and after closing the popup; it stops when Chrome closes. Sound does not start automatically after a browser restart. Track and volume preferences are remembered.

Data stays in this Chrome profile and is removed when the extension is uninstalled. There is no cloud backup. If notes are edited concurrently, copy your draft before loading the saved version shown by the conflict prompt.

Closing the dashboard or popup does not stop the timer. Chrome or Windows can delay notifications during sleep or when Chrome is closed. The saved finish time is reconciled when the extension next runs. System settings may block alerts; completion is still visible in the extension.

## Development

Plain HTML, CSS and JavaScript; no build or dependency installation needed. Use Node.js 18+ and run `npm test` for automated checks. Manual browser checks are listed in `docs/TESTING.md`. The product specification is `docs/Focus-Companion-Requirements.docx`.

The original background uses local CSS gradients and requires no external assets. For visual development, a static web server can preview the interface with separate preview storage. Chrome extension testing must use Load unpacked.

Nature recordings are bundled in `audio/`; sources, public-domain/CC0 licenses and editing details are listed in `audio/CREDITS.html` and linked from Settings & help. The `offscreen` permission provides a single background audio player. Chrome 116 or newer is required. In the ordinary web preview, sound belongs to the preview page and ends when that page closes.
