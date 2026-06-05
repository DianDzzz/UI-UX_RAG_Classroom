# 🎓 Sevi AI - UI/UX Classroom Platform

Sevi AI adalah platform pembelajaran online full-stack yang menggabungkan manajemen kursus, materi pembelajaran, tracking progress mahasiswa, dan chatbot AI interaktif untuk asisten pembelajaran.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [User Roles & Workflows](#user-roles--workflows)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Future: RAG Chatbot Integration](#future-rag-chatbot-integration)

---

## Overview

### 🎯 Tujuan Platform

Sevi AI adalah platform pembelajaran interaktif yang dirancang untuk:

1. **Manajemen Kursus** - Dosen dapat mengelola hingga 4 mata kuliah utama
2. **Distribusi Materi** - Upload dan organize materi per minggu (16 minggu per semester)
3. **Progress Tracking** - Mahasiswa dapat melacak progress pembelajaran mereka
4. **Asisten AI** - Floating chatbox untuk menjawab pertanyaan mahasiswa secara real-time
5. **Validasi Akademik** - Dosen dapat memverifikasi dan mengoreksi jawaban chatbot

### 👥 Pengguna Target

- **Mahasiswa**: Akses materi, tracking progress, chat dengan Sevi AI
- **Dosen**: Manajemen materi, validasi jawaban chatbot, monitoring progress kelas
- **Admin** (future): Manajemen user dan sistem

---

## ✨ Features

### ✅ Core Features (Completed)

#### 🔐 Authentication & Security
- Registration dan Login dengan role-based access (mahasiswa/dosen)
- Password hashing dengan bcryptjs
- Session management dengan express-session
- HTTPOnly secure cookies
- Parameterized SQL queries (SQL injection protection)

#### 📚 Course Management
- 4 default courses: KKA, Dasprog, Strukdat, SBD
- Detailed course information (code, name, SKS)
- Course discovery untuk semua user

#### 📄 Material Management
- Add/edit/delete materials (dosen only)
- Material types: PDF, PPT, Video Links
- Organize per minggu (week 1-16)
- Real-time material loading dari database

#### 📊 Progress Tracking
- Per-week progress checkboxes
- Database persistence
- Progress overview per course
- Multiple weeks dapat dibuka sekaligus

#### 💬 Sevi AI Chatbox
- Floating chatbox di pojok kanan bawah
- Dynamic coverage display
- Conversation history saving
- Feedback system (thumbs up/down)

#### ✔️ Chatbot Validation (Dosen)
- View chat history
- Verify/correct chatbot answers
- Validation status tracking
- Feedback management

#### 🎨 User Experience
- Dark/Light mode toggle
- Responsive design (mobile-friendly)
- Bootstrap 5 UI framework
- Real-time data from database
- Error handling dan loading states
- Theme persistence (localStorage)

---

## System Architecture

### 🏗️ Full-Stack Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         BROWSER / CLIENT                         │
│                    public/index.html (SPA)                       │
│              Bootstrap 5 + Vanilla JavaScript + Fetch API        │
└──────────────────────────┬──────────────────────────────────────┘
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
    │/api/auth   │   │/api/      │   │/api/         │
    │            │   │courses    │   │materials     │
    └───┬────────┘   └─────┬─────┘   └─────┬────────┘
        │                  │                │
        └──────────────────┼────────────────┘
                           │
                    ┌──────▼──────────┐
                    │   EXPRESS.JS    │
                    │    server.js    │
                    │                 │
                    │  • 15+ Routes   │
                    │  • Middleware   │
                    │  • Session Mgmt │
                    │  • Auto-Migration
                    └──────┬──────────┘
                           │
                           │ SQL Queries
                           │
                    ┌──────▼──────────┐
                    │   MySQL DB      │
                    │   Connection    │
                    │   Pool (10 conn)│
                    └──────┬──────────┘
                           │
                    ┌──────▼──────────┐
                    │   MySQL Server  │
                    │   sevi_ai_db    │
                    │   (Local/Cloud) │
                    └─────────────────┘
```

### 🔄 Request Flow Example: Login

```
1. User enters credentials in frontend
   ↓
2. Frontend POST /api/auth/login
   {username, password, role}
   ↓
3. Express middleware: json(), cors(), session
   ↓
4. Route handler validates & queries database
   ↓
5. MySQL returns user record with password hash
   ↓
6. Compare input password dengan hash (bcrypt)
   ↓
7. If match: Create session cookie
   ↓
8. Response: {success: true, user: {...}}
   ↓
9. Browser sets HTTPOnly cookie
   ↓
10. Subsequent requests automatically include cookie
```

---

## Project Structure

### 📁 Directory Tree

```
UI-UX_RAG_Classroom/                          ← Project root
│
├── 🎯 CORE APPLICATION FILES
│   ├── server.js                     Express backend + auto-migration
│   ├── package.json                  Dependencies & npm scripts
│   ├── .env.example                  Environment template
│   └── .env                          Your actual config (in .gitignore)
│
├── 💻 FRONTEND
│   ├── public/
│   │   └── index.html                Complete SPA frontend
│   └── index.html                    Copy in root (compatibility)
│
├── 🗄️ DATABASE
│   └── database/
│       └── schema.sql                Database schema backup
│
├── ✅ CONFIGURATION
│   ├── .gitignore                    Git ignore rules
│   └── QUICKSTART.sh                 Automated setup script
│
├── 🧪 TESTING & UTILITIES
│   └── test-connection.js            Database connection tester
│
├── 📦 BACKEND LOGIC (Future RAG)
│   └── models/                       (Ready for RAG model integration)
│
└── 💾 DATA STORAGE
    └── vector_store/                 (Ready for RAG vector storage)
```

### 📂 File Reference Guide

| File | Purpose | When to Edit |
|------|---------|--------------|
| **server.js** | Express backend + API routes | New features, bug fixes |
| **package.json** | Dependencies | Add/remove packages |
| **public/index.html** | Frontend SPA | UI improvements |
| **.env** | Configuration | Credentials, settings |
| **database/schema.sql** | Database schema | Manual backup only |

---

## Quick Start

### 🚀 Installation (5 Minutes)

#### Step 1: Install Dependencies
```bash
cd UI-UX_RAG_Classroom
npm install
```

#### Step 2: Setup Environment
```bash
cp .env.example .env
# Edit .env dengan database credentials:
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=
# DB_NAME=sevi_ai_db
# PORT=3000
```

#### Step 3: Start Server
```bash
npm run dev          # Development with auto-reload
# atau
npm start            # Production mode
```

#### Step 4: Access Application
Open browser: **http://localhost:3000**

### 👤 Test Accounts

**Mahasiswa:**
- Username: `mahasiswa_001`
- Password: `password123`

**Dosen:**
- Username: `dosen_001`
- Password: `password123`

Atau buat akun baru melalui Sign Up tab.

### ✅ Verify Setup
```bash
node test-connection.js
```

Expected output:
```
✅ Connection successful!
✅ Found 5 tables
✅ Initial courses seeded
✅ Initial users seeded
```

---

## API Documentation

### 📡 Base URL
```
http://localhost:3000/api
```

### 🔐 Authentication Endpoints

#### Register
```
POST /auth/register
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "mahasiswa"
}
```

Response: `{success: true, userId: 1}`

#### Login
```
POST /auth/login
{
  "username": "john_doe",
  "password": "password123",
  "role": "mahasiswa"
}
```

Response: `{success: true, user: {id, username, role}}`

#### Logout
```
POST /auth/logout
```

#### Check Session
```
GET /auth/session
```

### 📚 Course Endpoints

#### Get All Courses
```
GET /courses
```

#### Get Course Detail
```
GET /courses/:courseId
```

### 📄 Materials Endpoints

#### Get Materials by Week
```
GET /materials/:courseId/:mingguke
```

#### Add Material (Dosen Only)
```
POST /materials
{
  "courseId": 1,
  "mingguke": 1,
  "judul": "Material Title",
  "jenisfile": "pdf",
  "linkfile": "https://..."
}
```

#### Delete Material (Dosen Only)
```
DELETE /materials/:materialId
```

### 📊 Progress Endpoints

#### Update Progress
```
POST /progress
{
  "courseId": 1,
  "mingguKe": 1,
  "isCompleted": true
}
```

#### Get Progress
```
GET /progress/:courseId
```

### 💬 Chat History Endpoints

#### Get Chat History
```
GET /chat-history/:courseId
```

#### Save Chat
```
POST /chat-history
{
  "courseId": 1,
  "pertanyaan": "Question...",
  "jawaban": "Answer...",
  "mingguKe": 1
}
```

#### Verify Chat (Dosen Only)
```
POST /chat-history/:chatId/verify
{
  "is_verified": true
}
```

---

## Database Schema

### 📊 Tables & Relationships

#### users
- Primary authentication table
- Fields: id, username, email, password_hash, role, created_at
- Roles: mahasiswa, dosen

#### courses
- Course information
- Fields: id, code, name, description, sks, created_at
- Default courses: KKA, Dasprog, Strukdat, SBD

#### materials
- Learning materials per week
- Fields: id, course_id, judul, jenis_file, link_atau_file, minggu_ke, created_by, created_at
- Types: pdf, ppt, link, video

#### progress
- Student progress tracking
- Fields: id, user_id, course_id, minggu_ke, is_completed, updated_at

#### chat_history
- Chatbot conversation logs
- Fields: id, user_id, course_id, pertanyaan, jawaban, is_verified, minggu_ke, verified_by, created_at

### 🔗 Relationships

```
users (1) ←→ (N) materials (created_by)
users (1) ←→ (N) progress (user_id)
users (1) ←→ (N) chat_history (user_id, verified_by)
courses (1) ←→ (N) materials
courses (1) ←→ (N) progress
courses (1) ←→ (N) chat_history
```

### 🔑 Key Constraints
- All tables have PRIMARY KEY (id)
- FOREIGN KEY relationships enforced
- UNIQUE constraint on users.username
- AUTO_INCREMENT on all IDs

---

## User Roles & Workflows

### 👨‍🎓 Mahasiswa Workflow

```
1. Registration / Login
   ↓
