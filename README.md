# smart-bike-rental - SoftwareEngineeringTeam
Smart Bike Rental App — GIU Software Engineering

## Team
| Name | ID | Role in Team |
|---|---|---|
| Jumana Amr | 19004037 | Team Leader |
| Ahmed Jabri | 19002520 | Member |
| Youssef Sameh | 19002611 | Member |
| Reuben Albar | 19001189 | Member |
| Taleen Mohammed | 19001736 | Member |
| Ismail Mohammed | 19008182 | Member |
| Karim Ramy | 22009454 | Member |
| Selim Elshenawy | 19003225 | Member |
| Youssef Mohsen | 19005082 | Member |
| Daniel Karim | 19001710 | Member |

---

## Milestone 3 — Backend REST API

### Tech Stack
* **Runtime & Framework:** Node.js, Express
* **Database:** PostgreSQL (`pg`)
* **Authentication:** JWT (`Authorization: Bearer <token>`) for riders/admins, and `x-device-key` header for bike IoT lock/GPS endpoints
* **Testing:** Postman Collection Runner

### Setup & Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` in the project root and fill in your local values:
   ```env
   PORT=3000
   DATABASE_URL=postgres://postgres:<password>@localhost:5432/smart_bike_rental
   JWT_SECRET=<long-random-string>
   DEVICE_KEY=<shared-secret-for-bike-devices>
   ```

3. **Set up the database:**
   * Create a PostgreSQL database named `smart_bike_rental`.
   * Run the SQL scripts in `schema/` (see `schema/README.md` for execution order) in pgAdmin to create the tables and seed initial data.

4. **Start the server:**
   ```bash
   node src/server.js
   ```
   The API runs at `http://localhost:3000`.

### API Endpoints

#### Auth (`/api/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new rider account |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT token |

#### Users (`/api/users`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users/me` | JWT | Get logged-in user profile |

#### Stations (`/api/stations`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/stations` | JWT | List all stations |
| `POST` | `/api/stations` | Admin JWT | Create a new station |

#### Bikes (`/api/bikes`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/bikes` | Public | List all bikes |
| `GET` | `/api/bikes/:id` | Public | Get a single bike by ID |
| `POST` | `/api/bikes` | Admin JWT | Add a new bike |
| `PATCH` | `/api/bikes/:id/status` | Admin JWT | Update bike status (`available` / `maintenance`) |
| `POST` | `/api/bikes/:id/qr` | Admin JWT | Generate QR payload for a bike |
| `POST` | `/api/bikes/:id/unlock` | Rider JWT | Validate QR, unlock bike, and start rental |
| `GET` | `/api/bikes/:id/lock-status` | `x-device-key` | Bike device polls current lock state and command |
| `POST` | `/api/bikes/:id/location` | `x-device-key` | Bike device reports GPS coordinates (`lat`, `lng`) |
| `GET` | `/api/bikes/:id/location` | JWT | Retrieve latest GPS location of a bike |

#### Rentals (`/api/rentals`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/rentals` | JWT | List logged-in rider's rentals |
| `GET` | `/api/rentals/history` | JWT | Get logged-in rider's rental history |
| `GET` | `/api/rentals/:id` | JWT | Get single rental details |
| `POST` | `/api/rentals/:id/end` | JWT | End active rental, calculate cost, and lock bike |

#### Damage Reports (`/api/reports`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/reports` | JWT | Submit a bike damage report |
| `GET` | `/api/reports` | Admin JWT | View all damage reports |

### Testing with Postman
1. Import `postman/Smart Bike Rental API.postman_collection.json` into Postman.
2. Start the server locally (`node src/server.js`).
3. Ensure the collection variables (`baseUrl`, `deviceKey`) match your `.env`.
4. Run the full collection in Postman's **Collection Runner** (covers positive flows and `400`, `401`, `403`, `409` negative tests).

### AI Assistance Documentation
* GitHub Copilot Chat usage proof is saved in `docs/copilot/auth-middleware-copilot.png`.

---

