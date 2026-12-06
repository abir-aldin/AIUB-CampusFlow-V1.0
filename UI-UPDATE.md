# CampusFlow V1.0 — UI refresh

Only `style.css` changed from V1.0. HTML, JS, sample data, and assets are byte-for-byte retained. Blue/teal visual identity, responsive dashboard, CSS-based vector navigation icons, light/dark themes, refined forms, routine tables, and reduced-motion preferences. No external fonts, icons, or frameworks added.

Replace `style.css` in your existing project, or extract the full ZIP and run with Live Server. The project is still V1.0, not PWA/APK.

Tested with Chromium using inline local HTML/CSS/JS because network navigation is blocked in the test environment. Demo: generated 10 routines, saved and finalized one, opened all five tabs, toggled dark mode. No document-level horizontal overflow at 375, 390, 414 px for checked screens, and 1280 px for home; no JS page errors. Storage was mocked; CDN-dependent XLSX and PNG export were not retested. Real devices, official Excel data, and persistence still need live testing.

## Hover & animation enhancement

Added a CSS-only motion layer: lift/shadow hover states for cards, metrics, course tiles, room cards and routine entries; animated button shine and press feedback; bottom-navigation icon pop; subtle hero and brand motion; page/card/modal/toast entrance transitions; form focus feedback; drag-and-drop pulse; and reduced-motion accessibility support. The HTML, JavaScript, scheduling algorithm and application data behavior remain unchanged. See `HOVER-ANIMATION-UPDATE.md`.
