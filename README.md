# 🎉 EventHive – Event & Ticket Booking Platform API

A modular, strict TypeScript + Express 5 + PostgreSQL (`pg`) backend platform for managing community events, ticket reservations with seat-count inventory, and role-based event organization.

---

## 🔗 Important Links

- **Live Deployment URL:** `<ADD_YOUR_LIVE_DEPLOYMENT_URL_HERE>`
- **GitHub Repository:** `<ADD_YOUR_GITHUB_REPO_URL_HERE>`
- **Technical Interview Video:** `<ADD_YOUR_GOOGLE_DRIVE_OR_YOUTUBE_UNLISTED_LINK_HERE>`

---

## 🛠️ Tech Stack

- **Runtime:** Node.js (24.x LTS)
- **Language:** TypeScript (`strict: true`)
- **Framework:** Express 5.x
- **Database:** PostgreSQL with native `pg` (`Pool`) and parameterized raw SQL queries
- **Authentication & Security:** `bcrypt` + `jsonwebtoken` (JWT)

---

## ⚙️ Local Setup Instructions

1. **Clone the repository & install dependencies:**
   ```bash
   git clone <YOUR_GITHUB_REPO_URL>
   cd <PROJECT_FOLDER>
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```
   Required variables:
   - `PORT` (e.g. `8000`)
   - `DATABASE_URL` (PostgreSQL connection string)
   - `JWT_SECRET` (strong secret key)
   - `JWT_EXPIRES_IN` (e.g. `7d`)

3. **Run in development mode:**
   ```bash
   npm run dev
   ```

4. **Build & run in production mode:**
   ```bash
   npm run build
   npm start
   ```

---

## 🌐 API Endpoints

Base URL: `/api/v1`

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/signup` | Public | Register a new user (`attendee` default or `organizer`) |
| `POST` | `/api/v1/auth/login` | Public | Log in and receive JWT token |

### Events
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/events` | Organizer | Create a new event |
| `GET` | `/api/v1/events` | Public | Get all events (supports optional `?search=keyword`) |
| `GET` | `/api/v1/events/:id` | Public | Get single event with organizer details |
| `PATCH` | `/api/v1/events/:id` | Organizer (Owner) | Update event details & recalculate seats |
| `DELETE` | `/api/v1/events/:id` | Organizer (Owner) | Delete event (blocked if confirmed bookings exist) |

### Bookings
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/bookings` | Authenticated | Book tickets for an event |
| `GET` | `/api/v1/bookings` | Authenticated | Get logged-in user's booking history |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Authenticated (Owner) | Cancel a booking and restore seats |
# scalable_backend
