# AIUB CampusFlow PWA — Install & Offline Guide

## PWA files
- `manifest.webmanifest`: app name, standalone display, start URL, scope, theme, and icons.
- `service-worker.js`: app-shell cache, network-first HTML navigation with cached offline fallback, and cache-first static resources.
- `pwa.js`: service-worker registration, browser install prompt handling, and Android/iOS/desktop installation instructions.
- `icons/`: 192px, 512px, maskable, and Apple touch icons.
- The app header includes an Install button that opens the relevant installation instructions.

## Publish on GitHub Pages
1. Copy the complete contents of the project folder into the root of your cloned repository.
2. Keep the repository's `.git` and GitHub configuration files.
3. Commit and push the changes.
4. Open the published HTTPS GitHub Pages URL (not `file://`).
5. Visit once while online and wait for the service worker to install and cache the app shell.

## Install
- **Android:** open the HTTPS URL in Chrome. Tap the in-page **Install** button if Chrome provides the install prompt; otherwise use Chrome menu → **Install app** / **Add to Home screen**.
- **iPhone/iPad:** open the HTTPS URL in Safari → Share → **Add to Home Screen** → Add. Keep **Open as Web App** enabled if that option appears.
- **Desktop:** use the browser's Install control or the in-page Install button where supported.

## Offline behavior and limitations
- The main app shell and local static assets are cached.
- Same-origin JavaScript, CSS, icons, and manifest are cached using cache-first behavior.
- The app's SheetJS and html2canvas CDN libraries are cached after they load successfully online. Excel import and PNG export may not work offline until those libraries have been cached.
- The HTML page is network-first and falls back to the cached `index.html` if the network is unavailable.
- First installation and the first online visit require internet access.
- User data remains in browser LocalStorage on that browser/device. It is not synchronized between devices. Clearing site/browser data can remove saved routines and commute settings.
- Offline support does not mean every feature or every external library is guaranteed to work offline.

## Updating the app
The current service-worker cache version is **`v1.1.0`**. When changing core cached files in a later release, increment `CACHE_VERSION` in `service-worker.js` so installed clients receive a new cache. The browser manages service-worker update checks; the app does not force a manual update check on every launch.
