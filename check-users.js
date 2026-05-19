const db = require('./config/db-sqlite.js');

// Vérifier les utilisateurs dans la base de données
db.all("SELECT * FROM users", (err, rows) => {
  if (err) {
    console.error('Erreur:', err);
  } else {
    console.log('=== UTILISATEURS DANS LA BASE DE DONNÉES ===');
    if (rows.length === 0) {
      console.log('Aucun utilisateur trouvé dans la base de données.');
    } else {
      rows.forEach(user => {
        console.log(`ID: ${user.id}`);
        console.log(`Nom: ${user.prenom} ${user.nom}`);
        console.log(`Email: ${user.email}`);
        console.log(`Université: ${user.universite}`);
        console.log(`Rôle: ${user.role}`);
        console.log(`Créé le: ${user.created_at}`);
        console.log('---');
      });
    }
  }
  
  // Fermer la connexion
  db.close();
});