2. Dashboard - View available courses
   ↓
3. Select course
   ↓
4. View materials per minggu (accordion)
   ↓
5. Mark progress with checkboxes
   ↓
6. Open Sevi AI chatbox
   ↓
7. Ask questions about current minggu
   ↓
8. Receive AI-generated answers
   ↓
9. Provide feedback (thumbs up/down)
   ↓
10. Progress saved automatically
```

### 👨‍🏫 Dosen Workflow

```
1. Login dengan role: dosen
   ↓
2. Dashboard - View courses
   ↓
3. Select course
   ↓
4. Manage materials tab:
   - Add new materials per minggu
   - Delete materials
   - View all materials
   ↓
5. Validation tab:
   - View chat history
   - Review chatbot answers
   - Mark as verified/incorrect
   - Add feedback
   ↓
6. Monitor student progress
```

---

## Deployment

### 🖥️ Local Development

```bash
# Already configured in .env.example
npm run dev
```

Uses: Local MySQL on localhost:3306

### ☁️ Cloud Deployment Options

#### Option 1: Aiven.io + Heroku/Railway

**Database:** Aiven.io MySQL
```env
DB_HOST=service-name.a.aivencloud.com
DB_PORT=custom-port
DB_USER=avnadmin
DB_PASSWORD=your-password
```

**Server:** Heroku or Railway
- Deploy from GitHub
- Set environment variables
- Auto-restart on crash

#### Option 2: AWS Full Stack
- **Frontend:** CloudFront + S3
- **Backend:** ECS/EC2 with ALB
- **Database:** RDS MySQL

#### Option 3: Google Cloud
- **Backend:** Cloud Run
- **Database:** Cloud SQL
- **Storage:** Cloud Storage

### 🔐 Security Checklist

- [ ] Change SESSION_SECRET in .env
- [ ] Use HTTPS in production
- [ ] Set DATABASE password securely
- [ ] Enable CORS untuk trusted domains only
- [ ] Set secure cookie flags (production)
- [ ] Regular database backups
- [ ] Monitor error logs
- [ ] Keep dependencies updated

---

## Troubleshooting

### ❌ Common Issues

#### "Connection refused" - MySQL not running
```bash
# Mac
brew services start mysql

