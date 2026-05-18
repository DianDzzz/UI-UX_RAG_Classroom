#!/bin/bash
# Quick Start Guide for Sevi AI Full-Stack

echo "=========================================="
echo "🎓 Sevi AI Platform - Quick Start"
echo "=========================================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js tidak ditemukan. Silakan install dari https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js ditemukan: $(node --version)"

# Check npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm tidak ditemukan"
    exit 1
fi

echo "✅ npm ditemukan: $(npm --version)"
echo ""

# Check MySQL
if ! command -v mysql &> /dev/null; then
    echo "⚠️  MySQL client tidak ditemukan di PATH"
    echo "   Pastikan MySQL server sudah running di localhost:3306"
else
    echo "✅ MySQL ditemukan"
fi

echo ""
echo "=========================================="
echo "📦 Langkah 1: Install Dependencies"
echo "=========================================="
echo ""

npm install

if [ $? -ne 0 ]; then
    echo "❌ Gagal install dependencies"
    exit 1
fi

echo "✅ Dependencies berhasil diinstall"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "=========================================="
    echo "⚙️  Langkah 2: Setup Environment Variables"
    echo "=========================================="
    echo ""
    
    if [ -f .env.example ]; then
        cp .env.example .env
        echo "✅ File .env dibuat dari template"
        echo "   Edit .env dengan database credentials Anda"
    fi
fi

echo ""
echo "=========================================="
echo "📊 Langkah 3: Setup Database"
echo "=========================================="
echo ""

if [ -f database/schema.sql ]; then
    echo "Schema SQL ditemukan. Silakan jalankan:"
    echo ""
    echo "  mysql -u root -p < database/schema.sql"
    echo ""
    echo "atau import melalui MySQL client/GUI Anda"
else
    echo "❌ File database/schema.sql tidak ditemukan"
fi

echo ""
echo "=========================================="
echo "🚀 Langkah 4: Jalankan Server"
echo "=========================================="
echo ""

echo "Development mode dengan auto-reload:"
echo "  npm run dev"
echo ""
echo "atau Production mode:"
echo "  npm start"
echo ""

echo "Server akan berjalan di: http://localhost:3000"
echo ""
echo "=========================================="
echo "✨ Setup selesai! Selamat menggunakan Sevi AI"
echo "=========================================="
