# 📖 Sevi AI API Documentation

## Base URL
```
http://localhost:3000/api
```

## 🔐 Authentication Endpoints

### Register / Sign Up
**POST** `/auth/register`

**Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "mahasiswa"
}
```

**Response (Success - 201):**
```json
{
  "success": true,
  "message": "Pendaftaran berhasil. Silakan login.",
  "userId": 1
}
```

**Response (Error - 409):**
```json
{
  "success": false,
  "message": "Username sudah terdaftar"
}
```

---

### Login
**POST** `/auth/login`

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "password123",
  "role": "mahasiswa"
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Login berhasil",
  "user": {
    "id": 1,
    "username": "john_doe",
    "role": "mahasiswa"
  }
}
```

**Response (Error - 401):**
```json
{
  "success": false,
  "message": "Password salah"
}
```

**Note:** Sets secure session cookie automatically

---

### Logout
**POST** `/auth/logout`

**Request Body:** (empty)

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Logout berhasil"
}
```

---

### Check Session
**GET** `/auth/session`

**Request:** No body required

**Response (Authenticated - 200):**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "username": "john_doe",
    "role": "mahasiswa"
  }
}
```

**Response (Not Authenticated - 200):**
```json
{
  "success": false,
  "message": "Tidak ada sesi aktif"
}
```

---

## 📚 Course Endpoints

### Get All Courses
**GET** `/courses`

**Authentication:** Not required

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "code": "KKA",
      "name": "Konsep Kecerdasan Artificial",
      "description": "Mata kuliah ini...",
      "sks": 3,
      "created_at": "2024-05-18T10:00:00Z"
    },
    {
      "id": 2,
      "code": "Dasprog",
      "name": "Dasar Pemrograman",
      "description": "...",
      "sks": 4,
      "created_at": "2024-05-18T10:00:00Z"
    }
  ]
}
```

---

### Get Course Detail
**GET** `/courses/:courseId`

**Authentication:** Not required

**Parameters:**
- `courseId` (path, required): Course ID (integer)

**Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "code": "KKA",
    "name": "Konsep Kecerdasan Artificial",
    "description": "Mata kuliah ini dirancang untuk...",
    "sks": 3,
    "created_at": "2024-05-18T10:00:00Z"
  }
}
```

**Response (Not Found - 404):**
```json
{
  "success": false,
  "message": "Mata kuliah tidak ditemukan"
}
```

---

## 📄 Materials Endpoints

### Get Materials by Week
**GET** `/materials/:courseId/:mingguke`

**Authentication:** Not required

**Parameters:**
- `courseId` (path, required): Course ID
- `mingguke` (path, required): Week number (1-16)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "judul": "Pengenalan AI",
      "jenis_file": "pdf",
      "link_atau_file": "https://example.com/ai-intro.pdf",
      "minggu_ke": 1,
      "created_at": "2024-05-18T10:00:00Z"
    },
    {
      "id": 2,
      "judul": "Video Tutorial",
      "jenis_file": "link",
      "link_atau_file": "https://youtube.com/...",
      "minggu_ke": 1,
      "created_at": "2024-05-18T10:05:00Z"
    }
  ]
}
```

---

### Get All Materials for Course
**GET** `/materials/:courseId`

**Authentication:** Not required

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "judul": "Pengenalan AI",
      "jenis_file": "pdf",
      "link_atau_file": "...",
      "minggu_ke": 1,
      "created_at": "2024-05-18T10:00:00Z"
    },
    {
      "id": 3,
      "judul": "Machine Learning Basics",
      "jenis_file": "ppt",
      "link_atau_file": "...",
      "minggu_ke": 2,
      "created_at": "2024-05-18T10:30:00Z"
    }
  ]
}
```

---

### Add Material (Dosen Only)
**POST** `/materials`

**Authentication:** Required (dosen role)

**Request Body:**
```json
{
  "courseId": 1,
  "mingguke": 1,
  "judul": "Pengenalan AI",
  "jenisfile": "pdf",
  "linkfile": "https://example.com/ai-intro.pdf"
}
```

**Response (Success - 201):**
```json
{
  "success": true,
  "message": "Materi berhasil ditambahkan",
  "materialId": 5
}
```

**Response (Unauthorized - 401):**
```json
{
  "success": false,
  "message": "Silakan login terlebih dahulu"
}
```

**Response (Forbidden - 403):**
```json
{
  "success": false,
  "message": "Akses ditolak. Hanya dosen yang dapat melakukan aksi ini."
}
```

---

