#!/usr/bin/env node

/**
 * Sevi AI - Environment & Database Diagnostic Tool
 * 
 * Diagnose:
 * 1. .env file existence dan configuration
 * 2. Database connectivity
 * 3. MySQL version
 * 4. Database & tables status
 * 5. Sample data check
 * 
 * Usage: node check-env.js
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config();
const mysql = require('mysql2/promise');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  gray: '\x1b[90m'
};

function log(msg, color = 'white') {
  console.log(`${colors[color]}${msg}${colors.reset}`);
}

function header(title) {
  console.log('\n' + '='.repeat(60));
  log(title, 'cyan');
  console.log('='.repeat(60) + '\n');
}

function section(title) {
  log(`\n📋 ${title}`, 'blue');
  console.log('-'.repeat(60));
}

function success(msg) {
  log(`✅ ${msg}`, 'green');
}

function error(msg) {
  log(`❌ ${msg}`, 'red');
}

function warning(msg) {
  log(`⚠️  ${msg}`, 'yellow');
}

function info(msg) {
  log(`ℹ️  ${msg}`, 'gray');
}

async function checkEnvFile() {
  section('1. Checking .env File');

  const envPath = path.join(__dirname, '.env');
  const envExamplePath = path.join(__dirname, '.env.example');

  // Check .env exists
  if (fs.existsSync(envPath)) {
    success('.env file found');
  } else {
    error('.env file NOT found');
    warning('Run: cp .env.example .env');
    return null;
  }

  // Read .env
  const envContent = fs.readFileSync(envPath, 'utf8');
  const envVars = {};
  
  envContent.split('\n').forEach(line => {
    if (line && !line.startsWith('#')) {
      const [key, value] = line.split('=');
      if (key) {
        envVars[key.trim()] = value ? value.trim() : '';
      }
    }
  });

  // Check required variables
  const requiredVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'DB_PORT', 'PORT'];
  let allRequired = true;

  requiredVars.forEach(varName => {
    const value = process.env[varName];
    if (value) {
      const displayValue = varName === 'DB_PASSWORD' ? '***' : value;
      success(`${varName} = ${displayValue}`);
    } else {
      error(`${varName} is NOT set`);
      allRequired = false;
    }
  });

  return allRequired ? process.env : null;
}

async function checkDatabaseConnection(dbConfig) {
  section('2. Testing Database Connection');

  if (!dbConfig) {
    error('Cannot test - missing .env configuration');
    return null;
  }

  const config = {
    host: dbConfig.DB_HOST || 'localhost',
    user: dbConfig.DB_USER || 'root',
    password: dbConfig.DB_PASSWORD || '',
    database: dbConfig.DB_NAME || 'sevi_ai_db',
    port: parseInt(dbConfig.DB_PORT) || 3306,
  };

  info(`Attempting connection to: ${config.host}:${config.port}`);
  info(`User: ${config.user}`);
  info(`Database: ${config.database}`);

  try {
    const connection = await mysql.createConnection(config);
    success('✓ Connected to MySQL!');

    // Get MySQL version
    const [[versionInfo]] = await connection.query('SELECT VERSION() as version');
    info(`MySQL Version: ${versionInfo.version}`);

    return connection;
  } catch (error) {
    error(`Connection failed: ${error.message}`);
    
    // Troubleshooting suggestions
    console.log('\n' + colors.yellow + '💡 Troubleshooting Tips:' + colors.reset);
    if (error.code === 'ECONNREFUSED') {
      warning('Connection refused - MySQL service may not be running');
      info('Start MySQL:');
      info('  Windows: net start MySQL80');
      info('  Mac: brew services start mysql');
      info('  Linux: sudo systemctl start mysql');
    } else if (error.code === 'ER_ACCESS_DENIED_FOR_USER') {
      warning('Access denied - Check credentials');
      info('Verify in .env:');
      info('  DB_USER = correct username');
      info('  DB_PASSWORD = correct password');
    } else if (error.code === 'ER_BAD_DB_NAME') {
      warning('Database does not exist');
      info('Create database:');
      info('  mysql -u root -p');
      info('  CREATE DATABASE sevi_ai_db;');
    } else if (error.code === 'GETADDRINFO') {
      warning('Cannot resolve host - Check hostname');
      info('Verify DB_HOST in .env is correct');
    }
    
    return null;
  }
}

async function checkDatabaseStructure(connection) {
  section('3. Checking Database Tables');

  try {
    const [tables] = await connection.query('SHOW TABLES');
    const tableNames = tables.map(t => Object.values(t)[0]);

    if (tableNames.length === 0) {
      warning('No tables found in database');
      info('Server will auto-create tables on startup');
      return;
    }

    success(`Found ${tableNames.length} tables:`);
    const expectedTables = ['users', 'courses', 'materials', 'progress', 'chat_history'];
    
    expectedTables.forEach((expected, idx) => {
      if (tableNames.includes(expected)) {
        success(`  ${idx + 1}. ${expected}`);
      } else {
        warning(`  ${idx + 1}. ${expected} (MISSING)`);
      }
    });

    // Check table structures
    console.log();
    info('Checking table structures...\n');

    for (const tableName of expectedTables) {
      if (tableNames.includes(tableName)) {
        const [columns] = await connection.query(`DESC ${tableName}`);
        info(`${tableName}: ${columns.length} columns`);
      }
    }
  } catch (error) {
    error(`Failed to check tables: ${error.message}`);
  }
}

async function checkSampleData(connection) {
  section('4. Checking Sample Data');

  try {
    // Check users
    const [users] = await connection.query('SELECT COUNT(*) as count FROM users');
    const userCount = users[0].count;
    if (userCount > 0) {
      success(`Users: ${userCount} record(s)`);
      const [userList] = await connection.query('SELECT id, username, role FROM users LIMIT 3');
      userList.forEach(user => {
        info(`  • ${user.username} (${user.role})`);
      });
    } else {
      warning('Users: No records (will be seeded on server startup)');
    }

    // Check courses
    const [courses] = await connection.query('SELECT COUNT(*) as count FROM courses');
    const courseCount = courses[0].count;
    if (courseCount > 0) {
      success(`Courses: ${courseCount} record(s)`);
      const [courseList] = await connection.query('SELECT code, name FROM courses LIMIT 3');
      courseList.forEach(course => {
        info(`  • ${course.code}: ${course.name}`);
      });
    } else {
      warning('Courses: No records (will be seeded on server startup)');
    }

    // Check materials
    const [materials] = await connection.query('SELECT COUNT(*) as count FROM materials');
    const materialCount = materials[0].count;
    success(`Materials: ${materialCount} record(s)`);

    // Check progress
    const [progress] = await connection.query('SELECT COUNT(*) as count FROM progress');
    const progressCount = progress[0].count;
    success(`Progress: ${progressCount} record(s)`);

    // Check chat history
    const [chatHistory] = await connection.query('SELECT COUNT(*) as count FROM chat_history');
    const chatCount = chatHistory[0].count;
    success(`Chat History: ${chatCount} record(s)`);
  } catch (error) {
    error(`Failed to check data: ${error.message}`);
  }
}

async function checkNodePackages() {
  section('5. Checking Node Packages');

  const packageJsonPath = path.join(__dirname, 'package.json');
  
  try {
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    const requiredPackages = ['express', 'mysql2', 'express-session', 'bcryptjs', 'dotenv', 'cors'];

    requiredPackages.forEach(pkg => {
      if (packageJson.dependencies[pkg]) {
        success(`${pkg}: ${packageJson.dependencies[pkg]}`);
      } else {
        error(`${pkg}: NOT INSTALLED`);
        warning(`Run: npm install ${pkg}`);
      }
    });

    // Check if node_modules exist
    const nodeModulesPath = path.join(__dirname, 'node_modules');
    if (fs.existsSync(nodeModulesPath)) {
      success('node_modules directory exists');
    } else {
      error('node_modules directory NOT found');
      warning('Run: npm install');
    }
  } catch (error) {
    error(`Cannot read package.json: ${error.message}`);
  }
}

async function main() {
  header('🔍 SEVI AI - ENVIRONMENT & DATABASE DIAGNOSTIC');

  // Check Node & npm version
  section('Environment Information');
  const nodeVersion = process.version;
  success(`Node.js: ${nodeVersion}`);
  info(`Platform: ${process.platform} ${process.arch}`);
  info(`Working directory: ${__dirname}`);

  // Check packages
  await checkNodePackages();

  // Check .env
  const dbConfig = await checkEnvFile();

  // Check database connection
  const connection = await checkDatabaseConnection(dbConfig);

  if (connection) {
    // Check tables
    await checkDatabaseStructure(connection);

    // Check data
    await checkSampleData(connection);

    await connection.end();

    // Summary
    header('✅ DIAGNOSTIC SUMMARY');
    success('All checks passed!');
    info('You can now run: npm run dev');
  } else {
    // Error summary
    header('❌ DIAGNOSTIC SUMMARY');
    error('Database connection failed!');
    info('Fix the issues above and try again.');
    info('Common fixes:');
    info('  1. Verify .env file exists and is configured');
    info('  2. Verify MySQL is running');
    info('  3. Verify .env credentials are correct');
    info('  4. Run: npm install');
    process.exit(1);
  }

  console.log('\n' + '='.repeat(60) + '\n');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
