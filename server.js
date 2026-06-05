const express = require('express');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// ==================== Configuration ====================
const STORAGE_BASE_PATH = path.join(__dirname, 'storage');
const DATABASE_PATH = path.join(__dirname, 'database.json');

// ==================== Middleware ====================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// ==================== Database Initialization ====================

// Initialize database.json if not exists
function initializeDatabase() {
  if (!fs.existsSync(DATABASE_PATH)) {
    const initialData = {
      courses: [
        {
          id: 1,
          code: 'KKA',
          name: 'Konsep Kecerdasan Artificial',
          description: 'Pengenalan konsep dasar AI dan machine learning',
          sks: 3,
          weeks: [
            { weekId: 1, topic: 'Pengenalan AI dan Machine Learning', materials: [] },
            { weekId: 2, topic: 'Supervised Learning Basics', materials: [] },
            { weekId: 3, topic: 'Classification Algorithms', materials: [] }
          ]
        },
        {
          id: 2,
          code: 'Dasprog',
          name: 'Dasar Pemrograman',
          description: 'Fondasi pemrograman menggunakan berbagai bahasa',
          sks: 4,
          weeks: [
            { weekId: 1, topic: 'Introduction to Programming', materials: [] },
            { weekId: 2, topic: 'Variables and Data Types', materials: [] }
          ]
        },
        {
          id: 3,
          code: 'Strukdat',
          name: 'Struktur Data',
          description: 'Pembelajaran struktur data dan algoritma',
          sks: 3,
          weeks: [
            { weekId: 1, topic: 'Array and Linked List', materials: [] }
          ]
        },
        {
          id: 4,
          code: 'SBD',
          name: 'Sistem Basis Data',
          description: 'Perancangan dan implementasi database',
          sks: 3,
          weeks: []
        }
      ]
    };

    fs.writeFileSync(DATABASE_PATH, JSON.stringify(initialData, null, 2));
    console.log(`✅ Created database.json at: ${DATABASE_PATH}`);
  }
}

// Create storage directory if not exists
function initializeStorageDirectory() {
  if (!fs.existsSync(STORAGE_BASE_PATH)) {
    fs.mkdirSync(STORAGE_BASE_PATH, { recursive: true });
    console.log(`✅ Created storage directory at: ${STORAGE_BASE_PATH}`);
  }
}