# Windows (if installed with MySQL Installer)
mysql.server start

# or verify in .env
```

#### Port 3000 already in use
```bash
# Change PORT in .env
PORT=3001
```

#### Tables not created
```bash
# Check if auto-migration ran
node test-connection.js

# Manually run setup
mysql -u root -p sevi_ai_db < database/schema.sql
```

#### Login not persisting
```bash
# Clear browser cookies and localStorage
# Restart server
# Check SESSION_SECRET in .env
```

#### Frontend can't connect to backend
```bash
# Verify CORS setting in server.js
# Check API base URL in index.html
# Verify server is running on correct port
# Check browser console for errors
```

---

## Future: RAG Chatbot Integration

### 🤖 Planned Architecture for Sevi AI RAG

Sevi AI akan diintegrasikan sebagai chatbot yang lebih advanced dengan Retrieval-Augmented Generation (RAG):

### 📍 Integration Points

#### 1. **Backend Integration**
```
server.js (Express) 
  ↓
RAG Pipeline (Python/Node.js)
  ├─ Query understanding
  ├─ Document retrieval
  └─ Answer generation
  ↓
MySQL (Context storage)
```

#### 2. **Directory Structure (Future)**
```
UI-UX_RAG_Classroom/
├── backend/
│   ├── server.js (Express)
│   ├── rag-service.py (RAG pipeline)
│   └── models/
│       └── embeddings.bin
├── vector_store/
│   ├── chromadb/ (Vector DB)
│   ├── course_materials/
│   │   ├── KKA/
│   │   ├── Dasprog/
│   │   ├── Strukdat/
│   │   └── SBD/
│   └── cache/
└── data/
    └── processed_materials/
