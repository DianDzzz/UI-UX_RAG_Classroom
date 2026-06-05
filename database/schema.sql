-- ================================================================
-- Sevi AI Database Schema (LOCAL ONLY - No Cloud)
-- ================================================================
-- This database schema supports local file storage
-- Files are stored in: /storage/{course_code}/minggu_{x}/
-- Database is MySQL local instance only
-- ================================================================

-- Create Database
CREATE DATABASE IF NOT EXISTS sevi_ai_db;
USE sevi_ai_db;

-- Create Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100),
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('mahasiswa', 'dosen') NOT NULL DEFAULT 'mahasiswa',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create Courses Table
CREATE TABLE IF NOT EXISTS courses (
  id INT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  sks INT DEFAULT 3,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Materials Table
CREATE TABLE IF NOT EXISTS materials (
  id INT PRIMARY KEY AUTO_INCREMENT,
  course_id INT NOT NULL,
  minggu_ke INT NOT NULL,
  judul VARCHAR(150) NOT NULL,
  jenis_file ENUM('pdf', 'ppt', 'doc', 'video', 'image', 'link') NOT NULL,
  link_atau_file VARCHAR(255) NOT NULL,
  local_file_path VARCHAR(500),
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Create Progress Table (untuk tracking progress mahasiswa)
CREATE TABLE IF NOT EXISTS progress (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  course_id INT NOT NULL,
  minggu_ke INT NOT NULL,
  is_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (course_id) REFERENCES courses(id),
  UNIQUE KEY unique_progress (user_id, course_id, minggu_ke)
);

-- Insert Sample Courses
INSERT INTO courses (code, name, description, sks) VALUES
('KKA', 'Konsep Kecerdasan Artificial', 'Mata kuliah ini membahas konsep dasar kecerdasan buatan dan aplikasinya dalam pembelajaran akademik.', 3),
('Dasprog', 'Dasar Pemrograman', 'Pembelajaran dasar-dasar pemrograman menggunakan berbagai bahasa pemrograman populer.', 4),
('Strukdat', 'Struktur Data', 'Pemahaman mendalam tentang struktur data dan algoritma efisien.', 3),
('SBD', 'Sistem Basis Data', 'Desain dan implementasi sistem basis data relasional dan modern.', 3);

-- Create Chat History Table (untuk tracking percakapan dengan Sevi AI)
CREATE TABLE IF NOT EXISTS chat_history (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  course_id INT NOT NULL,
  minggu_ke INT,
  pertanyaan TEXT NOT NULL,
  jawaban TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  verified_by INT,
  feedback VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (verified_by) REFERENCES users(id)
);

-- Create Indexes untuk performa query
CREATE INDEX idx_materials_course ON materials(course_id);
CREATE INDEX idx_materials_minggu ON materials(minggu_ke);
CREATE INDEX idx_progress_user ON progress(user_id);
CREATE INDEX idx_chat_user ON chat_history(user_id);

-- ================================================================
-- LOCAL FILE STORAGE STRUCTURE
-- ================================================================
-- Direktori fisik akan dibuat otomatis oleh Node.js server
-- Struktur:
--   project_root/
--   └── storage/
--       ├── kka/
--       │   ├── minggu_1/
--       │   ├── minggu_2/
--       │   └── ... (minggu 1-16)
--       ├── dasprog/
--       │   ├── minggu_1/
--       │   ├── minggu_2/
--       │   └── ... (minggu 1-16)
--       ├── strukdat/
--       │   ├── minggu_1/
--       │   └── ... (minggu 1-16)
--       └── sbd/
--           ├── minggu_1/
--           └── ... (minggu 1-16)
--
-- API Endpoints untuk mengakses file:
--   - GET /api/files/:courseCode/minggu_:mingguKe
--     Mendapatkan list file di direktori tertentu
--
--   - GET /api/download/:courseCode/minggu_:mingguKe/:filename
--     Download/serve file dari storage lokal
--
--   - GET /api/storage/stats
--     Mendapatkan statistik penggunaan storage (Dosen only)
--
-- File Support Types:
--   - pdf, ppt, doc, docx, video, image, link
--
-- ================================================================
