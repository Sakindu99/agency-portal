# Agency Website & Client Project Portal — MERN Stack Implementation Plan

A full-stack **MERN (MongoDB, Express.js, React, Node.js)** web application for your **3-member development studio**, combining a sleek public agency website (with **Dark Modern** & **Clean Light** modes), a strictly isolated **Client Portal** (where each client tracks only their own project and sees their payment details/link), and a **Team Admin Dashboard** (where all 3 team members manage projects, inquiries, and a **private Available & Upcoming Works board**).

---

## 1. Confirmed Choices & Scope

| Area | Decision |
|---|---|
| **Tech Stack** | **MERN Stack** — MongoDB (Mongoose), Express.js, React (Vite + Tailwind CSS + Lucide Icons), Node.js |
| **Brand & Team** | Placeholder studio name & 3 team member profiles centralized in one config file for easy editing later |
| **Visual Theme** | Dual theme with toggle: **Sleek Dark Modern** (default) + **Clean Light** mode |
| **Payments** | Provider-agnostic / placeholder payment system (total amount, amount paid, balance, status *Unpaid / Partial / Paid*, and an optional customizable payment link field per project — no third-party gateway required yet) |
| **Available & Upcoming Works** | **Private to the 3 Team Admins only** inside `/admin/works` (never exposed to public visitors or clients) |

---

## 2. System Architecture & Access Control

```mermaid
flowchart TD
    Visitor["Public Visitor"] --> PublicSite["Public Website\nHome · About Us · Portfolio · Contact"]
    ClientA["Client A (Logged In)"] --> Portal["Client Portal (/portal)"]
    ClientB["Client B (Logged In)"] --> Portal
    Team["3 Team Members (Admins)"] --> Admin["Team Admin Dashboard (/admin)\nProjects · Inquiries · Private Works Board"]

    PublicSite --> API["Express.js REST API (Node.js)"]
    Portal --> Auth["JWT Auth + Role & Ownership Middleware"]
    Admin --> Auth
    Auth --> API

    API -->|"role = client AND (clientId = user.id OR clientEmail = user.email)"| DB[("MongoDB")]
    API -->|"role = admin (3 team accounts)"| DB

    DB -->|"Only Client A's Projects & Payment Card"| ClientA
    DB -->|"Only Client B's Projects & Payment Card"| ClientB
    DB -->|"All Projects, Clients, Inquiries & Private Works"| Team
```

### Repository Structure (Monorepo)

```text
agency-portal/
├── frontend/                # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── config/          # Centralized brand.js (studio name, 3 members, colors)
│   │   ├── context/         # AuthContext (JWT) & ThemeContext (Dark/Light toggle)
│   │   ├── components/      # Navbar, Footer, ThemeToggle, ProtectedRoute, UI cards
│   │   ├── pages/
│   │   │   ├── public/      # Home, About, Portfolio, Contact
│   │   │   ├── auth/        # Login, Signup
│   │   │   ├── portal/      # ClientDashboard, ClientProjectDetail
│   │   │   └── admin/       # AdminOverview, ProjectsManager, PrivateWorksBoard, InquiriesInbox
│   │   └── services/        # Axios API client with JWT interceptor
└── backend/                 # Node.js + Express.js + Mongoose backend
    ├── src/
    │   ├── config/          # MongoDB connection & env validation
    │   ├── models/          # User, Project, WorkBoardItem, PortfolioItem, Inquiry
    │   ├── middleware/      # requireAuth (JWT), requireAdmin, errorHandler
    │   ├── routes/          # auth, public, portal (client-scoped), admin (admin-only)
    │   └── scripts/         # Seed script for the 3 team admin accounts & sample data
```

---

## 3. Site Map & Feature Breakdown

### A. Public Website (Visible to Everyone)
1. **Home (`/`)** — Hero banner, studio value proposition, services overview, 4-step workflow, featured portfolio showcase, and CTAs for **Start a Project** and **Client Portal Login**.
2. **About Us (`/about`)** — Studio story, tech stack, and profile cards for all **3 team members** (editable placeholder names, roles, specialties, social links).
3. **Portfolio (`/portfolio`)** — Completed builds with preview cards, tech tags, and optional live demo links (manageable from Admin Dashboard).
4. **Contact / Request Work (`/contact`)** — Project request form (name, email, work type, budget range, project details) saved directly into MongoDB for the team's Inquiries Inbox.
5. **Global Theme Toggle** — Instant switch between **Sleek Dark Modern** and **Clean Light** mode, saved in `localStorage`.

### B. Client Portal (`/portal` — Client Login Required)
- **Self-Registration & Automatic Project Linking**:
  - Client A signs up (`/signup`) with the email address your team entered when creating their project.
  - Public signup **always** assigns `role: "client"` (never `admin`) and automatically links all matching projects (`clientEmail`) to the client's account.
- **Strict Client Isolation**:
  - Client A sees **only** Client A's projects. Client B sees **only** Client B's projects.
  - Every `/api/portal/*` endpoint enforces ownership on the server (`clientId === req.user.id || clientEmail === req.user.email`). Guessing another client's project URL returns `404 Not Found`.
- **Project Progress View (`/portal/projects/:id`)**:
  - **Progress Bar (`0%–100%`)** and current stage badge (*Discovery → Design → Development → Testing → Completed*).
  - **Visual Milestone Tracker**: Ordered checklist with statuses (*Done / In Progress / Pending*) and completion dates.
  - **Team Updates & Preview Feed**: Chronological progress updates and optional staging/preview links shared by the team.
  - **Payment Card (Provider-Agnostic)**: Displays total amount, amount paid, remaining balance, payment status (*Unpaid / Partial / Paid*), optional payment note, and a **Pay Now** button when a link is provided (or a clean *"Payment link will be shared soon"* placeholder when left blank).

