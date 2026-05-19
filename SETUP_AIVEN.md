# 🚀 Sevi AI - Setup dengan Aiven.io Cloud MySQL

Panduan lengkap setup Sevi AI Full-Stack menggunakan cloud database Aiven.io.

## 📋 Prerequisites

- [Node.js](https://nodejs.org/) v14+
- npm atau yarn
- [Aiven.io Account](https://aiven.io/) (free tier tersedia)
- Terminal/PowerShell

## 🔧 Step 1: Setup Aiven.io Cloud MySQL

### 1.1 Buat Account Aiven.io
1. Buka https://aiven.io
2. Sign up atau login
3. Verify email Anda

### 1.2 Buat Service MySQL Baru
1. Di dashboard Aiven, klik **"Create Service"**
2. Pilih **Service Type: MySQL**
3. Konfigurasi:
   - **Cloud**: Pilih region terdekat (misal: AWS Singapore)
   - **Plan**: Pilih "Business-4" atau lebih tinggi untuk production
   - **Service Name**: `sevi-ai-db` (atau nama lain)
   - **Advanced settings**: Default OK

4. Klik **"Create Service"** dan tunggu ~5 menit

### 1.3 Ambil Connection Details
Setelah service ready, buka tab **"Connection Info"**:

```
Host: abc123.a.aivencloud.com
Port: 12345
Username: avnadmin
Password: your_secure_password_here
Database: defaultdb
```

Catat semua informasi ini - akan digunakan di .env

### 1.4 Tambah Database (optional)
Jika ingin database terpisah:
1. Buka **"Databases"** tab
2. Klik **"Create Database"**
3. Nama: `sevi_ai_db`
4. Klik **Create**

Atau biarkan `defaultdb`, akan ter-create otomatis oleh app.

## 📦 Step 2: Setup Node.js Project

### 2.1 Install Dependencies
```bash
cd UI-UX_RAG_Classroom
npm install
```

Dependencies yang akan diinstall:
- ✅ express - Web framework
- ✅ mysql2 - MySQL driver
- ✅ express-session - Session management
- ✅ bcryptjs - Password hashing
- ✅ dotenv - Environment config
- ✅ cors - CORS middleware
- ✅ nodemon - Dev auto-reload (optional)

### 2.2 Setup .env File
```bash
cp .env.example .env
```

Edit file `.env` dengan credentials Aiven:

```env
# Aiven MySQL Cloud
DB_HOST=your-service.a.aivencloud.com
DB_PORT=12345
DB_USER=avnadmin
DB_PASSWORD=your_secure_password
DB_NAME=sevi_ai_db

# Server
PORT=3000
NODE_ENV=development

# Session
SESSION_SECRET=your-secret-key-generate-random-string-here
```

**Penting:** 
- Jangan share .env file
- Sudah ada di .gitignore
- Untuk production, gunakan SESSION_SECRET yang random dan panjang

## 🚀 Step 3: Jalankan Server

### 3.1 Start Development Server
```bash
npm run dev
```

**Output yang benar:**
```
🔄 Checking and creating database tables...
✅ Table users ready
✅ Table courses ready
✅ Table materials ready
✅ Table progress ready
✅ Table chat_history ready
✅ Database initialization complete!

🚀 Sevi AI Server berjalan di http://localhost:3000
📊 Database: sevi_ai_db
🌐 Host: your-service.a.aivencloud.com:12345

✨ Server siap menerima request!
```

### 3.2 Verify Server Running
Buka browser: **http://localhost:3000**

Anda harus melihat login page Sevi AI.

## ✅ Step 4: Test Aplikasi

### 4.1 Test Login
1. Klik **Sign Up** (di tab Login)
2. Isi form:
   - Username: `student_test`
   - Email: `student@test.com`
   - Password: `test123456`
   - Role: **Mahasiswa**
3. Klik **Sign Up**

Expected: "Pendaftaran berhasil. Silakan login."

### 4.2 Test Login Dosen
1. Klik tab **Login**
2. Isi form:
   - Username: `dosen_001`
   - Password: `password123`
   - Role: **Dosen**
3. Klik **Login**

Expected: Dashboard dosen dengan materials management

### 4.3 Verify Database
Buka Aiven dashboard → **"Database"** → Check tables exist:
- users
- courses
- materials
- progress
- chat_history

## 🔍 Monitoring & Troubleshooting

### Monitoring di Aiven Dashboard
1. **Metrics**: Monitor CPU, Memory, Disk usage
2. **Logs**: View application errors
3. **Performance**: Check query performance

### Common Issues

**Issue: Connection timeout**
```
Error: connect ETIMEDOUT
```

**Solusi:**
1. Verify DB_HOST benar (copy exact dari Aiven)
2. Check DB_PORT sesuai
3. Pastikan IP firewall tidak block (Aiven biasanya allow all)
4. Test koneksi manual:
```bash
mysql -h your-service.a.aivencloud.com -u avnadmin -p
```

**Issue: "Access denied for user"**
```
ER_ACCESS_DENIED_FOR_USER
```

**Solusi:**
1. Verify username & password di .env
2. Copy-paste exact dari Aiven connection info
3. Catat: password mungkin punya special characters, jangan copy pastekan salah

**Issue: "Unknown database"**
```
ER_BAD_DB_NAME
```

**Solusi:**
1. Database belum dibuat, buat di Aiven dashboard
2. Atau gunakan default database `defaultdb`
3. Update DB_NAME di .env

## 🛡️ Security Best Practices

### For Development
- ✅ Gunakan .env file
- ✅ Jangan commit .env ke git
- ✅ Gunakan password kuat di Aiven
- ✅ Test dengan localhost dulu

### For Production
- ✅ Gunakan SESSION_SECRET yang panjang & random
- ✅ Set NODE_ENV=production
- ✅ Enable HTTPS (set secure: true di session cookie)
- ✅ Implement rate limiting
- ✅ Add input validation
- ✅ Monitor server logs
- ✅ Regular database backups (Aiven handle ini)

## 📊 Database Auto-Migration

Server.js otomatis membuat tabel saat startup:
```
CREATE TABLE IF NOT EXISTS users (...)
CREATE TABLE IF NOT EXISTS courses (...)
CREATE TABLE IF NOT EXISTS materials (...)
CREATE TABLE IF NOT EXISTS progress (...)
CREATE TABLE IF NOT EXISTS chat_history (...)
```

Seeding data otomatis jika tabel kosong:
- 4 Courses (KKA, Dasprog, Strukdat, SBD)
- 2 Test Users (mahasiswa_001, dosen_001)

## 🚀 Production Deployment

### Option 1: Heroku
```bash
# Create Heroku app
heroku create sevi-ai-app

# Set environment variables
heroku config:set DB_HOST=your.a.aivencloud.com
heroku config:set DB_PORT=12345
heroku config:set DB_USER=avnadmin
heroku config:set DB_PASSWORD=...
heroku config:set DB_NAME=sevi_ai_db
heroku config:set SESSION_SECRET=... (generate random)

# Deploy
git push heroku main
```

### Option 2: Railway.app
1. Connect GitHub repo
2. Add MySQL service
3. Set environment variables
4. Deploy

### Option 3: Docker + AWS/GCP/Azure
```dockerfile
FROM node:16
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

## 📚 Dokumentasi Lengkap

- [README_SETUP.md](README_SETUP.md) - Setup guide umum
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md) - API reference
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Troubleshooting guide

## 🆘 Need Help?

### Debug Terminal Output
```bash
# Verbose logging
DEBUG=* npm run dev

# Check connection
node -e "require('mysql2/promise').createPool({host:'...',user:'avnadmin',...}).getConnection().then(c=>{console.log('OK');process.exit()})"
```

### Check Aiven Logs
1. Buka Aiven dashboard
2. Service → Logs
3. Look for error messages

### Community
- [Aiven Docs](https://docs.aiven.io/)
- [Express Docs](https://expressjs.com/)
- [MySQL Docs](https://dev.mysql.com/doc/)

---

**Happy coding with Sevi AI!** 🎉
