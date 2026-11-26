# Mayank Sahu — Personal Portfolio CMS

A complete full-stack personal portfolio and CMS built with **React + Vite** (frontend) and **Node.js + Express + PostgreSQL + Prisma** (backend).

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 15+ (running on localhost:5432)
- npm

### 1. Database Setup
```
# PostgreSQL must be running
# Create database: mayank_portfolio
# Default credentials used: postgres / postgres123
```

### 2. Install Dependencies
```bash
# Frontend
npm install

# Backend
cd server
npm install
```

### 3. Configure Environment
```bash
# server/.env is pre-configured for local development
# Edit server/.env to change database URL, admin credentials, etc.
```

### 4. Run Prisma Migration & Seed
```bash
cd server
npx prisma migrate dev
node prisma/seed.js
```

### 5. Start Development
```bash
# Terminal 1 — Backend (from /server)
cd server
node src/index.js

# Terminal 2 — Frontend (from project root)
npm run dev
```

Or use the start script:
```powershell
.\start-dev.ps1
```

### 6. Access
- **Public Portfolio**: http://localhost:5173
- **Admin Dashboard**: http://localhost:5173/admin/login
- **API Health**: http://localhost:4000/api/health

## 🔑 Admin Credentials
Default (from seed — change in production!):
- Email: `admin@mayank.dev`
- Password: `Admin@Portfolio2024`

## 📁 Project Structure
```
MAYANK SAHU PORTFOLIO/
├── src/                     # React frontend
│   ├── components/          # Public portfolio sections
│   ├── pages/admin/         # Admin dashboard pages
│   ├── contexts/            # AuthContext
│   └── lib/api.js           # API client
├── server/                  # Express backend
│   ├── src/
│   │   ├── index.js         # Server entry point
│   │   ├── routes/          # API routes
│   │   └── middleware/      # Auth, upload middleware
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   └── seed.js          # Database seeder
│   └── uploads/             # Uploaded files
├── vite.config.js           # Vite + API proxy config
└── start-dev.ps1            # Dev startup script
```

## 🔧 Tech Stack
- **Frontend**: React 18, Vite, React Router, Lucide React
- **Backend**: Node.js, Express, Prisma ORM
- **Database**: PostgreSQL
- **Auth**: Session-based (express-session + bcryptjs)
- **File Upload**: Multer
- **Security**: Helmet, CORS, rate limiting

## 📌 Admin Features
- ✅ Profile management (bio, photo, social links)
- ✅ Projects CRUD with publish/unpublish
- ✅ Skills & categories management
- ✅ Experience timeline management
- ✅ Education management
- ✅ Certifications management
- ✅ Achievements management
- ✅ Resume upload, replace, view, download
- ✅ Contact message inbox with status tracking
- ✅ Website settings

## 🌍 Deployment Notes
Before deploying to production:
1. Change `ADMIN_PASSWORD` in `server/.env`
2. Change `SESSION_SECRET` to a long random string
3. Set `NODE_ENV=production`
4. Configure a proper PostgreSQL database URL
5. Use HTTPS (required for secure cookies)
