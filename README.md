# Agency Website & Client Project Portal (MERN Stack)

A production-ready **MERN (MongoDB Atlas, Express.js, React, Node.js)** platform built for a **3-member development studio**, featuring:

- **Public Agency Website** (`/`, `/about`, `/portfolio`, `/contact`) with a persistent **Sleek Dark Modern** & **Clean Light** theme toggle.
- **Strictly Isolated Client Portal** (`/portal`, `/portal/projects/:id`) where each client registers using their email, automatically links to their assigned project(s), and tracks **only their own** progress bar, stage pipeline, milestones, team updates, preview links, and payment card.
- **Team Admin Dashboard** (`/admin`) strictly restricted to the **3 team members**, including:
  - Overview KPIs & manual billing snapshot
  - All Client Projects Manager (create/edit projects, milestones, progress slider, updates, placeholder payment link/status)
  - **Private Available & Upcoming Works Board** (`/admin/works`) — strictly admin-only, with 1-click conversion into active client projects
  - Contact Inquiries Inbox (1-click convert inquiry → client project)
  - Public Portfolio Manager

---

## Project Structure

```text
agency-portal/
├── client/                  # React + Vite + Tailwind CSS + Lucide Icons
│   ├── vercel.json          # SPA rewrite config for Vercel hosting
│   └── src/
│       ├── config/brand.js  # Edit studio name, tagline & 3 team members in one place
│       ├── context/         # AuthContext (JWT) & ThemeContext (Dark/Light)
│       ├── components/      # Navbar, Footer, ThemeToggle, ProtectedRoute, AdminLayout, ProjectEditorModal
│       └── pages/           # public/, auth/, portal/, admin/
├── server/                  # Node.js + Express.js + Mongoose (MongoDB Atlas)
│   └── src/
│       ├── config/db.js     # MongoDB Atlas connection
│       ├── middleware/      # requireAuth, requireAdmin, requireClient, client isolation scope
│       ├── models/          # User, Project, WorkBoardItem, PortfolioItem, Inquiry
│       ├── routes/          # authRoutes, publicRoutes, adminRoutes, portalRoutes
│       └── scripts/         # checkDb.js, seedAdmins.js, seedPortfolio.js, verifySecurity.js
└── render.yaml              # Render deployment blueprint for the Express API
```

---

## Local Development Setup

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy `server/.env.example` to `server/.env` and set your MongoDB Atlas URI and JWT secret:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/agency-portal?retryWrites=true&w=majority
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
```

### 3. Verify Database & Seed Initial Data
```bash
npm --prefix server run check-db
npm --prefix server run seed:admins
npm --prefix server run seed:portfolio
```
Default seeded team admin logins (change anytime in MongoDB or `server/src/scripts/seedAdmins.js`):
- `admin1@studio.local`
- `admin2@studio.local`
- `admin3@studio.local`
- Default dev password: `Admin@1234` (or `SEED_ADMIN_PASSWORD` env var)

### 4. Start Backend & Frontend (Two Terminals)
```bash
# Terminal 1 — Express API (http://localhost:5000)
npm run dev:server

# Terminal 2 — React Frontend (http://localhost:5173)
npm run dev:client
```

---

## Automated Security & Isolation Verification

Run the end-to-end verification suite anytime to prove strict isolation between Client A, Client B, and Team Admins:
```bash
npm --prefix server run verify:security
```
It verifies:
1. Client A sees **only** Project A (`A → B` returns `404 Not Found`).
2. Client B sees **only** Project B (`B → A` returns `404 Not Found`).
3. Clients receive `403 Forbidden` on `/api/admin/works` and `/api/admin/projects`.
4. Public `/api/auth/register` cannot escalate privileges to `admin`.
5. Team Admins see both Client A and Client B's projects plus the private Works Board.

---

## Customizing Studio Name & Team Profiles

Edit [client/src/config/brand.js](client/src/config/brand.js) to update the studio name, email, services, workflow steps, and all 3 team member profiles across the entire site.

---

## Production Deployment Guide (Free Tier)

1. **MongoDB Atlas Network Access:** Add `0.0.0.0/0` (*Allow Access from Anywhere*) under **Security → Network Access** so Render's servers can connect.
2. **Backend (Render):**
   - Connect `https://github.com/Sakindu99/agency-portal` on [render.com](https://render.com) (using `render.yaml` or root dir `server`, start command `npm start`).
   - Set environment variables: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL).
3. **Frontend (Vercel):**
   - Import `Sakindu99/agency-portal` on [vercel.com](https://vercel.com) with **Root Directory** set to `client`.
   - Set environment variable: `VITE_API_URL=https://<your-render-api>.onrender.com/api`.
   - Deploy! Every push to `main` auto-deploys both services.
