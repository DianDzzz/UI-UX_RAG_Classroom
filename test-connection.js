#!/usr/bin/env node

/**
 * Sevi AI - Database Connection Test
 * 
 * Script ini digunakan untuk test koneksi database sebelum menjalankan server.
 * Gunakan: node test-connection.js
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConnection() {
  console.log('\n' + '='.repeat(50));
  console.log('🧪 Sevi AI - Database Connection Test');
  console.log('='.repeat(50) + '\n');

  const config = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'sevi_ai_db',
    port: process.env.DB_PORT || 3306,
  };

  console.log('📋 Configuration:');
  console.log(`   Host: ${config.host}`);
  console.log(`   Port: ${config.port}`);
  console.log(`   User: ${config.user}`);
  console.log(`   Database: ${config.database}`);
  console.log();

  try {
    console.log('🔗 Attempting connection...');
    const connection = await mysql.createConnection(config);
    console.log('✅ Connection successful!\n');

    // Test query
    console.log('📊 Testing database queries...');
    const [tables] = await connection.query("SHOW TABLES");
    console.log(`✅ Found ${tables.length} tables:\n`);
    
    tables.forEach((table, index) => {
      const tableName = Object.values(table)[0];
      console.log(`   ${index + 1}. ${tableName}`);
    });

    console.log();

    // Check specific tables
    const expectedTables = ['users', 'courses', 'materials', 'progress', 'chat_history'];
    console.log('🔍 Checking expected tables:');
    
    expectedTables.forEach(tableName => {
      const exists = tables.some(t => Object.values(t)[0] === tableName);
      const status = exists ? '✅' : '❌';
      console.log(`   ${status} ${tableName}`);
    });

    console.log();

    // Count records
    console.log('📈 Record counts:');
    const [usersCount] = await connection.query('SELECT COUNT(*) as count FROM users');
    const [coursesCount] = await connection.query('SELECT COUNT(*) as count FROM courses');
    const [materialsCount] = await connection.query('SELECT COUNT(*) as count FROM materials');
    
    console.log(`   Users: ${usersCount[0].count}`);
    console.log(`   Courses: ${coursesCount[0].count}`);
    console.log(`   Materials: ${materialsCount[0].count}`);

    console.log();

    await connection.end();
    
    console.log('🎉 All tests passed! Database is ready to use.\n');
    console.log('Next step: npm run dev');
    console.log('='.repeat(50) + '\n');

  } catch (error) {
    console.error('❌ Connection failed!\n');
    console.error('Error:', error.message);
    console.error();

    if (error.code === 'ER_ACCESS_DENIED_FOR_USER') {
      console.log('💡 Troubleshooting: Wrong username or password');
      console.log('   1. Check DB_USER in .env');
      console.log('   2. Check DB_PASSWORD in .env');
      console.log('   3. For Aiven: Use avnadmin as default user');
    } else if (error.code === 'PROTOCOL_CONNECTION_LOST') {
      console.log('💡 Troubleshooting: Cannot connect to host');
      console.log('   1. Check DB_HOST in .env');
      console.log('   2. Check DB_PORT in .env');
      console.log('   3. Verify MySQL service is running');
      console.log('   4. For Aiven: Verify service is in "Running" state');
    } else if (error.code === 'ER_BAD_DB_NAME') {
      console.log('💡 Troubleshooting: Database does not exist');
      console.log('   1. Create database: CREATE DATABASE sevi_ai_db;');
      console.log('   2. Or change DB_NAME in .env');
    }

    console.log();
    console.log('='.repeat(50) + '\n');
    process.exit(1);
  }
}

testConnection();
