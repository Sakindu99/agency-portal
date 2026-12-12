# Agency Website & Client Project Portal (MERN Stack)

A full-stack **MERN (MongoDB, Express.js, React, Node.js)** application for a 3-member development studio combining:
- **Public Agency Website** (`/`, `/about`, `/portfolio`, `/contact`) with **Sleek Dark Modern** & **Clean Light** themes
- **Strictly Isolated Client Portal** (`/portal`) where each client tracks only their own projects, milestones, updates, and payment card
- **Team Admin Dashboard** (`/admin`) restricted to the 3 team members, including a **private Available & Upcoming Works board** (`/admin/works`)

---

## Project Structure

```text
agency-portal/
├── client/   # React + Vite + Tailwind CSS frontend
└── server/   # Node.js + Express.js + Mongoose backend
```

## Quick Start (Local Development)

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```
2. **Configure backend environment:**
   Copy `server/.env.example` to `server/.env` and fill in your `MONGODB_URI` and `JWT_SECRET`.
3. **Verify MongoDB Atlas connection:**
   ```bash
   npm --prefix server run check-db
   ```
4. **Run backend & frontend (in two terminals):**
   ```bash
   npm run dev:server
   npm run dev:client
   ```
