# Banded30 standalone app

This is an installable Progressive Web App (PWA) version of the uploaded Banded30 tracker.

## Run locally
Open `index.html` in a browser for basic use. Browser storage is used for workout progress.

## Install on Android
1. Put the entire folder on an HTTPS website (for example, GitHub Pages or another static host).
2. Open the website in Chrome on Android.
3. Open the Chrome menu (⋮) and choose **Install app** or **Add to Home screen**.
4. Launch Banded30 from the home screen. It opens in standalone app mode and its core files are cached for offline use.

A PWA service worker cannot be installed from a `file://` URL, so hosting over HTTPS is required for the install/offline-cache features. No account or backend is required; workout data remains in that browser's local storage. Use the in-app Backup section to export/restore progress.
