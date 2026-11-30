# OmniBar

![OmniBar — Your favorite web apps, right beside your work](docs/store/marquee-1400x560.png)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/pigeneimhekkndakmhhdmindmcogipjh?style=for-the-badge&logo=googlechrome&logoColor=white&label=Chrome%20Web%20Store)](https://chromewebstore.google.com/detail/omnibar/pigeneimhekkndakmhhdmindmcogipjh) [![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4?style=for-the-badge)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3) [![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue?style=for-the-badge)](LICENSE) [![GitHub stars](https://img.shields.io/github/stars/GoSlowPoke168/OmniBar?style=for-the-badge&logo=github)](https://github.com/GoSlowPoke168/OmniBar/stargazers)

[<img src="docs/store/chrome-web-store-badge.png" alt="Available in the Chrome Web Store" height="58">](https://chromewebstore.google.com/detail/omnibar/pigeneimhekkndakmhhdmindmcogipjh)

A customizable sidebar extension for Chromium-based browsers like Google Chrome, Microsoft Edge, Brave, and Opera / Opera GX that allows you to dock your favorite web applications directly into the browser's side panel. 

Originally created as a replacement for the Microsoft Edge sidebar since Microsoft removed it for no reason...

https://github.com/user-attachments/assets/425baec1-02f0-4161-9ef3-0ae854397c3e

## Features

- **App dock.** Add, edit, remove, and reorder web apps. Icons slide into place as you drag. Open apps in the sidebar, a new tab, or a separate side window.
- **Fast switching.** Resting the pointer on an icon starts loading that app, and apps appear as soon as they're ready. Back and forward buttons move through the pages you visit in the sidebar.
- **Page actions.** **Summarize page** sends a prompt with the current tab’s URL to a compatible chat app. **Ask about page** fills in the page URL so you can add your question before sending. They appear only when the open app has a chat box. OmniBar asks before reading the current tab and shows which page it will use.
- **Default page and loading indicator.** Open a chosen app automatically with the sidebar. The app strip and controls are available while the page loads.
- **Theme and layout.** Follow the browser theme or choose light or dark mode. Switch between mobile and desktop layouts per app.
- **Keyboard shortcut.** Press `Alt+Z` to toggle the sidebar, or change the shortcut in your browser.
- **Sign-in help.** If the embedded app asks you to sign in, OmniBar can open its sign-in page in a separate window.
- **Claude chat history.** Claude hides its chat list inside the sidebar, so the clock button opens it.
- **Local settings.** OmniBar saves your app list and preferences on your device. Export or import your app list from Settings.

## How to Use

- Click an icon to open it in the sidebar
- Right-click an icon to open it elsewhere, sign in, edit, or remove it
- Click the pencil to enter edit mode, then drag to reorder
- Click + to add a new app and the gear for Settings
- Use **Summarize page** or **Ask about page** at the bottom of the sidebar to send the current page to the open app

## Compatibility

| Browser | Support Status |
| :--- | :--- |
| **Google Chrome** | ![Chrome Supported](https://img.shields.io/badge/Supported-success?style=flat-square&logo=googlechrome&logoColor=white) |
| **Microsoft Edge** | ![Edge Supported](https://img.shields.io/badge/Supported-success?style=flat-square) |
| **Brave** | ![Brave Supported](https://img.shields.io/badge/Supported-success?style=flat-square&logo=brave&logoColor=white) |
| **Opera / Opera GX** | ![Opera Supported](https://img.shields.io/badge/Supported-success?style=flat-square&logo=opera&logoColor=white) |
| **Mozilla Firefox** | ![Firefox Supported](https://img.shields.io/badge/Supported-success?style=flat-square&logo=firefox&logoColor=white) |

### Firefox

Firefox has no `sidePanel` API, so its edition lives in `firefox/` and reuses the shared dock. Run `python3 firefox/build.py`, open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, and pick `dist/omnibar-firefox.zip`. Apps open as native sidebar pages in place of the dock; the toolbar button or `Alt+Z` brings the dock back.

## Installation

### Chrome Web Store (recommended)

Install OmniBar from the [Chrome Web Store](https://chromewebstore.google.com/detail/omnibar/pigeneimhekkndakmhhdmindmcogipjh) and it updates automatically. Edge, Brave, and Opera can install from the Chrome Web Store too; if your browser asks, allow extensions from other stores.

### Manual install (Developer Mode)

1. **Download OmniBar.** Get `omnibar.zip` from the [latest GitHub release](https://github.com/GoSlowPoke168/OmniBar/releases/latest) and extract it.
2. Open your browser and navigate to the Extensions page (see the [Browser-Specific Links](#browser-specific-links) below).
3. Enable **Developer mode**.
4. Click the **Load unpacked** button.
5. Select the extracted folder containing this extension's source code.
6. (Optional) Configure the keyboard shortcut by navigating to the Shortcuts page.

### Browser-Specific Links

| Browser | Extensions Page | Shortcuts Page |
| :--- | :--- | :--- |
| **Google Chrome** | `chrome://extensions/` | `chrome://extensions/shortcuts` |
| **Microsoft Edge** | `edge://extensions/` | `edge://extensions/shortcuts` |
| **Brave** | `brave://extensions/` | `brave://extensions/shortcuts` |
| **Opera / Opera GX** | `opera://extensions/` | `opera://extensions/shortcuts` |


## Technical Notes

OmniBar uses the `declarativeNetRequest` API to help external websites load in its sidebar iframe. Its session rule removes frame-blocking response headers from subframe requests without a browser tab ID, including requests from the side panel. Regular tabs keep their response headers. Some websites can still block embedded access.

### Known issue with Claude

Claude’s sign-in flow can fail inside the sidebar. If that happens, right-click Claude’s icon and choose **Sign in…**, or sign in to `claude.ai` in a regular browser tab. Return to OmniBar and click **Refresh** if Claude stays on the sign-in screen.

## Privacy

OmniBar has no servers, accounts, analytics, or ads. See the [Privacy Policy](PRIVACY.md).

## Support the Project
If you find this plugin useful, please leave a star on GitHub or consider supporting its development!

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/T5T725W4FX)

## License

[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue?style=for-the-badge&logo=gnu&logoColor=white)](LICENSE)
