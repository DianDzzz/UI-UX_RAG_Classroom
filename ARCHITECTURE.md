# 🏗️ RAG Classroom - Phase 4 Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER (Client)                         │
│                                                                  │
│  ┌──────────────┐      ┌─────────────────┐      ┌────────────┐  │
│  │  index.html  │────→ │ mahasiswa.html  │      │ dosen.html │  │
│  │  (Welcome)   │      │   (Student)     │      │ (Teacher)  │  │
│  └──────────────┘      └─────────────────┘      └────────────┘  │
│         │                      │                      │         │
└─────────┼──────────────────────┼──────────────────────┼─────────┘
          │                      │                      │
          │  HTTP Requests with JSON                    │
          │  ├─ GET  /api/courses                       │
          │  ├─ POST /api/courses                       │
          │  ├─ POST /api/courses/:id/weeks            │
          │  ├─ POST /api/courses/:id/weeks/:id/mat    │
          │  ├─ DELETE /api/courses/:id/weeks/:id      │
          │  └─ DELETE /api/materials/:id              │
          │                      │                      │
┌─────────┴──────────────────────┴──────────────────────┴─────────┐
│               Node.js / Express.js (Backend)                    │
│                      localhost:3000                             │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  server.js (Express Application)                       │    │
│  │  ✓ Middleware: JSON parser, Static files              │    │
│  │  ✓ REST API routes with CRUD operations              │    │
│  │  ✓ Auto-create directories on POST requests          │    │
│  │  ✓ Database sync functions                           │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌────────────────────┐    ┌──────────────────────────────┐    │
│  │  database.json     │    │  /storage/                   │    │
│  │  (Local File DB)   │    │  ├─ /kka/                    │    │
│  │  ────────────────  │    │  │  ├─ minggu_1/             │    │
│  │  {                 │    │  │  ├─ minggu_2/             │    │
│  │   courses: [{      │    │  │  └─ minggu_3/             │    │
│  │     id,            │    │  ├─ /dasprog/                │    │
│  │     code,          │    │  │  ├─ minggu_1/             │    │
│  │     name,          │    │  │  └─ minggu_2/             │    │
│  │     weeks: [{      │    │  ├─ /strukdat/               │    │
│  │       weekId,      │    │  │  └─ minggu_1/             │    │
│  │       topic,       │    │  └─ /sbd/                    │    │
│  │       materials: []│    │     └─ minggu_1/             │    │
│  │     }]             │    │                              │    │
│  │   }]               │    │  (Auto-created when needed)  │    │
│  │  }                 │    │                              │    │
│  └────────────────────┘    └──────────────────────────────┘    │
│                                                                  │
│  Helper Functions:                                              │
│  ✓ readDatabase()          - Load database.json                │
│  ✓ writeDatabase()         - Save to database.json             │
│  ✓ generateId()            - Create unique IDs                 │
│  ✓ createCourseStorageDirectory()  - Make course folder        │
│  ✓ createWeekStorageDirectory()    - Make minggu_x folder      │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

## Page Flow Diagram

```
START
  │
  ↓
index.html (Welcome Page)
  │
  ├─→ [Masuk sbg Mahasiswa] ──→ mahasiswa.html
  │       │
  │       ├─→ Load Courses (GET /api/courses)
  │       │
  │       ├─→ Course Card Clicked
  │       │       │
  │       │       ├─→ Load Course Detail (GET /api/courses/:id)
  │       │       │
  │       │       ├─→ Display Weeks Accordion
  │       │       │
  │       │       ├─→ Select weeks with checkboxes
  │       │       │
  │       │       ├─→ [Check All] button
  │       │       │
  │       │       └─→ [Buka RAG Chatbot] (placeholder)
  │       │
  │       └─→ [Logout] ──→ back to index.html
  │
  └─→ [Masuk sbg Dosen] ──→ dosen.html
        │
        ├─→ Load Courses (GET /api/courses)
        │
        ├─→ [Tambah Mata Kuliah]
        │   │
        │   └─→ Modal 1: POST /api/courses
        │       ├─ Input: code, name, description, sks
        │       └─ Creates /storage/{code}/ folder
        │
        ├─→ Course Card Clicked
        │       │
        │       ├─→ Load Course Detail (GET /api/courses/:id)
        │       │
        │       ├─→ [Tambah Minggu]
        │       │   │
        │       │   └─→ Modal 2: POST /api/courses/:id/weeks
        │       │       ├─ Input: topic
        │       │       └─ Creates /storage/{code}/minggu_X/ folder
        │       │
        │       ├─→ [Tambah Materi]
        │       │   │
        │       │   └─→ Modal 3: POST /api/courses/:id/weeks/:id/materials
        │       │       ├─ Input: title, fileType, fileLink
        │       │       └─ Adds material to week
        │       │
        │       ├─→ Display Weeks Accordion
        │       │       │
        │       │       ├─→ Show Materials List
        │       │       │
        │       │       ├─→ [Delete] Material ──→ DELETE /api/materials/:id
        │       │       │
        │       │       └─→ [Delete] Week ──→ DELETE /api/courses/:id/weeks/:id
        │       │           └─ Removes folder from /storage/
        │       │
        │       ├─→ [Check All for Validation] checkbox
        │       │   └─ Tracks selected validations in Set
        │       │
        │       └─→ Back to Dashboard
        │
        └─→ [Logout] ──→ back to index.html
```

