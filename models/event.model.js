/**
 * UniEvent — Modèle Événement
 */

const db = require('../config/db-sqlite');

const Event = {
  async getAll({ category, search, limit = 20, offset = 0 } = {}) {
    return new Promise((resolve, reject) => {
      let query = 'SELECT * FROM events WHERE 1=1';
      const params = [];

      if (category && category !== 'all') {
        query += ' AND category = ?';
        params.push(category);
      }
      if (search) {
        query += ' AND (title LIKE ? OR description LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
      }

      query += ' ORDER BY date ASC LIMIT ? OFFSET ?';
      params.push(Number(limit), Number(offset));

      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  },

  async findById(id) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM events WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row || null);
      });
    });
  },

  async create({ title, description, category, date, location, capacity, createdBy }) {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO events (title, description, category, date, location, capacity, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [title, description, category, date, location, capacity, createdBy],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
  },

  async registerUser(eventId, userId) {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT OR IGNORE INTO registrations (event_id, user_id) VALUES (?, ?)',
        [eventId, userId],
        function(err) {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  },
  
  async unregisterUser(eventId, userId) {
    return new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM registrations WHERE event_id = ? AND user_id = ?',
        [eventId, userId],
        function(err) {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  },

  async getUserRegistrations(userId) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT e.*, r.registered_at 
        FROM events e 
        JOIN registrations r ON e.id = r.event_id 
        WHERE r.user_id = ? 
        ORDER BY e.date ASC
      `;
      db.all(query, [userId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  },

  async getCreatedByUser(userId) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT e.*, COUNT(r.id) as registrations
        FROM events e 
        LEFT JOIN registrations r ON e.id = r.event_id 
        WHERE e.created_by = ? 
        GROUP BY e.id 
        ORDER BY e.date ASC
      `;
      db.all(query, [userId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  },
};

module.exports = Event;
