# 🏗️ Sevi AI - Full-Stack Architecture Diagram

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         INTERNET / BROWSER                       │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                    ┌──────▼──────┐
                    │   FRONTEND  │
                    │ public/     │
                    │ index.html  │
                    │             │
                    │ • Bootstrap5│
                    │ • Dark/Light│
                    │ • Vanilla JS│
                    │ • Fetch API │
                    └──────┬──────┘
                           │
                 ┌─────────▼─────────┐
                 │   HTTP/HTTPS      │
                 │   REST API Calls  │
                 └─────────┬─────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
    ┌───▼────────┐   ┌─────▼─────┐   ┌─────▼────────┐
    │  Auth API  │   │ Course API│   │Material API  │
    │            │   │           │   │              │
    │/api/auth/  │   │/api/      │   │/api/         │
    │register    │   │courses    │   │materials     │
    │/login      │   │           │   │/api/progress │
    │/logout     │   │           │   │/api/chat     │
    │/session    │   │           │   │              │
    └───┬────────┘   └─────┬─────┘   └─────┬────────┘
        │                  │                │
        └──────────────────┼────────────────┘
                           │
                    ┌──────▼──────────┐
                    │   EXPRESS.JS    │
                    │    server.js    │
                    │                 │
                    │  • Middleware   │
                    │  • Routes       │
                    │  • Controllers  │
                    │  • Session Mgmt │
                    └──────┬──────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
    ┌───▼────────┐   ┌─────▼─────┐   ┌─────▼────────┐
    │  Bcrypt    │   │   CORS    │   │   Dotenv    │
    │  Password  │   │  Config   │   │  Env Config │
    │  Hashing   │   │           │   │             │
    └────────────┘   └───────────┘   └─────┬───────┘
                                            │
                           ┌────────────────▼─────────────┐
                           │  MySQL Connection Pool       │
                           │  • mysql2/promise            │
                           │  • 10 max connections        │
                           │  • Parameterized queries     │
                           └────────────────┬─────────────┘
                                            │
                    ┌───────────────────────▼─────────────────┐
                    │   MYSQL DATABASE (Local or Aiven.io)    │
                    │   sevi_ai_db                            │
                    │                                         │
                    │   ┌─────────────────────────────────┐   │
                    │   │ TABLES:                         │   │
                    │   │ • users (authentication)        │   │
                    │   │ • courses (4 default courses)   │   │
                    │   │ • materials (per week)          │   │
                    │   │ • progress (student tracking)   │   │
                    │   │ • chat_history (AI answers)     │   │
                    │   │                                 │   │
                    │   │ AUTO-CREATED on server startup  │   │
                    │   │ AUTO-SEEDED if empty            │   │
                    │   └─────────────────────────────────┘   │
                    └─────────────────────────────────────────┘
```

---

## 🔄 Request Flow Example: Login

```
1. User enters credentials
   ↓
2. Frontend (index.html)
   POST /api/auth/login
   {username, password, role}
   ↓
3. Express.js (server.js)
   Middleware: express.json(), cors, session
   ↓
4. Route Handler (/api/auth/login)
   ├─ Validate input
   ├─ Query database: SELECT user WHERE username & role
   ├─ Compare password with bcrypt
   └─ Set req.session.userId (session creation)
   ↓
5. MySQL
   SELECT id, password_hash FROM users WHERE username=? AND role=?
   ↓
6. Response sent to Frontend
   {success: true, user: {id, username, role}}
   ↓
7. Browser sets session cookie
   ↓
8. Frontend redirects to dashboard
   ↓
9. Subsequent requests automatically include session cookie
```

---

## 🗄️ Database Relationships

```
                    ┌─────────────┐
                    │   users     │
                    │   (id)      │
                    │             │
                    │ username ✓  │
                    │ password    │
                    │ role        │
                    └────┬────┬───┘
                         │    │
              ┌──────────┘    └──────────┐
              │                         │
              │(created_by)    (user_id)
              │                         │
        ┌─────▼──────────┐      ┌──────▼────────┐
        │  materials     │      │   progress    │
        │  (id)          │      │   (id)        │
        │                │      │               │
        │ course_id ──┐  │      │ course_id ──┐ │
        │ judul       │  │      │ minggu_ke   │ │
        │ jenis_file  │  │      │ is_completed│ │
        │ link_atau   │  │      │ user_id ┐   │ │
        │ created_by ─┼──┼──────┼─────────┼───┼─┘
        │ minggu_ke   │  │      │         │   │
        └────────────┬┘  │      └─────────┼───┘
                     │   │                │
                     │   │        ┌───────▼────────┐
                     │   │        │  chat_history  │
                     │   │        │  (id)          │
                     │   │        │                │
                     │   │        │ user_id ───┬──┼─┐
                     │   │        │ course_id ──┼──┼─┼──┐
                     │   │        │ pertanyaan   │  │ │  │
                     │   │        │ jawaban      │  │ │  │
                     │   │        │ is_verified  │  │ │  │
                     │   │        │ minggu_ke    │  │ │  │
                     │   │        │ verified_by ─┼──┼─┼──┘
                     │   │        └────────────────┘  │
                     │   │                            │
                     │   └──────────────┬─────────────┘
                     │                  │
                     └──────┬───────────┘
                            │
                     ┌──────▼────┐
                     │  courses  │
                     │  (id)     │
                     │           │
                     │ code ✓    │
                     │ name      │
                     │ sks       │
                     └───────────┘