## Data Flow: Adding a Course (Example)

```
User clicks [Tambah Mata Kuliah]
        │
        ↓
Modal 1 opens with form
        │
        ├─ Code: "KKA"
        ├─ Name: "Konsep Kecerdasan Artificial"
        ├─ Description: "Pengenalan AI"
        └─ SKS: 3
        │
        ↓
[Tambah] button clicked
        │
        ↓
saveTambahMataKuliah() function
        │
        ├─→ Fetch POST /api/courses
        │   ├─ Headers: Content-Type: application/json
        │   └─ Body: {code, name, description, sks}
        │
        ↓ (Backend)
        │
        ├─→ POST /api/courses
        │   │
        │   ├─→ Validate input
        │   │
        │   ├─→ Generate courseId (unique)
        │   │
        │   ├─→ Create course object with empty weeks[]
        │   │
        │   ├─→ createCourseStorageDirectory('kka')
        │   │   └─→ fs.mkdirSync('/storage/kka/')
        │   │
        │   ├─→ Write to database.json
        │   │
        │   └─→ Return {success: true, data: course}
        │
        ↓ (Frontend)
        │
        ├─→ Response received
        │   ├─ Alert: "Mata kuliah berhasil ditambahkan!"
        │   ├─ Close modal
        │   ├─ Reset form
        │   └─ Reload courses list
        │
        ↓
UI updates with new course card
```

## Database Structure (database.json)

```json
{
  "courses": [
    {
      "id": 1,
      "code": "KKA",
      "name": "Konsep Kecerdasan Artificial",
      "description": "Pengenalan AI dan Machine Learning",
      "sks": 3,
      "weeks": [
        {
          "weekId": 1,
          "topic": "Pengenalan AI dan Machine Learning",
          "materials": [
            {
              "id": 1001,
              "title": "Slide Pengenalan",
              "fileType": "ppt",
              "fileLink": "https://example.com/slide1.ppt"
            }
          ]
        },
        {
          "weekId": 2,
          "topic": "Supervised Learning Basics",
          "materials": []
        }
      ]
    }
  ]
}
```

## API Response Format

All endpoints return consistent JSON structure:

```json
{
  "success": true/false,
  "data": { /* response object */ },
  "message": "Success or error message"
}
```

## CSS Variable System

```css
:root {
  --bg-primary: #1e1e24;        /* Dark background */
  --bg-secondary: #2d2d31;      /* Lighter sections */
  --bg-tertiary: #252529;       /* Lightest sections */
  --text-primary: #e0e0e0;      /* Main text */
  --text-secondary: #a0a0a0;    /* Muted text */
  --border-color: #404040;      /* Borders */
  --accent-color: #00d4ff;      /* Cyan accents */
  --navbar-bg: #212529;         /* Navbar */
}
```

## Component Reusability

### Modals Pattern (dosen.html)
- Each modal uses Bootstrap framework
- Form inside modal body
- Submit button triggers save function
- Form validation before POST

### Accordion Pattern (mahasiswa & dosen)
- Bootstrap accordion for weeks
- Each week is an accordion-item
- Materials listed in accordion-body
- Delete buttons positioned in header

### Navigation Pattern
- Navbar with logout button
- Back button uses CSS class toggle (d-none)
- goBackToDashboard() pattern repeated

## Security Considerations (Phase 5+)

⚠️ **Current Implementation Notes:**
- No authentication (open access)
- No input validation (XSS risk)
- No rate limiting
- No CORS headers
- File links trusted implicitly

**Recommended for Phase 5:**
- Add JWT authentication
- Validate all inputs server-side
- Implement CORS whitelist
- Add rate limiting
- Sanitize user inputs

---

**This architecture supports:**
✓ Scalability (JSON DB can migrate to SQL later)
✓ Modularity (separate pages for roles)
✓ Maintainability (consistent patterns)
✓ Extensibility (RAG integration ready)
