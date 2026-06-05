# 🚀 RAG Classroom - Phase 4 Setup Guide

## Prerequisites
- **Node.js** (v14+) and **npm** installed globally
- Windows PowerShell or Command Prompt

## Quick Start

### Step 1: Navigate to Project Directory
```powershell
cd "c:\Users\hadid\OneDrive\Documents\1 VScode\Python\1 Riset\RAG-ChatBot\TestingFile\UI-UX_RAG_Classroom"
```

### Step 2: Install Dependencies
```powershell
npm install
```

This will install:
- **express** - Web framework
- **dotenv** - Environment variables
- And other required packages from package.json

### Step 3: Start the Server
```powershell
npm start
```

Or directly:
```powershell
node server.js
```

### Step 4: Open in Browser
Navigate to: **http://localhost:3000**

---

## 📋 What Happens on First Run

1. **database.json** is auto-created with seed data:
   - 4 courses: KKA, Dasprog, Strukdat, SBD
   - Sample weeks for each course
   - Nested materials array structure

2. **storage/** directory is created with structure:
   - `/storage/kka/minggu_1/`
   - `/storage/dasprog/minggu_1/`
   - `/storage/strukdat/minggu_1/`
   - `/storage/sbd/minggu_1/`

3. **Server listens on port 3000** and serves:
   - Static files from `/public/`
   - REST API endpoints at `/api/*`

---

## 🎯 Testing the Application

### Welcome Page
- http://localhost:3000 → index.html
- Two buttons: "Masuk sebagai Mahasiswa" or "Masuk sebagai Dosen"

### Mahasiswa (Student)
- View all courses
- Click course → See detail with weeks and materials
- Check weeks for RAG summary
- Logout → Back to welcome

### Dosen (Teacher)
- View all courses
- **Tambah Mata Kuliah** → Create new course
- **Tambah Minggu** → Add weeks (unlimited)
- **Tambah Materi** → Add materials to weeks
- Delete weeks or materials
- Validation checkbox for RAG responses

---

## 🔧 Troubleshooting

### Port 3000 Already in Use
Change in .env file:
```
PORT=3001
```

### Database Corruption
Delete `database.json` and restart - it will reinitialize with seed data

### Modules Not Found
Try:
```powershell
npm install --force
```

### CORS Issues
Not applicable - using localhost with static files

---

## 📚 API Endpoints

### GET /api/courses
Returns all courses with nested weeks and materials

### POST /api/courses
Body: `{code, name, description, sks}`
Creates new course and storage directory

### POST /api/courses/:courseId/weeks
Body: `{topic}`
Creates new week, auto-creates minggu_x folder

### POST /api/courses/:courseId/weeks/:weekId/materials
Body: `{title, fileType, fileLink}`
Adds material to specific week

### DELETE /api/courses/:courseId/weeks/:weekId
Removes entire week and folder

### DELETE /api/materials/:materialId
Removes specific material

---

## 📦 Project Structure

```
UI-UX_RAG_Classroom/
├── public/
│   ├── index.html          (Welcome page)
│   ├── mahasiswa.html      (Student dashboard)
│   ├── dosen.html          (Teacher dashboard)
│   └── welcome.html        (Backup welcome)
├── server.js               (Express backend - 43KB)
├── database.json           (Auto-created)
├── storage/                (Auto-created)
├── package.json            (Dependencies)
├── .env                    (Config)
└── README.md              (This file)
```

---

## ✅ Features Implemented

✅ Multi-page architecture (index, mahasiswa, dosen)
✅ JSON database persistence
✅ Auto-directory creation
✅ Course CRUD operations
✅ Dynamic weeks (no 16-week limit)
✅ Material management
✅ Bootstrap 5 responsive design
✅ Dark mode theme
✅ All API endpoints

## ⏳ Pending Features

⏳ RAG Chatbot integration
⏳ User authentication
⏳ File upload functionality
⏳ Real-time notifications
⏳ Validation system integration

---

## 💡 Notes

- All data is stored in `database.json` (local file)
- No cloud dependencies (MySQL removed)
- Storage folders auto-created when courses/weeks added
- Complete separation: Mahasiswa/Dosen pages
- Bootstrap 5 for consistency
- Ready for production testing

---

**Questions? Check server.js line 1-50 for configuration options.**
