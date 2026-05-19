const express = require('express');
const session = require('express-session');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// ==================== Middleware ====================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(express.static('public'));

// Session Configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'sevi-ai-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, // Set to true if using HTTPS
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 // 24 hours
  }
}));

// ==================== Database Connection Pool ====================
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sevi_ai_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// ==================== Auto-Migration Database ====================
async function initializeDatabase() {
  const connection = await pool.getConnection();
  
  try {
    console.log('🔄 Checking and creating database tables...');

    // Create users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100),
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('mahasiswa', 'dosen') NOT NULL DEFAULT 'mahasiswa',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Table users ready');

    // Create courses table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS courses (
        id INT PRIMARY KEY AUTO_INCREMENT,
        code VARCHAR(20) UNIQUE NOT NULL,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        sks INT DEFAULT 3,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Table courses ready');

    // Create materials table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS materials (
        id INT PRIMARY KEY AUTO_INCREMENT,
        course_id INT NOT NULL,
        minggu_ke INT NOT NULL CHECK (minggu_ke >= 1 AND minggu_ke <= 16),
        judul VARCHAR(200) NOT NULL,
        jenis_file ENUM('pdf', 'ppt', 'link') NOT NULL,
        link_atau_file TEXT NOT NULL,
        created_by INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_course_week (course_id, minggu_ke),
        INDEX idx_course (course_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Table materials ready');

    // Create progress table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS progress (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        course_id INT NOT NULL,
        minggu_ke INT NOT NULL CHECK (minggu_ke >= 1 AND minggu_ke <= 16),
        is_completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
        UNIQUE KEY unique_progress (user_id, course_id, minggu_ke),
        INDEX idx_user (user_id),
        INDEX idx_course (course_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Table progress ready');

    // Create chat_history table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS chat_history (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        course_id INT NOT NULL,
        pertanyaan TEXT NOT NULL,
        jawaban TEXT,
        is_verified BOOLEAN DEFAULT FALSE,
        verified_by INT,
        feedback TEXT,
        minggu_ke INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
        FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_user (user_id),
        INDEX idx_course (course_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Table chat_history ready');

    // Seed initial courses if empty
    const [courses] = await connection.query('SELECT COUNT(*) as count FROM courses');
    if (courses[0].count === 0) {
      console.log('📚 Seeding initial courses...');
      await connection.query(`
        INSERT INTO courses (code, name, description, sks) VALUES
        ('KKA', 'Konsep Kecerdasan Artificial', 'Pengenalan konsep dasar AI dan machine learning', 3),
        ('Dasprog', 'Dasar Pemrograman', 'Fondasi pemrograman menggunakan berbagai bahasa', 4),
        ('Strukdat', 'Struktur Data', 'Pembelajaran struktur data dan algoritma', 3),
        ('SBD', 'Sistem Basis Data', 'Perancangan dan implementasi database', 3)
      `);
      console.log('✅ Initial courses seeded');
    }

    // Seed initial users if empty
    const [users] = await connection.query('SELECT COUNT(*) as count FROM users');
    if (users[0].count === 0) {
      console.log('👥 Seeding initial users...');
      const hashedMahasiswa = await bcrypt.hash('password123', 10);
      const hashedDosen = await bcrypt.hash('password123', 10);
      
      await connection.query(`
        INSERT INTO users (username, email, password_hash, role) VALUES
        (?, ?, ?, 'mahasiswa'),
        (?, ?, ?, 'dosen')
      `, [
        'mahasiswa_001', 'mahasiswa@sevi.ai', hashedMahasiswa,
        'dosen_001', 'dosen@sevi.ai', hashedDosen
      ]);
      console.log('✅ Initial users seeded');
    }

    console.log('✅ Database initialization complete!\n');
    connection.release();
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    connection.release();
    throw error;
  }
}

// ==================== Helper Functions ====================

// Check if user is authenticated
function isAuthenticated(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ 
      success: false, 
      message: 'Silakan login terlebih dahulu' 
    });
  }
  next();
}

// Check if user is dosen
function isDosen(req, res, next) {
  if (req.session.role !== 'dosen') {
    return res.status(403).json({ 
      success: false, 
      message: 'Akses ditolak. Hanya dosen yang dapat melakukan aksi ini.' 
    });
  }
  next();
}

// ==================== Authentication Routes ====================

