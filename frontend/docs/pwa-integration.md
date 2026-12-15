# Robin integration (review before merging)
Based on feature/robin-auth-admin: Vite 5, React 18, vite-plugin-pwa ^0.21.1 already installed. No dependency change needed. Do not replace teammates' routes.

In vite.config.js add imports `import { VitePWA } from 'vite-plugin-pwa';`, `import { loadEnv } from 'vite';` and `import { pwaOptions } from './pwa.config.js';`. Change the existing defineConfig call to:
```js
export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return { plugins: [react(), VitePWA(pwaOptions(env.VITE_API_URL || 'http://localhost:3000/api'))] };
});
```
Preserve any newer settings. Set absolute VITE_API_URL including /api at build time. Production URL not verified. Deploy at origin root with HTTPS, SPA rewrite excluding actual assets, and backend CORS allowing frontend origin. No backend changes by Taline.

In App.jsx import `OfflineBanner` from `./components/OfflineBanner` and `InstallButton` from `./components/InstallButton`. Insert `<OfflineBanner />` and `<InstallButton />` after `<Navbar />` and before `<main>`.

Normal offline navigation uses the precached SPA shell. Offline HTML is a fallback for navigation not handled by the shell. Verify both paths; a first-ever offline visit cannot work. If the shell itself is missing, Workbox's navigation fallback may fail rather than show offline.html; verify and adjust before submission.

Private data is partitioned by token digest. Robin should clear smartbike-private and smartbike-stations-bikes caches on logout/account change and ensure expired tokens cannot access protected pages. Confirm stations/bikes responses are not user-specific; otherwise partition them too. No mutation routes or background sync are registered. Teammates must handle failed mutations in UI.

Testing: npm install, npm run build, npm run preview. In Chrome Application check manifest, icons, activated worker. Login, open stations/bikes/history/profile online, then switch Offline and reload. Verify saved data, banner, and failed unlock/end/report/admin actions without cache entries. Inspect Cache Storage. Test logout/account switch and expired token, rider admin redirect, install on Android and iOS Safari. Lighthouse: use available performance/accessibility audits; older versions have a PWA audit, current versions may not. Use Application panel and actual installation as proof. Repeat on HTTPS deployment. All runtime tests pending; no actual screenshots yet.