Legend:
├─ PK: Primary Key (id)
├─ FK: Foreign Key (e.g., user_id)
├─ ✓: UNIQUE constraint
└─ Relationships shown with arrows
```

---

## 🔐 Authentication & Authorization Flow

```
┌─────────────────────────────────────────────────────┐
│         User Registration/Login Flow                │
└─────────────────────────────────────────────────────┘

REGISTRATION:
  User Form Input
      ↓
  Validate (username, password, role)
      ↓
  Hash password with bcryptjs
      ↓
  INSERT into users table
      ↓
  "Registration successful"

LOGIN:
  User Form Input (username, password, role)
      ↓
  Query: SELECT * FROM users WHERE username & role
      ↓
  Compare input password with bcrypt hash
      ↓
  If match:
    ├─ Create session (req.session.userId)
    ├─ Set secure cookie (HTTPOnly, 24h expiry)
    └─ Return user data
      ↓
  If no match:
    └─ Return "Invalid credentials"

PROTECTED ROUTES:
  User sends request
      ↓
  Check session middleware
      ↓
  Session exists?
    ├─ Yes: Continue to route handler
    └─ No: Return 401 Unauthorized
      ↓
  Dosen-only routes also check role
      ↓
  If role != 'dosen': Return 403 Forbidden
      ↓
  Route executes for authorized user
```

---

## 🚀 Deployment Architecture Options

### Option 1: Local Development
```
Your Computer
├─ Node.js (localhost:3000)
├─ Express server
└─ MySQL (localhost:3306)
```

### Option 2: Cloud - Aiven.io + Heroku
```
┌─────────────────────────────────────────────────┐
│                    INTERNET                     │
└────┬────────────────────────────────────────────┘
     │
     └─────────────┬─────────────────┬────────────┐
                   │                 │            │
        ┌──────────▼────────┐  ┌─────▼──────┐  ┌─▼─────────┐
        │   Heroku / Railway   │  │ Vercel   │  │ Aiven.io  │
        │   (Node.js Server)   │  │ (CDN)    │  │ (MySQL)   │
        │                      │  │          │  │           │
        │ Express + API Routes │  │ Frontend │  │ Database  │
        │ Session management   │  │ Caching  │  │ Backup    │
        │ Error handling       │  │          │  │ Monitoring│
        └──────────────────────┘  └──────────┘  └───────────┘
```

### Option 3: Full Cloud Stack - AWS
```
┌─────────────────────────────────────────────────────┐
│              AWS Architecture                       │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────┐      ┌──────────────────────┐   │
│  │ CloudFront   │────→ │ S3 (Static Files)    │   │
│  │ CDN          │      │ Frontend (index.html)│   │
│  └──────────────┘      └──────────────────────┘   │
│                                                     │
│  ┌──────────────┐      ┌──────────────────────┐   │
│  │ ALB          │────→ │ ECS / EC2            │   │
│  │ Load         │      │ Node.js Express      │   │
│  │ Balancer     │      │ API Server           │   │
│  └──────────────┘      └──────────────────────┘   │
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │ RDS MySQL                                    │  │
│  │ Multi-AZ deployment                          │  │
│  │ Automated backups                            │  │
│  └──────────────────────────────────────────────┘  │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## 📊 Data Flow Example: Material Upload

