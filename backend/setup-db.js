// ===================================
// SETUP DATABASE SCRIPT
// ===================================

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config();

async function setupDatabase() {
  try {
    console.log('🔄 Connecting to MySQL...');

    // Connect without database first
    let connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
    });

    console.log('✅ Connected to MySQL');

    const dbName = process.env.DB_NAME || 'football_app';

    // Drop database if exists
    console.log(`📝 Dropping existing database '${dbName}' if exists...`);
    try {
      await connection.query(`DROP DATABASE IF EXISTS ${dbName}`);
      console.log(`✅ Old database dropped`);
    } catch (err) {
      console.log('⚠️ Drop database warning:', err.message);
    }

    // Create database
    console.log(`📝 Creating database '${dbName}'...`);
    await connection.query(
      `CREATE DATABASE ${dbName} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    console.log(`✅ Database '${dbName}' created`);

    // Close and reconnect to new database
    await connection.end();
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: dbName,
    });

    console.log(`✅ Connected to database '${dbName}'`);

    // Read and execute schema
    console.log('📊 Creating tables...');
    const schemaPath = path.join(__dirname, 'database', 'schema.sql');
    let schema = fs.readFileSync(schemaPath, 'utf8');

    // Split queries by semicolon and execute each
    const queries = schema
      .split(';')
      .map((q) => q.trim())
      .filter((q) => q && !q.startsWith('--') && q.length > 0);

    let successCount = 0;
    for (const query of queries) {
      try {
        await connection.query(query);
        successCount++;
      } catch (err) {
        console.error('❌ Query error:', err.message.substring(0, 80));
        throw err;
      }
    }

    console.log(`✅ Tables created successfully (${successCount} queries executed)`);

    // Read and execute seed data
    console.log('🌱 Seeding data...');
    const seedPath = path.join(__dirname, 'database', 'seed.sql');
    let seed = fs.readFileSync(seedPath, 'utf8');

    const seedQueries = seed
      .split(';')
      .map((q) => q.trim())
      .filter((q) => q && !q.startsWith('--'));

    for (const query of seedQueries) {
      try {
        await connection.query(query);
      } catch (err) {
        // Ignore seed errors like duplicate inserts
        console.log('⚠️ Seed warning:', err.message.substring(0, 50) + '...');
      }
    }

    console.log('✅ Seed data imported successfully');

    await connection.end();

    console.log('\n🎉 Database setup complete!');
    console.log('\n📊 Test Accounts:');
    console.log('   Admin: admin@gmail.com / 123456');
    console.log('   User:  user@gmail.com / 123456');
    console.log('\n🚀 You can now run:');
    console.log('   npm start  (start backend server)');
    console.log('   npm run dev (start both backend and frontend)\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Setup failed:', err);
    process.exit(1);
  }
}

setupDatabase();
