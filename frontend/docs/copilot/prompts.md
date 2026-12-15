# Copilot evidence — pending
Open VS Code Copilot Chat. Use these prompts in order, review its actual output and save real screenshots here. Do not label existing ChatGPT-generated work Copilot-assisted unless Copilot actually assists.
1. Inspect React Vite project; review pwa.config.js manifest, autoUpdate and three icons. Do not edit shared files; give Robin instructions.
2. Review Workbox GET-only NetworkFirst rules for stations, bikes, users/me and rentals/history; StaleWhileRevalidate OSM tiles; never cache POST/PATCH/DELETE. Verify token isolation and deployed API origin.
3. Review offline.html and navigation fallback, keeping cached SPA routes usable. Explain how to test both.
4. Review OfflineBanner event cleanup and placement above routes.
5. Review InstallButton beforeinstallprompt, appinstalled and iOS instructions.
6. Explain config line by line in simple English.
7. If a test fails, paste the actual console error and ask for diagnosis.
Save actual screenshots as 01-manifest.png etc. Run tests and record results. Commit actual Copilot-assisted revisions with that label.