// Helper: Read database
function readDatabase() {
  try {
    const data = fs.readFileSync(DATABASE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database:', error);
    return { courses: [] };
  }
}

// Helper: Write database
function writeDatabase(data) {
  try {
    fs.writeFileSync(DATABASE_PATH, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing database:', error);
  }
}

// Helper: Generate unique ID
function generateId(existingIds) {
  return Math.max(...existingIds, 0) + 1;
}

// Helper: Create course storage directory
function createCourseStorageDirectory(courseCode) {
  const coursePath = path.join(STORAGE_BASE_PATH, courseCode.toLowerCase());
  if (!fs.existsSync(coursePath)) {
    fs.mkdirSync(coursePath, { recursive: true });
  }
  return coursePath;
}

// Helper: Create week storage directory
function createWeekStorageDirectory(courseCode, weekId) {
  const coursePath = createCourseStorageDirectory(courseCode);
  const weekPath = path.join(coursePath, `minggu_${weekId}`);
  if (!fs.existsSync(weekPath)) {
    fs.mkdirSync(weekPath, { recursive: true });
  }
  return weekPath;
}

// ==================== API Routes ====================

/**
 * GET /api/courses
 * Mengambil semua mata kuliah beserta minggu dan materi
 */
app.get('/api/courses', (req, res) => {
    try {
        let data = [];
        if (fs.existsSync('database.json')) {
            const fileContent = fs.readFileSync('database.json', 'utf-8');
            data = fileContent ? JSON.parse(fileContent) : [];
        }
        return res.status(200).json({ success: true, data: data });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * GET /api/courses/:courseId
 * Mengambil detail mata kuliah tertentu
 */
app.get('/api/courses/:courseId', (req, res) => {
  try {
    const db = readDatabase();
    const course = db.courses.find(c => c.id === parseInt(req.params.courseId));
    const course = db.find(c => c.id === req.params.courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    res.json({
      success: true,
      data: course
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching course',
      error: error.message
    });
  }
});

/**
 * POST /api/courses
 * Menambahkan mata kuliah baru (auto-create storage directory)
 * Body: { code, name, description, sks }
 */
app.post('/api/courses', (req, res) => {
  try {
    const { code, name, description, sks } = req.body;
    try {
        console.log("Menerima request tambah matkul dengan data:", req.body);
        const { name } = req.body;
        if (!name) {
            return res.status(400).json({ success: false, message: 'Nama mata kuliah harus diisi' });
        }

    if (!code || !name) {
      return res.status(400).json({
        success: false,
        message: 'Code dan name wajib diisi'
      });
    }
        const data = readDatabase();

    const db = readDatabase();
        const newCourse = {
            id: 'course_' + Date.now(),
            code: name.substring(0, 3).toUpperCase(),
            name: name,
            description: '',
            sks: 3,
            weeks: []
        };
        data.push(newCourse);
        writeDatabase(data);

    // Check if code already exists
    if (db.courses.some(c => c.code === code)) {
      return res.status(400).json({
        success: false,
        message: 'Code mata kuliah sudah ada'
      });
        const dirPath = path.join(storageDir, name.replace(/[^a-zA-Z0-9]/g, '_'));
        if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
        }

        console.log("Mata kuliah berhasil disimpan dan folder dibuat di:", dirPath);
        return res.status(201).json({ success: true, course: newCourse });
    } catch (error) {
        console.error("SERVER ERROR SAAT TAMBAH MATKUL:", error);
        return res.status(500).json({ success: false, error: error.message });
    }

    // Create new course
    const newCourse = {
      id: generateId(db.courses.map(c => c.id)),
      code,
      name,
      description: description || '',
      sks: sks || 3,
      weeks: []
    };

    // Create storage directory
    createCourseStorageDirectory(code);

    // Add to database
    db.courses.push(newCourse);
    writeDatabase(db);

    res.status(201).json({
      success: true,
      message: 'Mata kuliah berhasil ditambahkan',
      data: newCourse
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating course',
      error: error.message
    });
  }
});

/**
 * POST /api/courses/:courseId/weeks
 * Menambahkan minggu baru ke mata kuliah (auto-create folder minggu)
 * Body: { topic }
 */
app.post('/api/courses/:courseId/weeks', (req, res) => {
  try {
    const { topic } = req.body;
    const courseId = parseInt(req.params.courseId);
    const courseId = req.params.courseId;

    if (!topic) {
      return res.status(400).json({
        success: false,
        message: 'Topic wajib diisi'
      });
    }

    const db = readDatabase();
    const course = db.courses.find(c => c.id === courseId);
    const course = db.find(c => c.id === courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Generate next week ID
    const weekId = Math.max(...(course.weeks.map(w => w.weekId) || [0])) + 1;

    // Create new week
    const newWeek = {
      weekId,
      topic,
      materials: []
    };

    // Create storage directory for week
    createWeekStorageDirectory(course.code, weekId);
    const weekPath = path.join(storageDir, course.name.replace(/[^a-zA-Z0-9]/g, '_'), `minggu_${weekId}`);
    if (!fs.existsSync(weekPath)) {
        fs.mkdirSync(weekPath, { recursive: true });
    }

    // Add week to course
    course.weeks.push(newWeek);
    writeDatabase(db);

    res.status(201).json({
      success: true,
      message: `Minggu ${weekId} berhasil ditambahkan`,
      data: newWeek
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating week',
      error: error.message
    });
  }
});

/**
 * DELETE /api/courses/:courseId/weeks/:weekId
 * Menghapus minggu dari mata kuliah
 */
app.delete('/api/courses/:courseId/weeks/:weekId', (req, res) => {
  try {
    const courseId = parseInt(req.params.courseId);
    const courseId = req.params.courseId;
    const weekId = parseInt(req.params.weekId);

    const db = readDatabase();
    const course = db.courses.find(c => c.id === courseId);
    const course = db.find(c => c.id === courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const weekIndex = course.weeks.findIndex(w => w.weekId === weekId);
    if (weekIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Week not found'
      });
    }

    // Delete week directory
    const weekPath = path.join(STORAGE_BASE_PATH, course.code.toLowerCase(), `minggu_${weekId}`);
    const weekPath = path.join(storageDir, course.name.replace(/[^a-zA-Z0-9]/g, '_'), `minggu_${weekId}`);
    if (fs.existsSync(weekPath)) {
      fs.rmSync(weekPath, { recursive: true });
    }

    // Remove from database
    course.weeks.splice(weekIndex, 1);
    writeDatabase(db);

    res.json({
      success: true,
      message: `Minggu ${weekId} berhasil dihapus`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting week',
      error: error.message
    });
  }
});

/**
 * POST /api/courses/:courseId/weeks/:weekId/materials
 * Menambahkan materi ke minggu tertentu
 * Body: { title, fileType, fileLink }
 */
app.post('/api/courses/:courseId/weeks/:weekId/materials', (req, res) => {
  try {
    const { title, fileType, fileLink } = req.body;
    const courseId = parseInt(req.params.courseId);
    const weekId = parseInt(req.params.weekId);

    if (!title || !fileType || !fileLink) {
      return res.status(400).json({
        success: false,
        message: 'Title, fileType, dan fileLink wajib diisi'
      });
    }

    const db = readDatabase();
    const course = db.courses.find(c => c.id === courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const week = course.weeks.find(w => w.weekId === weekId);
    if (!week) {
      return res.status(404).json({
        success: false,
        message: 'Week not found'
      });
    }

    const existingIds = week.materials.map(m => m.id).filter(id => typeof id === 'number');
    // Create new material
    const newMaterial = {
      id: generateId(week.materials.map(m => m.id || 0)),
      id: Date.now(),
      title,
      fileType,
      fileLink,
      createdAt: new Date().toISOString()
    };

    // Add material to week
    week.materials.push(newMaterial);
    writeDatabase(db);

    res.status(201).json({
      success: true,
      message: 'Materi berhasil ditambahkan',
      data: newMaterial
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating material',
      error: error.message
    });
  }
});

/**
 * DELETE /api/materials/:materialId
 * Menghapus materi (from any week in any course)
 */
app.delete('/api/materials/:materialId', (req, res) => {
  try {
    const materialId = parseInt(req.params.materialId);
    const db = readDatabase();

    let found = false;

    for (const course of db.courses) {
    for (const course of db) {
      for (const week of course.weeks) {
        const materialIndex = week.materials.findIndex(m => m.id === materialId);
        if (materialIndex !== -1) {
          week.materials.splice(materialIndex, 1);
          found = true;
          break;
        }
      }
      if (found) break;
    }

    if (!found) {
      return res.status(404).json({
        success: false,
        message: 'Material not found'
      });
    }

    writeDatabase(db);

    res.json({
      success: true,
      message: 'Materi berhasil dihapus'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting material',
      error: error.message
    });
  }
});

// ==================== Health Check ====================
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// ==================== Start Server ====================
async function startServer() {
  try {
    // Initialize database and storage
    initializeDatabase();
    initializeStorageDirectory();

    // Start server
    app.listen(PORT, () => {
      console.log(`\n${'='.repeat(50)}`);
      console.log(`🚀 RAG Classroom Server Running!`);
      console.log(`   URL: http://localhost:${PORT}`);
      console.log(`   Database: ${DATABASE_PATH}`);
      console.log(`   Storage: ${STORAGE_BASE_PATH}`);
      console.log(`${'='.repeat(50)}\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
 * @param {string} courseCode - Course code

// Get all materials for a course (all weeks)
app.get('/api/materials/:courseId', async (req, res) => {
  try {
    const { courseId } = req.params;
    const connection = await pool.getConnection();
    
    const [materials] = await connection.query(
      `SELECT id, judul, jenis_file, link_atau_file, minggu_ke, created_at 
       FROM materials 
       WHERE course_id = ?
       ORDER BY minggu_ke ASC, created_at DESC`,
      [courseId]
    );
    
    connection.release();

    res.json({ 
      success: true, 
      data: materials 
    });
  } catch (error) {
    console.error('Get all materials error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan' 
    });
  }
app.listen(PORT, () => {
    console.log(`\n🚀 Server Running at http://localhost:${PORT}`);
});

// Add material (Dosen only) - With automatic directory creation
app.post('/api/materials', isAuthenticated, isDosen, async (req, res) => {
  try {
    const { courseId, mingguke, judul, jenisfile, linkfile } = req.body;

    if (!courseId || !mingguke || !judul || !jenisfile) {
      return res.status(400).json({ 
        success: false, 
        message: 'courseId, mingguke, judul, dan jenisfile harus diisi' 
      });
    }

    if (mingguke < 1 || mingguke > 16) {
      return res.status(400).json({ 
        success: false, 
        message: 'Minggu ke harus antara 1-16' 
      });
    }

    const connection = await pool.getConnection();

    // Get course code to create directory
    const [courses] = await connection.query(
      'SELECT code FROM courses WHERE id = ?',
      [courseId]
    );

    if (courses.length === 0) {
      connection.release();
      return res.status(404).json({
        success: false,
        message: 'Mata kuliah tidak ditemukan'
      });
    }

    const courseCode = courses[0].code;

    // Automatically create course-week directory structure
    const weekDirPath = createCourseWeekDirectory(courseCode, mingguke);

    let localFilePath = null;
    let finalLinkOrFile = linkfile;

    // If it's a file upload (not a link), store local path
    if (jenisfile !== 'link' && linkfile && linkfile.startsWith('/')) {
      localFilePath = path.join(weekDirPath, path.basename(linkfile));
      finalLinkOrFile = `/api/files/${courseCode}/minggu_${mingguke}/${path.basename(linkfile)}`;
    }

    const [result] = await connection.query(
      `INSERT INTO materials (course_id, minggu_ke, judul, jenis_file, link_atau_file, local_file_path, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [courseId, mingguke, judul, jenisfile, finalLinkOrFile, localFilePath, req.session.userId]
    );

    connection.release();

    res.status(201).json({ 
      success: true, 
      message: 'Materi berhasil ditambahkan. Direktori dibuat secara otomatis.',
      materialId: result.insertId,
      directoryPath: weekDirPath,
      localFilePath: localFilePath
    });
  } catch (error) {
    console.error('Add material error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan' 
    });
  }
});

// Delete material (Dosen only)
app.delete('/api/materials/:materialId', isAuthenticated, isDosen, async (req, res) => {
  try {
    const { materialId } = req.params;
    const connection = await pool.getConnection();

    // Verify material belongs to current user
    const [materials] = await connection.query(
      'SELECT id FROM materials WHERE id = ? AND created_by = ?',
      [materialId, req.session.userId]
    );

    if (materials.length === 0) {
      connection.release();
      return res.status(403).json({ 
        success: false, 
        message: 'Anda tidak memiliki hak untuk menghapus materi ini' 
      });
    }

    await connection.query('DELETE FROM materials WHERE id = ?', [materialId]);
    connection.release();

    res.json({ 
      success: true, 
      message: 'Materi berhasil dihapus' 
    });
  } catch (error) {
    console.error('Delete material error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan' 
    });
  }
});

// ==================== Progress Routes ====================

// Update progress (mahasiswa)
app.post('/api/progress', isAuthenticated, async (req, res) => {
  try {
    const { courseId, mingguke } = req.body;

    if (!courseId || !mingguke) {
      return res.status(400).json({ 
        success: false, 
        message: 'courseId dan mingguke harus diisi' 
      });
    }

    const connection = await pool.getConnection();

    // Upsert progress
    await connection.query(
      `INSERT INTO progress (user_id, course_id, minggu_ke, is_completed)
       VALUES (?, ?, ?, TRUE)
       ON DUPLICATE KEY UPDATE is_completed = TRUE, updated_at = CURRENT_TIMESTAMP`,
      [req.session.userId, courseId, mingguke]
    );

    connection.release();

    res.json({ 
      success: true, 
      message: 'Progress berhasil diperbarui' 
    });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan' 
    });
  }
});

// Get user progress for a course
app.get('/api/progress/:courseId', isAuthenticated, async (req, res) => {
  try {
    const { courseId } = req.params;
    const connection = await pool.getConnection();

    const [progress] = await connection.query(
      'SELECT minggu_ke, is_completed FROM progress WHERE user_id = ? AND course_id = ?',
      [req.session.userId, courseId]
    );

    connection.release();

    res.json({ 
      success: true, 
      data: progress 
    });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan' 
    });
  }
});

// ==================== Chat History Routes ====================

// Get chat history for validation (Dosen only)
app.get('/api/chat-history/:courseId', isAuthenticated, isDosen, async (req, res) => {
  try {
    const { courseId } = req.params;
    const connection = await pool.getConnection();

    const [history] = await connection.query(
      `SELECT id, user_id, pertanyaan, jawaban, is_verified, minggu_ke, created_at
       FROM chat_history
       WHERE course_id = ?
       ORDER BY created_at DESC
       LIMIT 50`,
      [courseId]
    );

    connection.release();

    res.json({ 
      success: true, 
      data: history 
    });
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan' 
    });
  }
});

// Save chat message
app.post('/api/chat-history', isAuthenticated, async (req, res) => {
  try {
    const { courseId, pertanyaan, jawaban, mingguke } = req.body;

    if (!courseId || !pertanyaan) {
      return res.status(400).json({ 
        success: false, 
        message: 'courseId dan pertanyaan harus diisi' 
      });
    }

    const connection = await pool.getConnection();

    const [result] = await connection.query(
      `INSERT INTO chat_history (user_id, course_id, pertanyaan, jawaban, minggu_ke)
       VALUES (?, ?, ?, ?, ?)`,
      [req.session.userId, courseId, pertanyaan, jawaban || null, mingguke || null]
    );

    connection.release();

    res.status(201).json({ 
      success: true, 
      message: 'Chat tersimpan',
      chatId: result.insertId 
    });
  } catch (error) {
    console.error('Save chat error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan' 
    });
  }
});

// Verify chat answer (Dosen only)
app.post('/api/chat-history/:chatId/verify', isAuthenticated, isDosen, async (req, res) => {
  try {
    const { chatId } = req.params;
    const { is_verified, feedback } = req.body;

    const connection = await pool.getConnection();

    await connection.query(
      `UPDATE chat_history 
       SET is_verified = ?, feedback = ?, verified_by = ?
       WHERE id = ?`,
      [is_verified, feedback || null, req.session.userId, chatId]
    );

    connection.release();

    res.json({ 
      success: true, 
      message: 'Verifikasi berhasil disimpan' 
    });
  } catch (error) {
    console.error('Verify chat error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan' 
    });
  }
});

// ==================== Local File Access Routes ====================

/**
 * Get list of files in a course-week directory
 * GET /api/files/:courseCode/minggu_:mingguKe
 */
app.get('/api/files/:courseCode/minggu_:mingguKe', (req, res) => {
  try {
    const { courseCode, mingguKe } = req.params;

    if (mingguKe < 1 || mingguKe > 16) {
      return res.status(400).json({
        success: false,
        message: 'Minggu ke harus antara 1-16'
      });
    }

    const files = getFilesInWeekDirectory(courseCode, mingguKe);
    const fileDetails = files.map(file => {
      const filePath = path.join(STORAGE_BASE_PATH, courseCode.toLowerCase(), `minggu_${mingguKe}`, file);
      const stat = fs.statSync(filePath);
      return {
        name: file,
        size: stat.size,
        modified: stat.mtime,
        url: `/api/download/${courseCode}/minggu_${mingguKe}/${file}`
      };
    });

    res.json({
      success: true,
      courseCode: courseCode,
      mingguKe: mingguKe,
      files: fileDetails
    });
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat membaca file'
    });
  }
});

/**
 * Download/Serve file from local storage
 * GET /api/download/:courseCode/minggu_:mingguKe/:filename
 */
app.get('/api/download/:courseCode/minggu_:mingguKe/:filename', (req, res) => {
  try {
    const { courseCode, mingguKe, filename } = req.params;

    if (mingguKe < 1 || mingguKe > 16) {
      return res.status(400).json({
        success: false,
        message: 'Minggu ke harus antara 1-16'
      });
    }

    // Security: Prevent directory traversal
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return res.status(403).json({
        success: false,
        message: 'Invalid filename'
      });
    }

    const filePath = path.join(STORAGE_BASE_PATH, courseCode.toLowerCase(), `minggu_${mingguKe}`, filename);
    const normalizedPath = path.normalize(filePath);
    const baseDir = path.normalize(STORAGE_BASE_PATH);

    // Security: Ensure file is within storage directory
    if (!normalizedPath.startsWith(baseDir)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File tidak ditemukan'
      });
    }

    // Set appropriate content-type based on file extension
    const ext = path.extname(filename).toLowerCase();
    const contentTypes = {
      '.pdf': 'application/pdf',
      '.ppt': 'application/vnd.ms-powerpoint',
      '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.mp4': 'video/mp4',
      '.webm': 'video/webm',
      '.txt': 'text/plain'
    };

    const contentType = contentTypes[ext] || 'application/octet-stream';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (error) {
    console.error('Download file error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengunduh file'
    });
  }
});

/**
 * Get storage statistics
 * GET /api/storage/stats
 */
app.get('/api/storage/stats', isAuthenticated, isDosen, (req, res) => {
  try {
    let totalSize = 0;
    let fileCount = 0;
    const courseStats = {};

    if (fs.existsSync(STORAGE_BASE_PATH)) {
      const courses = fs.readdirSync(STORAGE_BASE_PATH);
      
      courses.forEach(course => {
        const coursePath = path.join(STORAGE_BASE_PATH, course);
        if (fs.statSync(coursePath).isDirectory()) {
          courseStats[course] = { weeks: {}, totalSize: 0 };
          
          const weeks = fs.readdirSync(coursePath);
          weeks.forEach(week => {
            const weekPath = path.join(coursePath, week);
            if (fs.statSync(weekPath).isDirectory()) {
              const files = fs.readdirSync(weekPath);
              let weekSize = 0;
              
              files.forEach(file => {
                const filePath = path.join(weekPath, file);
                const size = fs.statSync(filePath).size;
                weekSize += size;
                totalSize += size;
                fileCount++;
              });
              
              courseStats[course].weeks[week] = {
                fileCount: files.length,
                size: weekSize
              };
              courseStats[course].totalSize += weekSize;
            }
          });
        }
      });
    }

    res.json({
      success: true,
      storage: {
        basePath: STORAGE_BASE_PATH,
        totalSize: totalSize,
        totalFiles: fileCount,
        courses: courseStats
      }
    });
  } catch (error) {
    console.error('Storage stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan'
    });
  }
});

// ==================== Error Handling ====================

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    success: false, 
    message: 'Terjadi kesalahan pada server' 
  });
});

// ==================== Server Start ====================

async function startServer() {
  try {
    await initializeDatabase();
    
    app.listen(PORT, () => {
      console.log(`\n🚀 Sevi AI Server (Local Mode) berjalan di http://localhost:${PORT}`);
      console.log(`📊 Database: ${process.env.DB_NAME || 'sevi_ai_db'} (Local MySQL)`);
      console.log(`🗄️  Storage Base: ${STORAGE_BASE_PATH}`);
      console.log(`💾 File Storage: Lokal (tidak menggunakan cloud)`);
      console.log(`\n📁 Struktur direktori akan dibuat otomatis:`);
      console.log(`   └── storage/`);
      console.log(`       ├── kka/minggu_1/, minggu_2/, ...`);
      console.log(`       ├── dasprog/minggu_1/, minggu_2/, ...`);
      console.log(`       ├── strukdat/minggu_1/, minggu_2/, ...`);
      console.log(`       └── sbd/minggu_1/, minggu_2/, ...`);
      console.log(`\n📡 API Endpoints untuk file:`);
      console.log(`   - GET /api/files/:courseCode/minggu_:mingguKe`);
      console.log(`   - GET /api/download/:courseCode/minggu_:mingguKe/:filename`);
      console.log(`   - GET /api/storage/stats`);
      console.log(`\n✨ Server siap menerima request!\n`);
    });
  } catch (error) {
    console.error('❌ Gagal memulai server:', error);
    process.exit(1);
  }
}

startServer();