// Register / Sign Up
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username dan password harus diisi' 
      });
    }

    if (!['mahasiswa', 'dosen'].includes(role)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Role tidak valid' 
      });
    }

    const connection = await pool.getConnection();

    // Check if username already exists
    const [rows] = await connection.query('SELECT id FROM users WHERE username = ?', [username]);
    if (rows.length > 0) {
      connection.release();
      return res.status(409).json({ 
        success: false, 
        message: 'Username sudah terdaftar' 
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new user
    const [result] = await connection.query(
      'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [username, email || null, hashedPassword, role]
    );

    connection.release();

    res.status(201).json({ 
      success: true, 
      message: 'Pendaftaran berhasil. Silakan login.',
      userId: result.insertId 
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan pada server' 
    });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password, role } = req.body;

    if (!username || !password || !role) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username, password, dan role harus diisi' 
      });
    }

    const connection = await pool.getConnection();

    // Get user by username and role
    const [rows] = await connection.query(
      'SELECT id, username, password_hash, role FROM users WHERE username = ? AND role = ?',
      [username, role]
    );

    connection.release();

    if (rows.length === 0) {
      return res.status(401).json({ 
        success: false, 
        message: 'Username atau role tidak ditemukan' 
      });
    }

    const user = rows[0];

    // Compare password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Password salah' 
      });
    }

    // Set session
    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.role = user.role;

    res.json({ 
      success: true, 
      message: 'Login berhasil',
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan pada server' 
    });
  }
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ 
        success: false, 
        message: 'Gagal logout' 
      });
    }
    res.json({ 
      success: true, 
      message: 'Logout berhasil' 
    });
  });
});

// Check Session
app.get('/api/auth/session', (req, res) => {
  if (req.session.userId) {
    res.json({ 
      success: true, 
      user: {
        id: req.session.userId,
        username: req.session.username,
        role: req.session.role
      }
    });
  } else {
    res.json({ 
      success: false, 
      message: 'Tidak ada sesi aktif' 
    });
  }
});

// ==================== Course Routes ====================

// Get all courses
app.get('/api/courses', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [courses] = await connection.query('SELECT * FROM courses');
    connection.release();

    res.json({ 
      success: true, 
      data: courses 
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan' 
    });
  }
});

// Get course by ID
app.get('/api/courses/:courseId', async (req, res) => {
  try {
    const { courseId } = req.params;
    const connection = await pool.getConnection();
    const [courses] = await connection.query('SELECT * FROM courses WHERE id = ?', [courseId]);
    connection.release();

    if (courses.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Mata kuliah tidak ditemukan' 
      });
    }

    res.json({ 
      success: true, 
      data: courses[0] 
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan' 
    });
  }
});

// ==================== Materials Routes ====================

// Get materials by course and week
app.get('/api/materials/:courseId/:mingguke', async (req, res) => {
  try {
    const { courseId, mingguke } = req.params;
    const connection = await pool.getConnection();
    
    const [materials] = await connection.query(
      `SELECT id, judul, jenis_file, link_atau_file, minggu_ke, created_at 
       FROM materials 
       WHERE course_id = ? AND minggu_ke = ?
       ORDER BY created_at DESC`,
      [courseId, mingguke]
    );
    
    connection.release();

    res.json({ 
      success: true, 
      data: materials 
    });
  } catch (error) {
    console.error('Get materials error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan' 
    });
  }
});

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
});

// Add material (Dosen only)
app.post('/api/materials', isAuthenticated, isDosen, async (req, res) => {
  try {
    const { courseId, mingguke, judul, jenisfile, linkfile } = req.body;

    if (!courseId || !mingguke || !judul || !jenisfile || !linkfile) {
      return res.status(400).json({ 
        success: false, 
        message: 'Semua field harus diisi' 
      });
    }

    if (mingguke < 1 || mingguke > 16) {
      return res.status(400).json({ 
        success: false, 
        message: 'Minggu ke harus antara 1-16' 
      });
    }

    const connection = await pool.getConnection();

    const [result] = await connection.query(
      `INSERT INTO materials (course_id, minggu_ke, judul, jenis_file, link_atau_file, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [courseId, mingguke, judul, jenisfile, linkfile, req.session.userId]
    );

    connection.release();

    res.status(201).json({ 
      success: true, 
      message: 'Materi berhasil ditambahkan',
      materialId: result.insertId 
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
      console.log(`🚀 Sevi AI Server berjalan di http://localhost:${PORT}`);
      console.log(`📊 Database: ${process.env.DB_NAME || 'sevi_ai_db'}`);
      console.log(`🌐 Host: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 3306}`);
      console.log(`\n✨ Server siap menerima request!\n`);
    });
  } catch (error) {
    console.error('❌ Gagal memulai server:', error);
    process.exit(1);
  }
}

startServer();
