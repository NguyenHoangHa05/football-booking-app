require('dotenv').config();
const mysql = require('mysql2');

const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'football_app',
  multipleStatements: true,
});

db.connect((err) => {
  if (err) {
    console.error('❌ Kết nối DB thất bại:', err);
    setTimeout(() => db.connect(), 2000);
  } else {
    console.log('✅ Kết nối MySQL thành công');
  }
});

db.on('error', (err) => {
  console.error('Database error:', err);
  if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    db.connect();
  }
});

module.exports = db;