## ERD
Editable Diagram: [erd.drawio](https://drive.google.com/file/d/1Lv4quk_vyXq33r7es0Knp_Xy6yGxIoz5/view?usp=sharing)
[ERD](https://drive.google.com/file/d/1Kz3gkFgu-jYXVpVNfctxz1kfPN9dM-yP/view?usp=drivesdk)

## Traceability: Entities to User Stories
| Entity | Justified by user stories |
| --- | --- |
| users | US-02, US-09, AI-US-001, AI-US-006 |
| companies | US-11, US-12, AI-US-006 |
| bikes | US-02, US-04, US-11, AI-US-002, AI-US-011, AI-US-014 |
| rentals | US-02, US-07, AI-US-003, AI-US-008 |
| stations | US-01, US-04, AI-US-014 |
| service_areas | US-06, US-15, Accepted Requirement 09 |
| routes | US-05, US-06, US-13 |
| pricing_rules | US-03, AI-US-015 |
| maintenance tasks | US-11, AI-US-011 |
| payment_methods | US-09, AI-US-006, Accepted Requirement 13 |
| payments | AI-US-006, AI-US-007, AI-US-008, AI-US-013 |
| penalties | US-15, AI-US-013 |
| disputes | AI-US-013 |
| support_requests | AI-US-005, AI-US-012 |
| notifications | US-15, AI-US-001, AI-US-007 |
| safety_ack | US-10 |
| damage reports | US-14, AI-US-011 |
| feedback | AI-US-010 |
| kpi_reports | US-12 |
| service_policies | Accepted Requirement 03 |
| bike_access_attempts | US-02, AI-US-003, Accepted Requirements 05, 14 |
| parking_zones | Accepted Requirements 08, 09 |
---

## Milestone 4 — React Frontend & Progressive Web App (PWA)

### Tech Stack
* **Frontend:** React 18, Vite 5, React Router, Axios, Leaflet (`react-leaflet`), QR Scanner (`html5-qrcode`)
* **PWA:** `vite-plugin-pwa` (Workbox service worker, Web App Manifest, offline fallback page)

### Setup & Running Locally

1. **Navigate to the frontend folder and install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure environment variables:**
   Copy `frontend/.env.example` to `frontend/.env` and set the backend API URL:
   ```env
   VITE_API_URL=http://localhost:3000/api
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   The app runs at `http://localhost:5173`.

4. **Build and preview the PWA locally:**
   ```bash
   npm run build
   npm run preview
   ```

### Deployment (HTTPS)
* **Deployed URL:** `<add-deployed-https-url-here>`
* **SPA Rewrite Rules:** Included for both Vercel (`frontend/vercel.json`) and Netlify (`frontend/public/_redirects`) so all client-side routes resolve to `index.html`.
* **CORS:** Ensure the deployed frontend origin is allowed in the backend CORS configuration.

### Pages, Routes & User-Story Traceability
| Page | Route | API Endpoints | Access | User Stories |
| :--- | :--- | :--- | :--- | :--- |
| Register | `/register` | `POST /api/auth/register` | Public | `AI-US-001` |
| Login | `/login` | `POST /api/auth/login` | Public | `US-02`, `AI-US-001` |
| Stations | `/stations` | `GET /api/stations` | Rider | `US-01`, `US-04` |
| Bikes | `/bikes` | `GET /api/bikes` | Rider | `US-02`, `US-04`, `AI-US-002` |
| Unlock (QR) | `/unlock/:bikeId` | `POST /api/bikes/:id/unlock` | Rider | `US-02`, `AI-US-003` |
| Active Ride & Summary | `/ride` | `GET /api/bikes/:id/location`, `POST /api/rentals/:id/end` | Rider | `US-05`, `US-07`, `AI-US-008` |
| Ride History | `/history` | `GET /api/rentals/history` | Rider | `US-07` |
| Profile & Stats | `/profile` | `GET/PATCH /api/users/me`, `GET /api/users/me/stats` | Rider | `US-09`, `AI-US-006` |
| Report Damage | `/report` | `POST /api/reports` | Rider | `US-14`, `AI-US-011` |
| Admin: Stations | `/admin/stations` | `GET/POST /api/stations` | Admin | `US-01`, `AI-US-014` |
| Admin: Bikes | `/admin/bikes` | `POST /api/bikes`, `PATCH /api/bikes/:id/status` | Admin | `US-11`, `AI-US-011` |
| Admin: Reports | `/admin/reports` | `GET /api/reports` | Admin | `US-14`, `AI-US-011` |
| Admin: Statistics | `/admin/stats` | `GET /api/admin/stats` | Admin | `US-12` |
| Offline Fallback | `/offline.html` | None (static) | Public | PWA Offline Support |

### PWA Caching Strategy
* **Precache:** App shell (`HTML`, `JS`, `CSS`, icons, `offline.html`).
* **NetworkFirst:** Read-only `GET` API data (`/api/stations`, `/api/bikes`) for offline viewing.
* **StaleWhileRevalidate:** OpenStreetMap map tiles.
* **NetworkOnly:** All write operations (`POST`, `PATCH`, `DELETE` — unlock, end ride, reports, admin actions) are never cached.