```
DOSEN SIDE:
┌──────────────────┐
│ Dosen logs in    │
│ Fills material   │
│ form:            │
│ - Course         │
│ - Week           │
│ - Title          │
│ - File type      │
│ - URL/File       │
└────────┬─────────┘
         │
         ▼
    Submit form
    (Fetch POST)
         │
         └─────────────────────────────────────────┐
                                                   │
BACKEND SIDE:                                      │
┌──────────────────────────────────────────────────▼──────┐
│  POST /api/materials                                   │
│  Middleware checks:                                    │
│  ├─ Is authenticated? (req.session.userId)            │
│  ├─ Is dosen? (req.session.role === 'dosen')         │
│  ├─ Validate input (courseId, mingguke, judul, etc)  │
│  │                                                    │
│  └─ If all pass:                                      │
│     INSERT INTO materials                            │
│     (course_id, minggu_ke, judul, jenis_file,        │
│      link_atau_file, created_by)                     │
│     VALUES (?, ?, ?, ?, ?, ?)                        │
│     ────────────────────────────────────────────────  │
│     Response: {success: true, materialId: 5}         │
└────────────────┬───────────────────────────────────────┘
                 │
                 ▼
MAHASISWA SIDE:
┌──────────────────────────────────┐
│ Mahasiswa logs in                │
│ Clicks on KKA course             │
│ Expands Week 1                   │
│ Page loads materials:            │
│                                  │
│ GET /api/materials/1/1           │
│ ↓ (Fetch from DB)                │
│                                  │
│ Results:                         │
│ ├─ AI-Intro.pdf                  │
│ ├─ Slides-Week1.ppt              │
│ └─ Video link  ← New upload!     │
│                                  │
└──────────────────────────────────┘
```

---

## 🔄 Auto-Migration Process

```
Server Startup:
    ↓
npm start / npm run dev
    ↓
Load environment variables (.env)
    ↓
Connect to MySQL
    ↓
┌─────────────────────────────────────────┐
│  async function initializeDatabase()    │
└─────────────────────────────────────────┘
    ↓
┌─ CREATE TABLE IF NOT EXISTS users
│  ├─ columns: id, username, password_hash, role
│  ├─ PK: id
│  └─ UNIQUE: username
    ↓
├─ CREATE TABLE IF NOT EXISTS courses
│  ├─ columns: id, code, name, description, sks
│  └─ UNIQUE: code
    ↓
├─ CREATE TABLE IF NOT EXISTS materials
│  ├─ columns: id, course_id, minggu_ke, judul, ...
│  └─ FK: course_id → courses(id)
    ↓
├─ CREATE TABLE IF NOT EXISTS progress
│  ├─ columns: id, user_id, course_id, minggu_ke, ...
│  └─ FK: user_id → users(id), course_id → courses(id)
    ↓
└─ CREATE TABLE IF NOT EXISTS chat_history
   ├─ columns: id, user_id, course_id, pertanyaan, ...
   └─ FK: user_id → users(id), verified_by → users(id)
    ↓
Check if data empty:
    ├─ If users empty → Insert test users (mahasiswa_001, dosen_001)
    └─ If courses empty → Insert 4 courses (KKA, Dasprog, Strukdat, SBD)
    ↓
Console output:
✅ Table users ready
✅ Table courses ready
✅ Table materials ready
✅ Table progress ready
✅ Table chat_history ready
📚 Initial courses seeded
👥 Initial users seeded
✅ Database initialization complete!
    ↓
Server ready to accept requests
```

---

## 🎯 Key Architectural Decisions

### 1. Auto-Migration Database
**Why:** Eliminate manual SQL import step
**How:** CREATE TABLE IF NOT EXISTS on startup
**Benefit:** Instant setup, no errors if tables exist

### 2. Session-Based Authentication
**Why:** Persistent login across page refreshes
**How:** express-session + secure cookies
**Benefit:** User doesn't need to re-login

### 3. Role-Based Access Control
**Why:** Different features for mahasiswa vs dosen
**How:** Middleware checking req.session.role
**Benefit:** Dosen can add/delete materials, mahasiswa can track progress

### 4. Parameterized Queries
**Why:** Prevent SQL injection attacks
**How:** Use ? placeholders in SQL, values passed separately
**Benefit:** Safe database queries, no code injection possible

### 5. Password Hashing
**Why:** Protect user passwords
**How:** bcryptjs with 10 salt rounds
**Benefit:** Even if database leaked, passwords are safe

### 6. Connection Pooling
**Why:** Efficient database resource usage
**How:** mysql2 connection pool with 10 max connections
**Benefit:** Handle concurrent users efficiently

### 7. Environment Configuration
**Why:** Support multiple environments (dev, prod, cloud)
**How:** dotenv loading from .env file
**Benefit:** Same code works on localhost AND Aiven.io

---

This architecture is **scalable**, **secure**, and **production-ready**! 🚀
