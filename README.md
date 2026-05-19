# 🎓 Sevi AI - Platform Pembelajaran Berbasis AI Full-Stack

Aplikasi Learning Management System (LMS) berbasis AI dengan arsitektur **Full-Stack** menggunakan Node.js, Express, MySQL, dan Frontend HTML/CSS/JavaScript. Auto-Migration database dan cloud-ready untuk Aiven.io.

## 📸 Preview

### Frontend Features
- ✅ **Responsive Design** - Mobile-friendly UI dengan Bootstrap 5
- ✅ **Dark/Light Mode** - Theme toggle dengan localStorage persistence
- ✅ **Persistent Login** - Session management dengan express-session
- ✅ **Role-Based Dashboard** - Mahasiswa vs Dosen UI
- ✅ **16-Week Curriculum** - Accordion dengan materials per minggu
- ✅ **Floating Chatbot** - Sevi AI assistant di pojok kanan bawah
- ✅ **Material Management** - CRUD operations untuk dosen
- ✅ **Progress Tracking** - Checkpoint per minggu untuk mahasiswa

### Backend Features
- ✅ **Auto-Migration Database** - CREATE TABLE IF NOT EXISTS otomatis
- ✅ **RESTful API** - 15+ endpoints untuk semua operasi
- ✅ **Authentication** - Signup/Login dengan bcrypt hashing
- ✅ **Session Management** - Secure cookies dengan HTTPOnly flag
- ✅ **Role-Based Access Control** - Middleware untuk authorization
- ✅ **Real-Time Data** - Fetch materials dari database
- ✅ **Error Handling** - Comprehensive error management
- ✅ **Cloud Database Support** - Compatible dengan Aiven.io, AWS RDS, dsb

## 🚀 Quick Start (5 Menit)

### 1️⃣ Install Dependencies
```bash
cd UI-UX_RAG_Classroom
npm install
```

### 2️⃣ Setup Environment
```bash
cp .env.example .env
# Edit .env dengan database credentials Anda
```

### 3️⃣ Run Server
```bash
npm run dev
```

### 4️⃣ Open Browser
```
http://localhost:3000
```

**That's it!** Database tables auto-created, seeding data auto-inserted. 🎉

---

## 📋 Struktur Project

```
UI-UX_RAG_Classroom/
│
├── 📄 package.json              # Dependencies
├── 📄 server.js                 # Backend utama (15+ API routes)
├── 📄 .env.example              # Environment template (copy to .env)
├── 📄 .gitignore                # Git ignore rules
│
├── 📁 public/
│   └── 📄 index.html            # Single-page frontend
│
├── 📁 database/
│   └── 📄 schema.sql            # Database schema (manual backup)
│
└── 📚 Documentation/
    ├── 📖 README.md             # Ini (overview)
    ├── 📖 README_SETUP.md       # Setup & installation guide
    ├── 📖 SETUP_AIVEN.md        # Aiven.io cloud setup
    ├── 📖 API_DOCUMENTATION.md  # API reference dengan examples
    ├── 📖 TROUBLESHOOTING.md    # Common issues & solutions
    ├── 📖 FULLSTACK_INTEGRATION.md # Architecture overview
    ├── 📖 IMPLEMENTATION_SUMMARY.md # Features summary
    └── 📄 test-connection.js    # Connection test script
```

---

## 🔐 Authentication

### Sign Up (Mahasiswa/Dosen)
```bash
POST /api/auth/register
{
  "username": "student_001",
  "email": "student@example.com",
  "password": "securepassword123",
  "role": "mahasiswa"  # atau 'dosen'
}
```

### Login
```bash
POST /api/auth/login
{
  "username": "student_001",
  "password": "securepassword123",
  "role": "mahasiswa"
}
# Returns session cookie, automatic untuk subsequent requests
```

### Default Test Credentials
Auto-seeded saat server pertama kali jalan:
```
Mahasiswa:  mahasiswa_001 / password123
Dosen:      dosen_001 / password123
```

---

## 🌍 Database Architecture

