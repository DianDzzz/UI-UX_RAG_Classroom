# 🆘 Troubleshooting Guide

## 🔴 Common Issues & Solutions

### 1. Port 3000 Already in Use

**Error:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solutions:**

**Option A: Change the port**
```bash
# Edit .env file:
PORT=3001

# Then run:
npm start
```

**Option B: Kill existing process**

On Windows (PowerShell):
```powershell
netstat -ano | findstr :3000
taskkill /PID [PID] /F
```

On Mac/Linux:
```bash
lsof -i :3000
kill -9 [PID]
```

---

### 2. MySQL Connection Failed

**Error:**
```
Error: connect ECONNREFUSED 127.0.0.1:3306
ER_ACCESS_DENIED_FOR_USER
```

**Solutions:**

**a) MySQL server not running**
```bash
# Windows - start MySQL
net start MySQL80

# Mac - using Homebrew
brew services start mysql

# Linux - using systemctl
sudo systemctl start mysql
```

**b) Wrong credentials in .env**
```bash
# Verify your .env file:
DB_HOST=localhost      # or your MySQL host
DB_USER=root           # your MySQL username
DB_PASSWORD=           # your MySQL password (empty if none)
DB_NAME=sevi_ai_db
DB_PORT=3306
```

**c) Database doesn't exist**
```bash
# Create database manually:
mysql -u root -p

# In MySQL prompt:
CREATE DATABASE sevi_ai_db;
USE sevi_ai_db;
```

**d) Test MySQL connection**
```bash
# Try connecting directly:
mysql -h localhost -u root -p sevi_ai_db

# If this works, issue is in Node.js code
# Check if schema was imported correctly:
SHOW TABLES;
```

---

### 3. Database Schema Not Imported

**Error:**
```
Table 'sevi_ai_db.users' doesn't exist
```

**Solution:**

**Option A: Command line**
```bash
mysql -u root -p sevi_ai_db < database/schema.sql
```

**Option B: MySQL Workbench**
1. Open MySQL Workbench
2. File → Open SQL Script
3. Select `database/schema.sql`
4. Click lightning bolt to execute

**Option C: MySQL client**
```bash
mysql -u root -p
USE sevi_ai_db;
source /path/to/database/schema.sql;
```

**Verify:**
```bash
mysql -u root -p sevi_ai_db -e "SHOW TABLES;"
```

Should show: `users`, `courses`, `materials`, `progress`, `chat_history`

---

### 4. Dependencies Not Installed

**Error:**
```
Cannot find module 'express'
Cannot find module 'mysql2'
```

**Solution:**
```bash
# Clean install
rm -rf node_modules
rm package-lock.json

# Reinstall
npm install

# Verify
npm list
```

**Check installed packages:**
```bash
npm list --depth=0
```

---

### 5. Session Not Persisting

**Error:** User logged out after page refresh

**Solutions:**

**a) Cookies not enabled**
- Check browser settings
- Enable cookies for localhost
- Try private/incognito mode

**b) SESSION_SECRET not set**
```bash
# Edit .env:
SESSION_SECRET=your-super-secret-key-change-this
```

**c) Browser cache issue**
```javascript
// In browser console:
localStorage.clear()
sessionStorage.clear()

// Then hard refresh:
Ctrl+Shift+R (or Cmd+Shift+R on Mac)
```

**d) Check server.js session config**
```javascript
// Should have:
app.use(session({
  secret: process.env.SESSION_SECRET,
  cookie: {
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000  // 24 hours
  }
}));
```

---

### 6. .env File Issues

**Error:** Cannot find .env, or environment variables undefined

**Solutions:**

**a) Create .env from template**
```bash
cp .env.example .env
```

**b) Edit .env with correct values**
```bash
# Use any text editor:
# Windows: Notepad, VS Code, etc.
# Mac/Linux: nano, vim, VS Code, etc.

nano .env
```

**c) Verify .env is in root directory**
```bash
# Should be at:
UI-UX_RAG_Classroom/.env
```

**d) Restart server after .env change**
```bash
# Stop current server (Ctrl+C)
# Restart:
npm start
```

---

### 7. Frontend Can't Connect to Backend

**Error:**
```
Fetch failed
Network error
CORS error
```

**Solutions:**

**a) Server not running**
```bash
# Start server:
npm start

# Check console for:
# "Server running on http://localhost:3000"
```

**b) Check API URL in frontend**
```javascript
// public/index.html should have:
const API_BASE_URL = 'http://localhost:3000/api';

// Or use relative paths:
const apiUrl = `/api/auth/login`;
```

**c) CORS issue**
```bash
# server.js should have CORS configured:
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

**d) Check fetch in browser console**
```javascript
// Try manual fetch:
fetch('http://localhost:3000/api/courses')
  .then(r => r.json())
  .then(d => console.log(d))
  .catch(e => console.error(e))
