# SkillSwap

**SkillSwap** is a full-stack **MERN** peer-to-peer skill exchange platform where users teach skills they already know and learn new skills from others without paying money.

> **Example:** Alice knows **Java** and wants to learn **UI/UX Design**. Ben knows **UI/UX Design** and wants to learn **Java**. SkillSwap's Smart Matching engine pairs them automatically so they can exchange requests, chat in real time, schedule sessions, and leave reviews.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Database | MongoDB + Mongoose |
| Backend | Node.js + Express.js |
| Frontend | React 18 (Vite) + React Router + Tailwind CSS |
| Authentication | JWT (Bearer + HTTP-only cookie) + bcryptjs |
| Real-Time Chat | Socket.IO (authenticated handshake, typing, read receipts, presence) |
| Media Storage | Cloudinary (with automatic local `/server/uploads` fallback in dev) |
| Charts & Icons | Recharts + Lucide React |

## Modules Implemented

1. **Authentication** — Register, Login, Logout, protected routes, admin role guard
2. **User Profile** — Name, headline, bio, location, availability, interests, social links, avatar upload
3. **Skills Management** — Add & remove skills to **Teach** and **Learn** with category, level, and notes
4. **Skill Discovery** — Live search & filters (type, category, proficiency, rating, sort, pagination)
5. **Smart Matching** — Weighted compatibility engine prioritizing mutual swaps, one-way matches, interests, and ratings
6. **Exchange Requests** — Send, accept, decline, cancel, and mark swaps completed
7. **Real-Time Chat** — Socket.IO messaging, online status indicators, typing indicator, read receipts, unread badges
8. **Session Management** — Schedule, confirm, decline, cancel, and complete online/in-person learning sessions
9. **Reviews** — 1–5 star ratings and written reviews with automatic user rating recalculation
10. **Dashboard** — KPI cards, 6-week teaching vs. learning activity chart, top matches, upcoming sessions, recent reviews
11. **Admin Panel** — Platform stats, user management (role/suspend/delete), reports moderation, review moderation

## Project Structure

```
.
├── server/          # Express API, MongoDB models, Socket.IO, Cloudinary, seed script
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── socket/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   └── .env.example
├── client/          # React + Vite + Tailwind CSS frontend
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── utils/
└── package.json     # Convenience scripts to run both client & server
```

## Getting Started

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Configure environment variables

Copy `server/.env.example` to `server/.env` and fill in your MongoDB connection string (`MONGO_URI`) and a secure `JWT_SECRET`.

```bash
cp server/.env.example server/.env
```

> **MongoDB (Zero-Setup Dev Fallback):** If no local MongoDB server is reachable at `MONGO_URI` in development mode, the backend automatically starts an embedded `mongodb-memory-server` instance and seeds the sample accounts so you can run the app immediately. For persistent storage, install MongoDB locally or set a MongoDB Atlas URI in `server/.env`.

> **Cloudinary:** Optional for local development. When `CLOUDINARY_*` keys are left blank, uploaded profile pictures are saved to `server/uploads` and served at `/uploads/...`. Set the three Cloudinary variables to switch seamlessly to cloud uploads.

### 3. Seed sample data (optional, recommended)

```bash
npm run seed
```

Demo accounts created by the seed script:
- **Alice (Java ↔ UI/UX):** `alice@skillswap.dev` / `password123`
- **Ben (UI/UX ↔ Java):** `ben@skillswap.dev` / `password123`
- **Admin Panel:** `admin@skillswap.dev` / `admin1234`

### 4. Run in development

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/health`

## Key API Endpoints

| Prefix | Purpose |
| --- | --- |
| `/api/auth` | Register, login, logout, current user |
| `/api/users` | Profile updates, avatar upload, skills CRUD, discover, smart matches |
| `/api/exchanges` | Create, list, respond (`accept`/`reject`/`cancel`/`complete`), accepted partners |
| `/api/chat` | Conversations list, message history, REST send fallback |
| `/api/sessions` | Schedule, list, confirm/decline/cancel/complete sessions |
| `/api/reviews` | Create, list by user, delete reviews |
| `/api/dashboard` | Personalized KPIs, weekly activity chart data, top matches |
| `/api/reports` | Submit user/review/message reports |
| `/api/admin` | Admin stats, user management, report moderation, reviews oversight |

Code0 Usage Experience

I used Code0 (with OpenRouter – free version) in ‘asks first’ mode to examine all suggested options prior to making any code changes. Changes were thus both limited and easily compared with the original Google Antigravity-based code structure.

Work carried out using Code0

Security & Error handling

Reviewed the Express routes and implemented a common error handling component (server/src/middleware/errorHandler.js comprising both notFound and errorHandler) to stop unprocessed server and database error information from being returned to users.

Implemented a /api/health route to provide information regarding both server and database connectivity.

Request validation

Introduced request validation for the following routes – /api/auth/register, /api/auth/login and /api/exchanges. Any missing or incorrect information results in appropriate 400 error messages being returned in JSON format (as required by the front-end).

Notification counter

Inserted a simple counter into the top menu to indicate how many new exchange requests are waiting to be processed (without introducing any new database or notification services).
