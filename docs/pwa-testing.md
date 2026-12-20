# Milestone 4 — PWA & Negative Testing Verification

Use this checklist after running `npm run build` and `npm run preview` inside `frontend/`.

## 1. Build & Service Worker Verification
- [ ] `npm run build` completes without errors.
- [ ] `npm run preview` serves the production build locally.
- [ ] Chrome DevTools → **Application → Manifest** shows app name (`Smart Bike Rental`), theme color (`#B8812A`), and icons (`192x192`, `512x512`, `maskable-512`).
- [ ] Chrome DevTools → **Application → Service Workers** shows an active service worker.

## 2. Offline Mode Verification
- [ ] Log in online and visit `/stations` and `/bikes` so initial `GET` responses are cached.
- [ ] In DevTools → **Network** (or **Application**), tick **Offline** and reload the page.
- [ ] App shell loads cleanly and `OfflineBanner` displays the offline notice.
- [ ] Previously loaded stations/bikes remain visible from cache.
- [ ] Confirm in **Cache Storage** that no `POST`, `PATCH`, or `DELETE` requests are cached.

## 3. Negative Tests
- [ ] **Offline Unlock:** Attempting to unlock a bike while offline displays a clear error message and does not crash.
- [ ] **Expired / Invalid Token:** An expired or tampered JWT clears `localStorage` and redirects to `/login`.
- [ ] **Role Guard:** A logged-in `rider` navigating directly to `/admin/stats` is redirected to `/stations`.

## 4. Installability
- [ ] App passes browser installability criteria (HTTPS or `localhost`, valid manifest, active service worker).
- [ ] Install prompt works on desktop/Android (`InstallButton`) or via iOS Safari (**Share → Add to Home Screen**).