```

#### 3. **Workflow**

```
Mahasiswa Question
    ↓
Frontend sends: {question, courseId, mingguKe}
    ↓
Express server receives at /api/chat-rag
    ↓
Python RAG Service:
  1. Embed question
  2. Search vector database for relevant materials
  3. Retrieve top-K similar documents
  4. Pass to LLM with context
  5. Generate answer
  6. Return formatted response
    ↓
Express returns: {answer, sources, confidence}
    ↓
Frontend displays in chatbox
    ↓
Dosen can validate/correct
    ↓
Answer logged to chat_history table
```

#### 4. **Technology Stack (Future)**

- **Vector Database:** ChromaDB or Weaviate
- **Embedding Model:** sentence-transformers atau OpenAI API
- **LLM:** Ollama (local), vLLM, atau cloud (OpenAI/Claude)
- **Integration:** Python FastAPI or Node.js wrapper
- **Model Storage:** `models/` directory
- **Cache:** Redis untuk caching frequent queries

#### 5. **Course Materials Processing**

```
Raw Materials (PDF, PPT, Videos)
    ↓
Extract text/content
    ↓
Split into chunks
    ↓
Generate embeddings
    ↓
Store in vector_store/
    ↓
Index in ChromaDB
    ↓
Ready for retrieval
```

#### 6. **Future Folders Ready**

- ✅ `models/` - Ready untuk RAG models
- ✅ `vector_store/` - Ready untuk vector database
- ✅ Backend structure - Ready untuk RAG service integration

### 📝 Next Steps for RAG Integration

1. Choose RAG framework (LangChain, LlamaIndex, atau custom)
2. Prepare course materials untuk embedding
3. Setup vector database
4. Create RAG service endpoint
5. Test dengan pilot course (KKA)
6. Deploy to production
7. Monitor performance dan accuracy

---

## NPM Scripts

```json
{
  "start": "node server.js",          // Production
  "dev": "nodemon server.js"          // Development with auto-reload
}
```

### Useful Commands

```bash
# Install dependencies
npm install

# Development
npm run dev

# Production
npm start

# Test database
node test-connection.js

# Auto setup (Mac/Linux)
bash QUICKSTART.sh
```

---

## Technology Stack

### Frontend
- HTML5, CSS3, Vanilla JavaScript
- Bootstrap 5 (responsive UI)
- Fetch API (HTTP requests)
- LocalStorage (theme persistence)

### Backend
- Node.js + Express.js
- Express-session (session management)
- bcryptjs (password hashing)
- dotenv (environment variables)
- CORS (cross-origin requests)

### Database
- MySQL 8.0+
- mysql2/promise (driver)
- Connection pooling

### Tools
- npm (package manager)
- nodemon (auto-reload development)

### Future (RAG)
- Python (RAG pipeline)
- ChromaDB / Weaviate (vector database)
- LangChain / LlamaIndex (RAG framework)
- sentence-transformers / OpenAI (embeddings)

---

## Contributing

### Development Workflow

1. Create feature branch: `git checkout -b feature/your-feature`
2. Make changes
3. Test thoroughly
4. Commit with clear messages: `git commit -m "Add: feature description"`
5. Push to branch: `git push origin feature/your-feature`
6. Create Pull Request

### Code Style

- Use camelCase for variables/functions
- Use PascalCase for classes/components
- Add comments untuk complex logic
- Keep functions focused dan single-responsibility
- Write meaningful commit messages

---

## License

Sevi AI Platform © 2024. All rights reserved.

---

## Contact & Support

For questions, issues, atau suggestions:
- Create an issue in the repository
- Check TROUBLESHOOTING.md untuk common solutions
- Review API_DOCUMENTATION.md untuk API usage

---

## Changelog

### v1.0.0 (Latest)
- ✅ Full-stack implementation
- ✅ Auto-migration database
- ✅ 15+ API endpoints
- ✅ Authentication & authorization
- ✅ Material management
- ✅ Progress tracking
- ✅ Chatbot integration ready
- ✅ Cloud deployment ready

### Future Versions
- RAG chatbot enhancement
- Multi-language support
- Advanced analytics
- Mobile app
- Video streaming integration