### Delete Material (Dosen Only)
**DELETE** `/materials/:materialId`

**Authentication:** Required (dosen role)

**Parameters:**
- `materialId` (path, required): Material ID

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Materi berhasil dihapus"
}
```

**Response (Forbidden - 403):**
```json
{
  "success": false,
  "message": "Anda tidak memiliki hak untuk menghapus materi ini"
}
```

---

## 📊 Progress Endpoints

### Update Progress
**POST** `/progress`

**Authentication:** Required

**Request Body:**
```json
{
  "courseId": 1,
  "mingguke": 1
}
```

**Response:**
```json
{
  "success": true,
  "message": "Progress berhasil diperbarui"
}
```

---

### Get User Progress
**GET** `/progress/:courseId`

**Authentication:** Required

**Parameters:**
- `courseId` (path, required): Course ID

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "minggu_ke": 1,
      "is_completed": true
    },
    {
      "minggu_ke": 2,
      "is_completed": true
    },
    {
      "minggu_ke": 3,
      "is_completed": false
    }
  ]
}
```

---

## 💬 Chat History Endpoints

### Get Chat History (Dosen Only)
**GET** `/chat-history/:courseId`

**Authentication:** Required (dosen role)

**Parameters:**
- `courseId` (path, required): Course ID

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "user_id": 5,
      "pertanyaan": "Apa itu neural network?",
      "jawaban": "Neural network adalah...",
      "is_verified": true,
      "minggu_ke": 1,
      "created_at": "2024-05-18T14:30:00Z"
    },
    {
      "id": 2,
      "user_id": 6,
      "pertanyaan": "Jelaskan backpropagation",
      "jawaban": "Backpropagation adalah...",
      "is_verified": false,
      "minggu_ke": 2,
      "created_at": "2024-05-18T15:00:00Z"
    }
  ]
}
```

---

### Save Chat Message
**POST** `/chat-history`

**Authentication:** Required

**Request Body:**
```json
{
  "courseId": 1,
  "pertanyaan": "Apa perbedaan supervised dan unsupervised learning?",
  "jawaban": "Supervised learning adalah...",
  "mingguke": 1
}
```

**Response:**
```json
{
  "success": true,
  "message": "Chat tersimpan",
  "chatId": 5
}
```

---

### Verify Chat Answer (Dosen Only)
**POST** `/chat-history/:chatId/verify`

**Authentication:** Required (dosen role)

**Parameters:**
- `chatId` (path, required): Chat ID

**Request Body:**
```json
{
  "is_verified": true,
  "feedback": "Jawaban sudah tepat dan lengkap"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Verifikasi berhasil disimpan"
}
```

---

## 🔑 Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Not authenticated |
| 403 | Forbidden | Authenticated but not authorized |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource already exists |
| 500 | Server Error | Internal server error |

---

## 🔑 Request Headers

All API requests should include:
```
Content-Type: application/json
```

Session cookies akan automatically di-set dan di-send oleh browser.

---

## ⚡ Rate Limiting

Currently no rate limiting. For production, consider implementing rate limiting middleware.

---

## 🧪 Example Usage with cURL

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "password123",
    "role": "mahasiswa"
  }' \
  -c cookies.txt
```

### Get Courses
```bash
curl http://localhost:3000/api/courses
```

### Get Materials
```bash
curl http://localhost:3000/api/materials/1/1
```

### Add Material (with session)
```bash
curl -X POST http://localhost:3000/api/materials \
  -H "Content-Type: application/json" \
  -d '{
    "courseId": 1,
    "mingguke": 1,
    "judul": "Test Material",
    "jenisfile": "pdf",
    "linkfile": "https://example.com/test.pdf"
  }' \
  -b cookies.txt
```

---

## 📝 Request Validation Rules

### Username
- Required
- Unique in database
- Cannot be empty

### Password
- Required
- Minimum 6 characters
- Hashed with bcryptjs before storage

### Email
- Optional
- Valid email format recommended

### Role
- Required
- Must be: `mahasiswa` atau `dosen`

### minggu_ke (Week)
- Required for materials
- Must be integer 1-16

### jenis_file (File Type)
- Required
- Must be: `pdf`, `ppt`, atau `link`

---

## 🔐 Security Considerations

1. Always use HTTPS in production
2. Set strong SESSION_SECRET
3. Use environment variables for sensitive data
4. Implement rate limiting
5. Add input sanitization
6. Use CORS carefully in production
7. Implement request logging

---

**API Documentation Version:** 1.0.0
**Last Updated:** May 2024
