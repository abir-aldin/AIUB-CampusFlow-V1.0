# AIUB CampusFlow PWA

## What was added
- `manifest.webmanifest`: app name, standalone display, start URL and icons.
- `service-worker.js`: offline app-shell cache, navigation fallback and runtime caching for the app's CDN libraries.
- `pwa.js`: service-worker registration and install handling.
- `icons/`: 192px, 512px, maskable and Apple touch icons.
- Header Install button with Android, iOS and desktop browser instructions.

## Publish on GitHub Pages
1. Copy the complete contents of this project folder into the root of your cloned repository.
2. Keep the repository's `.git` and GitHub configuration files.
3. Commit and push the changes.
4. Open the published site using its HTTPS GitHub Pages URL (not `file://`).
5. Wait for the page to load once while online so the service worker can install and cache the app shell.

## Install
- Android: open the HTTPS URL in Chrome and tap the Install button, or Chrome menu > Install app / Add to Home screen.
- iPhone/iPad: open the HTTPS URL in Safari > Share > Add to Home Screen > Add.
- Desktop: use the browser's Install control or the in-page Install button.

## Offline notes
- The main app shell and local assets are cached.
- CDN libraries (XLSX and html2canvas) are cached after they are first requested while online.
- Excel upload, PNG export, and other features that depend on these libraries may require the CDN library to have been loaded at least once online.
- User data remains in the browser's LocalStorage and is not synchronized between devices.
- The app can show previously cached app files offline; first install and first visit require internet.

## Updating the app
The service worker uses cache version `v1.0.0`. When changing core files in a later release, increment `CACHE_VERSION` in `service-worker.js` so installed clients refresh the cached app shell.
