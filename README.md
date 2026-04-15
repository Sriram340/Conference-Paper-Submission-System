# PAPERHUB+ — Automated Conference Paper Submission & Intelligent Review System

<div align="center">

![PAPERHUB+ Banner](https://img.shields.io/badge/PAPERHUB%2B-v1.0.0-4f46e5?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTQgMkg2YTIgMiAwIDAgMC0yIDJ2MTZhMiAyIDAgMCAwIDIgMmgxMmEyIDIgMCAwIDAgMi0yVjh6IiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiLz48L3N2Zz4=)
![MongoDB](https://img.shields.io/badge/MongoDB-6.0-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.18-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-18.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)

**A production-grade, full-stack MERN web application for managing academic conference paper submissions and peer reviews — powered by an intelligent AI analysis engine.**

</div>

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Real-World Problem](#-real-world-problem)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Setup & Installation](#-setup--installation)
- [Demo Accounts](#-demo-accounts)
- [API Reference](#-api-reference)
- [UI/UX Design](#-uiux-design)
- [System Architecture](#-system-architecture)
- [Deployment](#-deployment)

---

## 🎯 Project Overview

**PAPERHUB+** is a modern, AI-enhanced conference paper submission and review management platform that solves the core challenges faced by academic conferences. It replaces fragmented email chains and spreadsheet tracking with a unified, intelligent workflow covering the entire lifecycle from submission to final decision.

### Real-World Problem

Traditional conference management systems (EasyChair, HotCRP, CMT) suffer from:
- ❌ **No AI-assisted review quality assurance** — reviewers receive papers with no intelligent scaffolding
- ❌ **Poor plagiarism detection integration** — separate tools, manual workflow
- ❌ **Limited analytics** — minimal dashboards, no trend analysis
- ❌ **Outdated UI/UX** — interfaces from the early 2000s
- ❌ **No intelligent reviewer matching** — chairs manually assign papers
- ❌ **No real-time notifications** — authors wait days for email updates

### Our Solution

PAPERHUB+ provides:
- ✅ **AI-powered paper analysis** — automatic novelty, clarity, methodology scoring
- ✅ **Intelligent reviewer matching** — expertise-based automatic suggestions
- ✅ **Real-time notifications** — instant updates for all stakeholders
- ✅ **Rich analytics dashboards** — interactive charts, trends, leaderboards
- ✅ **Modern glassmorphism UI** — dark theme with animated grid background
- ✅ **Role-based access control** — Author / Reviewer / Chair / Admin

---

## 🚀 Key Features

### 🔐 Authentication & Security
- JWT-based authentication with 7-day token expiry
- bcrypt password hashing (12 rounds)
- Role-based access control (RBAC) — Author, Reviewer, Chair, Admin
- Password reset via email token
- 2FA ready architecture
- Input validation and rate limiting

### 📄 Paper Submission
- Multi-step wizard with form validation
- Drag-and-drop PDF upload (max 20MB)
- Auto-generated submission IDs (e.g., `PAPERHUB-2025-0042`)
- Multiple author support with corresponding author flagging
- Keyword tagging with suggestions
- Conference track selection
- Double-blind review support
- Version history tracking

### 🤖 AI Intelligent Analysis Engine
- **Plagiarism scoring** — similarity index (0–100%)
- **Novelty score** — measures contribution originality (1–10)
- **Clarity score** — writing quality assessment (1–10)
- **Methodology score** — rigor evaluation (1–10)
- **Overall AI score** — weighted aggregate
- Automatic **strengths, weaknesses, suggestions** generation
- **Intelligent reviewer matching** — keyword overlap scoring
- **AI-assisted review suggestions** — questions and weak-point prompts

### 🔍 Peer Review System
- Structured review form with 6-dimension scoring sliders
- Confidence level selection (Expert / High / Medium / Low)
- 7-level recommendation system (Strong Accept → Strong Reject)
- Strengths, weaknesses, and questions for authors
- Confidential comments (chair-only visibility)
- AI suggestion panel with pre-loaded review prompts
- Review deadline tracking

### 🏛️ Conference Management
- Full conference lifecycle management (Upcoming → Open → Reviewing → Decided → Archived)
- Multi-track support
- Important dates configuration (submission, review, notification, camera-ready)
- Program committee management
- Topics of interest tagging
- Conference settings (max pages, review counts, anonymity)

### 📊 Analytics & Reporting
- Submissions over time (line chart)
- Status distribution (pie chart)
- Average review scores (radar chart)
- Top keywords (horizontal bar chart)
- Reviewer leaderboard
- Acceptance rate tracking
- Author-specific personal stats

### 🔔 Notification System
- In-app real-time notifications
- Notification types: paper submitted, accepted, rejected, review assigned, review submitted
- Mark as read / Mark all as read
- Unread badge counter
- Email notification architecture (SMTP ready)

### 👤 User Profiles
- Professional profile with bio, institution, country
- Research expertise tags
- Activity statistics (papers submitted, accepted, reviews done)
- Password change
- Account details viewer

### ⚙️ Admin Panel
- Full user management with role assignment
- User search and filter by role
- Activity status monitoring
- System information panel
- Real-time user statistics by role

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, React Router v6, Recharts, Framer Motion ready |
| **Backend** | Node.js 18+, Express 4.18 |
| **Database** | MongoDB 6.0, Mongoose ODM |
| **Auth** | JWT, bcryptjs |
| **File Upload** | Multer (PDF, 20MB limit) |
| **HTTP Client** | Axios with interceptors |
| **Notifications** | React Hot Toast |
| **Charts** | Recharts (Bar, Line, Pie, Radar) |
| **Styling** | Custom CSS (CSS Variables, dark theme) |
| **Fonts** | Syne (display), Inter (body) |
| **Security** | Helmet, CORS, express-rate-limit |
| **AI Engine** | Custom scoring engine (OpenAI/Gemini-ready) |

---

## 📁 Project Structure

```
PAPERHUB/
├── client/                          # React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.js            # Sidebar + topbar layout
│   │   ├── context/
│   │   │   └── AuthContext.js       # Auth state + notifications
│   │   ├── hooks/                   # Custom hooks (extendable)
│   │   ├── pages/
│   │   │   ├── Login.js             # Animated grid + glassmorphism login
│   │   │   ├── Register.js          # 2-step registration wizard
│   │   │   ├── Dashboard.js         # Role-aware dashboard with charts
│   │   │   ├── Papers.js            # Papers list with filters + pagination
│   │   │   ├── PaperDetail.js       # Full paper view + AI analysis + reviews
│   │   │   ├── SubmitPaper.js       # 3-step submission wizard + drag-drop
│   │   │   ├── Reviews.js           # Reviewer assignments list
│   │   │   ├── ReviewForm.js        # Detailed review form with AI assist
│   │   │   ├── Conferences.js       # Conference browser + creation
│   │   │   ├── ConferenceDetail.js  # Full conference details
│   │   │   ├── Analytics.js         # Chair/Admin analytics dashboards
│   │   │   ├── Profile.js           # User profile management
│   │   │   ├── AdminPanel.js        # Admin user management
│   │   │   └── NotFound.js          # 404 page
│   │   ├── services/
│   │   │   └── api.js               # Axios instance + service methods
│   │   ├── styles/
│   │   │   └── global.css           # Design system (CSS variables, components)
│   │   ├── utils/                   # Utility functions (extendable)
│   │   ├── App.js                   # Router + protected routes
│   │   └── index.js                 # React entry point
│   └── package.json
│
├── server/                          # Express backend
│   ├── config/                      # DB config (extendable)
│   ├── controllers/
│   │   ├── authController.js        # Register, login, profile, password
│   │   ├── paperController.js       # Submit, list, detail, assign, decisions
│   │   └── analyticsController.js  # Dashboard + author stats
│   ├── middleware/
│   │   └── auth.js                  # JWT protect + role authorize
│   ├── models/
│   │   ├── User.js                  # User schema + bcrypt hooks
│   │   ├── Paper.js                 # Paper schema + auto submission ID
│   │   ├── Review.js                # Review schema + virtual avg score
│   │   ├── Conference.js            # Conference + tracks + settings
│   │   └── Notification.js         # Notification system schema
│   ├── routes/
│   │   ├── auth.js
│   │   ├── papers.js                # With multer file upload
│   │   ├── reviews.js
│   │   ├── conferences.js
│   │   ├── notifications.js
│   │   ├── users.js
│   │   └── analytics.js
│   ├── services/
│   │   └── aiService.js             # AI analysis + reviewer matching engine
│   ├── uploads/                     # Uploaded PDF files
│   ├── utils/
│   │   └── seeder.js                # Database seeder with demo data
│   ├── .env.example                 # Environment template
│   ├── index.js                     # Server entry point
│   └── package.json
│
└── README.md
```

---

## ⚡ Setup & Installation

### Prerequisites

- **Node.js** v18 or higher
- **MongoDB** v6.0+ (local or MongoDB Atlas)
- **npm** v9+

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/PAPERHUB.git
cd PAPERHUB
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/PAPERHUB
JWT_SECRET=your_super_secret_key_minimum_32_characters
CLIENT_URL=http://localhost:3000

# Optional: Email (for password reset)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

Create the uploads directory:

```bash
mkdir -p uploads
```

Start the backend server:

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The API will be running at: `http://localhost:5000`

### 3. Seed Demo Data

```bash
npm run seed
```

This creates:
- 1 Admin, 1 Chair, 2 Reviewers, 2 Authors
- 1 Open conference (ICAAML 2025)
- 3 sample papers with AI analysis
- 1 sample review

### 4. Frontend Setup

```bash
cd ../client
npm install
npm start
```

The React app will open at: `http://localhost:3000`

> The React dev server is pre-configured to proxy API calls to `http://localhost:5000`

---

## 🔑 Demo Accounts

After running `npm run seed`:

| Role | Email | Password |
|------|-------|----------|
| 🔴 Admin | `admin@PAPERHUB.com` | `Admin@123` |
| 🟡 Chair | `chair@PAPERHUB.com` | `Chair@123` |
| 🔵 Reviewer | `reviewer1@PAPERHUB.com` | `Review@123` |
| 🟢 Author | `author@PAPERHUB.com` | `Author@123` |

> Demo login buttons are built into the Login page — click any role to instantly log in.

---

## 📡 API Reference

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login + get JWT | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |
| PUT | `/api/auth/profile` | Update profile | ✅ |
| POST | `/api/auth/forgot-password` | Request reset email | ❌ |
| PUT | `/api/auth/reset-password/:token` | Reset password | ❌ |
| PUT | `/api/auth/change-password` | Change password | ✅ |

### Papers

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/papers` | List papers (role-filtered) | ✅ |
| POST | `/api/papers` | Submit paper (multipart) | Author |
| GET | `/api/papers/:id` | Paper detail + reviews | ✅ |
| PUT | `/api/papers/:id/status` | Update status/decision | Chair |
| POST | `/api/papers/:id/assign-reviewers` | Assign reviewers | Chair |
| GET | `/api/papers/:id/ai-analysis` | Get/trigger AI analysis | ✅ |
| PUT | `/api/papers/:id/withdraw` | Withdraw paper | Author |
| GET | `/api/papers/:id/download` | Download paper file | ✅ |

### Reviews

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/reviews` | List my reviews | ✅ |
| POST | `/api/reviews/:paperId` | Submit/update review | Reviewer |
| GET | `/api/reviews/:paperId/ai-suggestions` | Get AI review prompts | Reviewer |

### Conferences

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/conferences` | List public conferences | ❌ |
| POST | `/api/conferences` | Create conference | Chair |
| GET | `/api/conferences/:id` | Conference detail | ❌ |
| PUT | `/api/conferences/:id` | Update conference | Chair |

### Analytics

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/analytics/dashboard` | Full dashboard stats | Chair |
| GET | `/api/analytics/author` | Personal author stats | Author |

### Users

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/users` | List all users | Chair |
| GET | `/api/users/reviewers` | List reviewers | ✅ |
| GET | `/api/users/:id` | User profile | ✅ |
| PUT | `/api/users/:id/role` | Change user role | Admin |

### Notifications

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/notifications` | Get my notifications | ✅ |
| PUT | `/api/notifications/:id/read` | Mark one as read | ✅ |
| PUT | `/api/notifications/mark-all-read` | Mark all as read | ✅ |

---

## 🎨 UI/UX Design

### Design System

- **Dark theme** — Deep navy/black (`#080b14`) with subtle card layers
- **Primary palette** — Indigo `#4f46e5` + Cyan `#06b6d4`
- **Typography** — Syne (display headings) + Inter (body text)
- **Glassmorphism** — `backdrop-filter: blur(24px)` on login card and navigation
- **Animated grid background** — Canvas-based moving grid with glowing orbs on login/register

### Login Page Features

- Animated canvas grid with moving lines and glowing intersection dots
- Three floating radial gradient orbs (indigo, cyan, violet)
- Glassmorphic login card with `border: 1px solid rgba(255,255,255,0.1)`
- Input focus animations with indigo glow ring
- One-click demo login buttons for all 4 roles
- Page fade-in animation (`@keyframes fadeIn`)

### Component Library

```
Cards          — rgba bg + border + backdrop-filter blur
Buttons        — Primary (gradient + glow), Secondary (outline), Danger, Success
Badges         — Success, Danger, Warning, Info, Primary, Neutral
Form Controls  — Dark inputs with indigo focus ring
Score Rings    — Circular score display (green/amber/red)
Progress Bars  — Gradient indigo-to-cyan
Stat Cards     — Top accent border + icon + value
Tables         — Hover highlight rows
Spinners       — CSS border animation
```

---

## 🏗 System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    React Client (Port 3000)              │
│  Login → Dashboard → Papers → Reviews → Analytics       │
│  AuthContext + React Router v6 + Recharts               │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP/REST (Axios)
┌────────────────────▼────────────────────────────────────┐
│              Express API Server (Port 5000)              │
│  Routes → Middleware (JWT, RBAC) → Controllers          │
│  Multer (file upload) + Helmet + CORS                   │
└────────────────────┬────────────────────────────────────┘
          ┌──────────┼──────────────┐
          │          │              │
┌─────────▼──┐  ┌────▼─────┐  ┌───▼──────────┐
│  MongoDB   │  │  Uploads  │  │  AI Service  │
│  Mongoose  │  │  /uploads/│  │  (Async)     │
│  5 Models  │  │  PDFs     │  │  Analysis    │
└────────────┘  └──────────┘  └──────────────┘
```

### Role Access Matrix

| Feature | Author | Reviewer | Chair | Admin |
|---------|--------|----------|-------|-------|
| Submit Paper | ✅ | ❌ | ✅ | ✅ |
| View Own Papers | ✅ | ❌ | ✅ | ✅ |
| View All Papers | ❌ | ❌ | ✅ | ✅ |
| Write Reviews | ❌ | ✅ | ✅ | ✅ |
| Assign Reviewers | ❌ | ❌ | ✅ | ✅ |
| Make Decisions | ❌ | ❌ | ✅ | ✅ |
| View Analytics | ❌ | ❌ | ✅ | ✅ |
| Manage Users | ❌ | ❌ | ❌ | ✅ |
| Create Conferences | ❌ | ❌ | ✅ | ✅ |

---

## 🚀 Deployment

### Environment Variables for Production

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/PAPERHUB
JWT_SECRET=minimum_32_char_random_string_here
CLIENT_URL=https://yourdomain.com
```

### Deploy to Railway / Render

```bash
# Server
cd server && npm install && npm start

# Client
cd client && npm install && npm run build
# Serve build/ with Express static or a CDN
```

### Serve React build from Express

Add to `server/index.js`:

```js
const path = require('path');
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../client/build/index.html')));
}
```

---

## 🔮 Roadmap / Extensions

- [ ] OpenAI GPT-4 integration for real AI analysis
- [ ] WebSocket real-time notifications
- [ ] LaTeX/PDF rendering preview in browser
- [ ] Email notification system (Nodemailer)
- [ ] Camera-ready submission workflow
- [ ] Author rebuttal system
- [ ] Export to CSV / Excel
- [ ] Conference proceedings generation
- [ ] Mobile app (React Native)
- [ ] Docker Compose setup

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

<div align="center">

Built with ❤️ using the **MERN Stack**

MongoDB · Express · React · Node.js

</div>