```

---

### 8. Login/Register Not Working

**Error:** "Invalid credentials" or "Username already exists"

**Solutions:**

**a) User doesn't exist**
```bash
# Check database:
mysql -u root -p sevi_ai_db
SELECT * FROM users;
```

**b) Password incorrect**
- Remember passwords are hashed
- Try test account: `mahasiswa_001` / `password123`

**c) Username already taken**
- Use different username in Sign Up
- Or delete user from database

**d) Hash mismatch**
```javascript
// server.js should use bcryptjs:
const hashedPassword = await bcrypt.hash(password, 10);

// Not plain password
```

**e) Role validation**
- Make sure role is exactly: `mahasiswa` or `dosen`
- Case-sensitive

---

### 9. Material Upload/Delete Not Working

**Error:** "Access denied" or material not saved

**Solutions:**

**a) Not logged in**
- Login first
- Check session with: `/api/auth/session`

**b) Not a Dosen**
- Only dosen can add/delete materials
- Use dosen account: `dosen_001` / `password123`

**c) Material not in database**
```bash
# Check:
mysql -u root -p sevi_ai_db
SELECT * FROM materials;
```

**d) Foreign key constraint**
```bash
# Verify course exists:
SELECT * FROM courses WHERE id = 1;
```

---

### 10. Theme Not Switching

**Error:** Dark/light mode toggle not working

**Solutions:**

**a) localStorage blocked**
- Check browser settings
- Try private mode to test

**b) CSS variables not applied**
```javascript
// Check browser DevTools:
// Elements → Styles → :root variables

// Should show:
// --bg-primary: #1e1e24 (dark) or #f5f5f5 (light)
// --text-primary: #ffffff (dark) or #333333 (light)
```

**c) Clear browser storage**
```javascript
localStorage.clear()
location.reload()
```

---

### 11. Accordion Weeks Not Opening

**Error:** Only one week can open at a time

**Solutions:**

**a) Check HTML**
- Ensure `data-bs-parent` is REMOVED
- Should be individual accordion items

```html
<!-- WRONG -->
<div class="accordion" id="accordionWeeks">
  ...
</div>

<!-- RIGHT - no data-bs-parent -->
<div class="accordion-item">
  ...
</div>
```

**b) JavaScript issue**
```javascript
// Checkbox should have:
<input type="checkbox" onclick="event.stopPropagation()">
```

---

### 12. Chat Not Saving

**Error:** Chat messages disappear, history empty

**Solutions:**

**a) Database table empty**
```bash
# Check:
mysql -u root -p sevi_ai_db
SELECT * FROM chat_history;
```

**b) API not called**
```javascript
// Check browser Network tab:
// Look for POST /api/chat-history requests
```

**c) User not authenticated**
- Login required to save chat
- Check session status

---

## 🔍 Debugging Tips

### 1. Check Server Logs
```bash
# Terminal output shows:
# 1. Connection status
# 2. Request logs
# 3. Error messages
```

### 2. Browser DevTools

**Console Tab:**
```javascript
// Look for error messages
// Test API calls manually
```

**Network Tab:**
```
Watch API requests
Check response status
View response data
```

**Application Tab:**
```
Check localStorage for theme
Check Cookies for session
Check Cache
```

### 3. MySQL Logs

```bash
# Windows - find MySQL error log
cd "C:\ProgramData\MySQL\MySQL Server 8.0\Data"

# Check for error files
dir *.err
```

### 4. Node.js Debugging

Add logging to server.js:
```javascript
console.log('API call:', req.method, req.url);
console.log('Request body:', req.body);
console.log('Session user:', req.session.userId);
console.log('Database query:', sql);
console.log('Result:', result);
```

### 5. Test Database Connection

```bash
# Create test.js:
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'sevi_ai_db'
});

pool.getConnection()
  .then(conn => {
    console.log('✅ Connected!');
    conn.release();
  })
  .catch(err => console.error('❌ Error:', err));

# Run:
node test.js
```

---

## 📋 Verification Checklist

- [ ] Node.js installed (check: `node --version`)
- [ ] npm installed (check: `npm --version`)
- [ ] MySQL running (check: `mysql -u root -p`)
- [ ] .env file created and configured
- [ ] Dependencies installed (`npm list`)
- [ ] Database created (`SHOW DATABASES;`)
- [ ] Schema imported (`SHOW TABLES;`)
- [ ] Server starts without errors
- [ ] Frontend loads at localhost:3000
- [ ] Can login with test account
- [ ] Session persists after refresh
- [ ] Dark/light mode works
- [ ] Materials load correctly
- [ ] Chat saves to database

---

## 🆘 Still Having Issues?

### Check These Files:

1. **server.js** - Check for syntax errors
2. **.env** - Verify database credentials
3. **database/schema.sql** - Check tables exist
4. **public/index.html** - Check API URLs correct
5. **package.json** - Check dependencies listed

### Enable Debug Mode:

```bash
# Add to server.js after require statements:
if (process.env.DEBUG) {
  console.log('Debugging enabled');
}

# Run with:
DEBUG=true npm start
```

### Check System Resources:

```bash
# Disk space
df -h

# Memory
free -h  # Mac: vm_stat
ps aux | grep node
```

---

**Last Updated:** May 2024
**Version:** 1.0.0

Need more help? Check README_SETUP.md or API_DOCUMENTATION.md
