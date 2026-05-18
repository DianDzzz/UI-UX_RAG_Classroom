# Sevi AI - Platform Pembelajaran Berbasis AI

Platform manajemen pembelajaran berbasis AI dengan arsitektur Full-Stack menggunakan Node.js, Express, MySQL, dan Frontend HTML/CSS/JavaScript.

## 📋 Struktur Folder

```
UI-UX_RAG_Classroom/
├── package.json              # Dependencies & scripts
├── server.js                 # Backend utama (Express)
├── .env.example             # Template environment variables
├── database/
│   └── schema.sql           # Database schema
└── public/
    └── index.html           # Frontend (HTML/CSS/JS)
```

## 🚀 Installation & Setup

### 1. Prerequisites
- Node.js (v14 atau lebih tinggi)
- MySQL Server
- npm atau yarn

### 2. Clone/Setup Repository
```bash
cd UI-UX_RAG_Classroom
npm install
```

### 3. Database Setup

#### a. Buat Database
Buka MySQL client dan jalankan:
```bash
mysql -u root -p < database/schema.sql
```

Atau import melalui GUI (phpMyAdmin, MySQL Workbench, dll).

#### b. Verify Database
```bash
mysql -u root -p
USE sevi_ai_db;
SHOW TABLES;
```

### 4. Konfigurasi Environment
```bash
# Copy template env
cp .env.example .env

# Edit .env dengan konfigurasi lokal Anda:
```

**Isi .env:**
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=       # Kosongkan jika tidak ada password
DB_NAME=sevi_ai_db
DB_PORT=3306

PORT=3000
NODE_ENV=development
SESSION_SECRET=your-secret-key-change-this
```

### 5. Install Dependencies
```bash
npm install
```

**Packages yang akan diinstall:**
- `express` - Web framework
- `mysql2` - MySQL driver
- `express-session` - Session management
- `bcryptjs` - Password hashing
- `dotenv` - Environment variable loader
- `cors` - CORS middleware
- `nodemon` - Dev auto-reload (optional)

### 6. Jalankan Server

**Development Mode (dengan auto-reload):**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

Server akan berjalan di: **http://localhost:3000**

## 📊 Database Schema

### Tabel Users
- `id` - Primary key
- `username` - Unique username
- `email` - Email (optional)
- `password_hash` - Hashed password (bcryptjs)
- `role` - 'mahasiswa' atau 'dosen'
- `created_at`, `updated_at` - Timestamps

### Tabel Courses
- `id` - Primary key
- `code` - Unique course code (KKA, Dasprog, etc)
- `name` - Course name
- `description` - Course description
- `sks` - Credit hours

### Tabel Materials
- `id` - Primary key
- `course_id` - Foreign key to courses
- `minggu_ke` - Week (1-16)
- `judul` - Material title
- `jenis_file` - 'pdf', 'ppt', 'link'
- `link_atau_file` - URL or file path
- `created_by` - User ID who created
- `created_at`, `updated_at` - Timestamps

### Tabel Progress
- `id` - Primary key
- `user_id` - Foreign key to users
- `course_id` - Foreign key to courses
- `minggu_ke` - Week number
- `is_completed` - Boolean progress flag
- Unique constraint: user + course + week

### Tabel Chat_History
- `id` - Primary key
- `user_id` - Foreign key to users
- `course_id` - Foreign key to courses
- `pertanyaan` - User question
- `jawaban` - AI answer
- `is_verified` - Verification status
- `verified_by` - Dosen verifier
- `feedback` - Feedback text
- `created_at` - Timestamp

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Sign up
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/session` - Check current session

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:courseId` - Get course detail

### Materials
- `GET /api/materials/:courseId` - Get all materials
- `GET /api/materials/:courseId/:mingguke` - Get materials by week
- `POST /api/materials` - Add material (Dosen only)
- `DELETE /api/materials/:materialId` - Delete material (Dosen only)

### Progress
- `POST /api/progress` - Update progress
- `GET /api/progress/:courseId` - Get user progress

### Chat History
- `GET /api/chat-history/:courseId` - Get chat history (Dosen only)
- `POST /api/chat-history` - Save chat message
- `POST /api/chat-history/:chatId/verify` - Verify chat (Dosen only)

## 👥 User Roles & Permissions

### Mahasiswa (Student)
✓ View courses list
✓ View course materials (16 minggu)
✓ Check/uncheck weekly progress
✓ Chat dengan Sevi AI
✓ Submit feedback

### Dosen (Lecturer)
✓ View courses
✓ Add/delete materials per week
✓ View chat history
✓ Verify chatbot answers
✓ Manage validation

## 🔐 Security Features

1. **Password Hashing**
   - Menggunakan bcryptjs dengan salt rounds 10
   - Password tidak disimpan dalam plaintext

2. **Session Management**
   - Express-session dengan secure cookies
   - 24-hour session expiry
   - HTTPOnly flag untuk security

3. **Role-Based Access Control**
   - Middleware `isAuthenticated` untuk protected routes
   - Middleware `isDosen` untuk dosen-only routes
   - Database constraints pada resource ownership

4. **Input Validation**
   - Server-side validation pada semua endpoints
   - SQL Injection prevention via parameterized queries

## 🧪 Testing Credentials

### Test User 1 (Mahasiswa)
```
Username: student_001
Password: password123
Role: mahasiswa
```

### Test User 2 (Dosen)
```
Username: dosen_001
Password: password123
Role: dosen
```

Anda juga bisa membuat user baru melalui Sign Up di halaman login.

## 🌓 Theme Features

- **Dark Mode** (Default) - Charcoal/Black theme untuk mata malam
- **Light Mode** - Bright/White theme untuk siang hari
- Theme preference tersimpan di localStorage

Toggle theme dengan klik icon 🌙/☀️ di navbar.

## 📝 Frontend Fitur

1. **Responsive Design** - Mobile-friendly UI
2. **Dynamic Material Loading** - Real-time fetch dari database
3. **Session Persistence** - Tidak logout saat refresh halaman
4. **Multiple Weeks Open** - Bisa buka accordion minggu multiple sekaligus
5. **Smart Checkbox** - Klik checkbox tidak membuka accordion
6. **Chat Coverage Display** - Tampilkan minggu mana yang dipilih di chat header

## 🐛 Troubleshooting

### Port 3000 sudah terpakai
```bash
# Change PORT in .env atau gunakan port lain:
PORT=3001 npm start
```

### Database connection error
```
Error: connect ECONNREFUSED 127.0.0.1:3306

# Solusi:
1. Pastikan MySQL server running
2. Check DB credentials di .env
3. Verify database sudah di-create
```

### Session tidak persisten
- Clear browser cache/cookies
- Pastikan cookies di-enable di browser
- Check SESSION_SECRET di .env

## 📞 Support & Documentation

- Database queries menggunakan `mysql2/promise` untuk async/await
- Session management via `express-session`
- Password security via `bcryptjs`
- Frontend fetch() untuk async API calls

## 🔄 Workflow Development

1. Backend API development di `server.js`
2. Frontend integration di `public/index.html`
3. Database schema updates di `database/schema.sql`
4. Environment configuration di `.env`

---

**Last Updated:** May 2024
**Version:** 1.0.0
**Status:** Production Ready
