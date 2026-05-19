/**
 * UniEvent — Configuration base de données SQLite
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Créer la base de données dans le dossier backend
const dbPath = path.join(__dirname, '..', 'unievent.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Erreur base de données SQLite :', err.message);
  } else {
    console.log('✅ Base de données SQLite connectée');
    initDatabase();
  }
});

// Initialiser la base de données avec les tables
function initDatabase() {
  db.serialize(() => {
    // Table utilisateurs
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      prenom TEXT NOT NULL,
      nom TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      universite TEXT NOT NULL,
      role TEXT DEFAULT 'etudiant',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) console.error('Erreur création table users:', err);
      else console.log('✅ Table users créée');
    });

    // Table événements
    db.run(`CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT DEFAULT 'autre',
      date DATETIME NOT NULL,
      location TEXT,
      capacity INTEGER DEFAULT 100,
      created_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id)
    )`, (err) => {
      if (err) console.error('Erreur création table events:', err);
      else {
        console.log('✅ Table events créée');
        // Insérer des données de test après création de la table
        insertTestEvents();
      }
    });

    // Table inscriptions
      db.run(`CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(event_id, user_id),
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`, (err) => {
      if (err) console.error('Erreur création table registrations:', err);
      else console.log('✅ Table registrations créée');
    });

    // Table contacts (NOUVEAU)
    db.run(`CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nom TEXT NOT NULL,
      email TEXT NOT NULL,
      sujet TEXT,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) console.error('Erreur création table contacts:', err);
      else console.log('✅ Table contacts créée');
    });

    // Insertion de 6 événements variés (UNIQUEMENT si la base est vide)
    db.get("SELECT COUNT(*) as count FROM events", (err, row) => {
      if (!err && row.count === 0) {
        console.log('📊 Base de données vide. Insertion des événements de base...');
        const stmt = db.prepare("INSERT INTO events (title, description, category, date, location, capacity) VALUES (?, ?, ?, ?, ?, ?)");
        
        stmt.run("Hackathon DevWeek 2025", "48h pour coder l'avenir de l'université.", "hackathon", "2025-06-15 09:00:00", "FST Casablanca", 200);
        stmt.run("Sommet IA & Éthique", "Conférence internationale sur l'impact de l'IA.", "conference", "2025-06-22 14:00:00", "Euro-Med Fès", 300);
        stmt.run("Workshop Design Sprint", "Maîtrisez la méthode Google en une journée.", "atelier", "2025-06-28 10:00:00", "UM5 Rabat", 30);
        stmt.run("Championnat Foot Inter-Fac", "La grande finale du tournoi universitaire.", "sport", "2025-07-10 16:00:00", "Stade de Tanger", 100);
        stmt.run("Festival UniSound", "Célébration culturelle et concerts live.", "culturel", "2025-07-05 20:00:00", "Jardin des Arts Marrakech", 500);
        stmt.run("Forum Recrutement 2025", "Rencontrez 50+ entreprises pour votre stage.", "conference", "2025-07-18 09:00:00", "Technopark Casablanca", 1000);
        
        stmt.finalize();
        console.log('✨ 6 événements de base insérés ! Vos futurs événements créés seront désormais sauvegardés.');
      }
    });

    // Création du compte Organisateur de test (Mot de passe: password123)
    const bcrypt = require('bcryptjs');
    const testEmail = 'org@test.ma';
    
    db.run("DELETE FROM users WHERE email = ?", [testEmail], () => {
      const hashedPw = bcrypt.hashSync('password123', 10); // 10 rounds pour être plus rapide
      const stmt = db.prepare("INSERT INTO users (prenom, nom, email, password, universite, role) VALUES (?, ?, ?, ?, ?, ?)");
      stmt.run("Mehdi", "Organisateur", testEmail.toLowerCase(), hashedPw, "EMSI", "organisateur");
      stmt.finalize(() => console.log('👤 Compte test (org@test.ma) réinitialisé avec password123'));
    });
  });
}

// Insérer des données de test
function insertTestEvents() {
  const testEvents = [
    ['DevWeek 2025', '48h de code et d\'innovation', 'hackathon', '2025-06-15 09:00:00', 'FST Casablanca', 200],
    ['IA & Societe', 'Enjeux ethiques de l\'IA', 'conference', '2025-06-22 14:00:00', 'ENSAM Meknes', 300],
    ['Design Sprint', 'Methode Google Ventures', 'atelier', '2025-06-28 09:00:00', 'UM5 Rabat', 30],
    ['Soiree des Nations', 'Celebration multiculturelle', 'culturel', '2025-07-05 19:00:00', 'UCA Marrakech', 500],
    ['Tournoi Inter-Facs', 'Competition sportive universitaire', 'sport', '2025-07-10 08:00:00', 'Campus FMPR', 0],
    ['Forum Emploi 2025', 'Rencontrez 50+ entreprises', 'conference', '2025-07-18 09:00:00', 'ISCAE Casablanca', 1000]
  ];

  const stmt = db.prepare("INSERT OR IGNORE INTO events (title, description, category, date, location, capacity) VALUES (?, ?, ?, ?, ?, ?)");
  testEvents.forEach(event => {
    stmt.run(event);
  });
  stmt.finalize((err) => {
    if (err) console.error('Erreur insertion données test:', err);
    else console.log('📊 Données de test insérées');
  });
}

module.exports = db;
