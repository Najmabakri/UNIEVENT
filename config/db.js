/**
 * UniEvent — Configuration base de données MySQL
 */

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     process.env.DB_PORT     || 3306,
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'unievent_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test de connexion au démarrage
(async () => {
  try {
    const conn = await pool.getConnection();
    console.log('✅ Base de données connectée');
    conn.release();
  } catch (err) {
    console.error('❌ Erreur base de données :', err.message);
  }
})();

module.exports = pool;