### Auto-Migration
Server.js otomatis membuat tabel saat startup:
```javascript
// Saat server start:
1. CREATE TABLE IF NOT EXISTS users (...)
2. CREATE TABLE IF NOT EXISTS courses (...)
3. CREATE TABLE IF NOT EXISTS materials (...)
4. CREATE TABLE IF NOT EXISTS progress (...)
5. CREATE TABLE IF NOT EXISTS chat_history (...)
6. Seed initial data (courses, test users)
```

### Table Relationships
```
users (1) ──→ (N) materials
       (1) ──→ (N) progress
       (1) ──→ (N) chat_history

courses (1) ──→ (N) materials
        (1) ──→ (N) progress
        (1) ──→ (N) chat_history
```

---

## 📚 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Daftar user baru |
| POST | `/api/auth/login` | Login & set session |
| POST | `/api/auth/logout` | Logout & destroy session |
| GET | `/api/auth/session` | Check session status |

### Courses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/courses` | Semua courses |
| GET | `/api/courses/:id` | Detail course |

### Materials
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/materials/:courseId` | Semua materials |
| GET | `/api/materials/:courseId/:week` | Materials per minggu |
| POST | `/api/materials` | Add material (dosen only) |
| DELETE | `/api/materials/:id` | Delete material (dosen only) |

### Progress
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/progress` | Update progress |
| GET | `/api/progress/:courseId` | Get user progress |

### Chat History
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/chat-history/:courseId` | Chat history (dosen only) |
| POST | `/api/chat-history` | Save chat message |
| POST | `/api/chat-history/:id/verify` | Verify chat (dosen only) |

**Full documentation:** [API_DOCUMENTATION.md](API_DOCUMENTATION.md)

---

## 👥 User Roles

### Mahasiswa (Student)
- ✅ View semua courses
- ✅ Access materials per minggu
- ✅ Track progress (checkbox per minggu)
- ✅ Chat dengan Sevi AI
- ✅ Submit feedback
- ✅ Toggle dark/light mode

### Dosen (Lecturer)
- ✅ View semua courses
- ✅ **Add materials** (PDF/PPT/Link)
- ✅ **Delete materials**
- ✅ **View chat history** (all students)
- ✅ **Verify chatbot answers**
- ✅ Give feedback to students
- ✅ Toggle dark/light mode

---

## 🧪 Testing

### Test Connection
```bash
node test-connection.js
```

### Test Login Flow
1. Open http://localhost:3000
2. Click "Sign Up" tab
3. Fill form & create account
4. Login dengan akun baru
5. Should redirect to dashboard

### Test Material Upload (Dosen)
1. Login as `dosen_001` / `password123`
2. Go to Manajemen Materi tab
3. Fill form & Add material
4. Should appear in list

---

## 🚀 Deployment

### Option 1: Heroku
```bash
heroku create sevi-ai
heroku config:set DB_HOST=abc.a.aivencloud.com
# ... set all env vars
git push heroku main
```

### Option 2: Railway.app
1. Connect GitHub repo
2. Add MySQL service
3. Deploy

---

## 🔒 Security Checklist

- ✅ Password hashing: bcryptjs (10 salt rounds)
- ✅ Session security: HTTPOnly cookies, 24-hour expiry
- ✅ SQL injection prevention: Parameterized queries
- ✅ Authorization: Role-based middleware
- ✅ Input validation: Server-side validation
- ✅ Environment variables: Sensitive data in .env

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| **README.md** | This file - project overview |
| **README_SETUP.md** | Installation & setup steps |
| **SETUP_AIVEN.md** | Aiven.io cloud configuration |
| **API_DOCUMENTATION.md** | Complete API reference |
| **TROUBLESHOOTING.md** | Common issues & solutions |
| **FULLSTACK_INTEGRATION.md** | Architecture & integration |

---

## 🆘 Support

- 📖 Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
- 💬 Check [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- ⚙️ Check [README_SETUP.md](README_SETUP.md)
- ☁️ Check [SETUP_AIVEN.md](SETUP_AIVEN.md)

---

**Status**: ✅ Production-Ready
**Version**: 1.0.0

🎉 **Ready to get started?** → [README_SETUP.md](README_SETUP.md)