### C. Team Admin Dashboard (`/admin` — Strictly Restricted to the 3 Team Members)
- **Overview (`/admin`)**: Active projects, total clients, pending payment totals, private pipeline count, and unread inquiries.
- **All Projects Manager (`/admin/projects`)**:
  - View, search, and filter **all** clients' work (Client A, Client B, etc.).
  - **Create / Edit Project**: Title, description, client name & email, stage, `0–100%` progress, deadline, assigned team members (among the 3 of you), milestones, progress updates, and payment details/placeholder link.
- **Private Available & Upcoming Works Board (`/admin/works`) — Admins Only**:
  - Protected by `requireAuth` + `requireAdmin` on both frontend and backend.
  - Two tabs/columns: **Available Works** (open jobs/leads ready to pick up) and **Upcoming Works** (scheduled builds in the pipeline), with priority, timeline, estimated budget, tags, and assigned team member(s).
  - One-click **"Convert to Client Project"** action to move a work item straight into active client projects.
- **Inquiries Inbox (`/admin/inquiries`)**: View project requests from `/contact`, update status (*New / Reviewed / Converted*), and convert an inquiry into a project or private work item.
- **Portfolio Manager (`/admin/portfolio`)**: Add, edit, or hide public portfolio items shown on `/portfolio`.

---

## 4. MongoDB Schema & Security Model

```mermaid
erDiagram
    User {
        ObjectId _id PK
        string fullName
        string email "unique, lowercase"
        string passwordHash
        string role "client | admin"
        string title
        date createdAt
    }
    Project {
        ObjectId _id PK
        string title
        string description
        string clientName
        string clientEmail "lowercase, indexed"
        ObjectId clientId FK "nullable until client signs up"
        string status "discovery | design | development | testing | completed"
        number progressPercent "0-100"
        array milestones "title, status, completedAt"
        array updates "authorName, message, previewUrl, createdAt"
        object payment "totalAmount, amountPaid, currency, status, paymentLink, note"
        date dueDate
        array assignedMembers
        date createdAt
    }
    WorkBoardItem {
        ObjectId _id PK
        string title
        string category "available | upcoming"
        string summary
        string priority "low | medium | high"
        string statusLabel
        string timeline
        string estimatedBudget
        array tags
        array assignedMembers
        boolean adminOnly "always true"
        date createdAt
    }
    PortfolioItem {
        ObjectId _id PK
        string title
        string summary
        string category
        array techStack
        string liveUrl
        boolean isPublished
        date createdAt
    }
    Inquiry {
        ObjectId _id PK
        string name
        string email
        string projectType
        string budgetRange
        string message
        string status "new | reviewed | converted"
        date createdAt
    }

    User ||--o{ Project : "owns (as client)"
```

> [!IMPORTANT]
> **How Security & Isolation Are Enforced in MERN:**
> - Passwords hashed with `bcryptjs` (cost factor 12); sessions signed with `JWT` (`JWT_SECRET`).
> - Public `/api/auth/register` hardcodes `role: "client"` — admin accounts for your 3 team members are provisioned strictly via the backend seed script (`backend/src/scripts/seedAdmins.js`) or database.
> - `/api/portal/*` routes always filter MongoDB queries by the authenticated client's `_id` / `email` from the verified JWT — never trusting a client-supplied user ID.
> - `/api/admin/*` routes (including `/api/admin/works`) reject any non-admin JWT with `403 Forbidden`.

---

## 5. Phased Implementation Roadmap

### Phase 1 — Monorepo Scaffold, Backend Core & Theme System
- Initialize `backend/` (Express + Mongoose + security middleware) and `frontend/` (Vite + React + Tailwind CSS).
- Implement **Sleek Dark Modern / Clean Light** theme toggle, shared layout (Navbar + Footer), and centralized placeholder brand/team config.
- Push initial scaffold to GitHub (`Sakindu99/agency-portal`).

### Phase 2 — Public Agency Website
- Build **Home (`/`)**, **About Us (`/about`)**, **Portfolio (`/portfolio`)**, and **Contact (`/contact`)** connected to MongoDB (`PortfolioItem` and `Inquiry` endpoints).

### Phase 3 — Authentication, Admin Seed & Role Middleware
- Build JWT auth (`/api/auth/register`, `/login`, `/me`), automatic email-to-project linking on client signup, and the 3-member admin seed script.
- Build **Login (`/login`)**, **Sign Up (`/signup`)**, and role-guarded routing (`/portal` vs `/admin`).

### Phase 4 — Team Admin Dashboard & Private Works Board (`/admin`)
- Build Admin Overview, **All Projects Manager** (create/edit projects, milestones, progress slider, status updates, placeholder payment link/status), **Private Available & Upcoming Works Board (`/admin/works`)**, **Inquiries Inbox**, and **Portfolio Manager**.

### Phase 5 — Client Portal (`/portal`)
- Build the isolated Client Dashboard and detailed Project Progress page (progress bar, stage tracker, milestone stepper, updates feed, and provider-agnostic Payment Card).

### Phase 6 — Security Testing, Verification & Deployment Setup
- Verify strict isolation with **Client A**, **Client B**, and **Team Admin** test accounts (confirming Client A cannot access Client B's project or `/admin/works`).
- Verify Dark & Light modes, mobile responsiveness, production builds (`npm run build`), and push final code to GitHub with deployment instructions (MongoDB Atlas + Render/Vercel).
