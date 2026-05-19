/**
 * UniEvent — Modèle Utilisateur
 */

const db = require('../config/db-sqlite');
const bcrypt = require('bcryptjs');

const User = {
  async findByEmail(email) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE email = ?', [email], (err, row) => {
        if (err) reject(err);
        else resolve(row || null);
      });
    });
  },

  async findById(id) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT id, prenom, nom, email, universite, role, created_at FROM users WHERE id = ?',
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row || null);
        }
      );
    });
  },

  async create({ prenom, nom, email, password, universite, role = 'etudiant' }) {
    const hashedPassword = await bcrypt.hash(password, 12);
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO users (prenom, nom, email, password, universite, role) VALUES (?, ?, ?, ?, ?, ?)',
        [prenom, nom, email, hashedPassword, universite, role],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
  },

  async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  },
};

module.exports = User;
