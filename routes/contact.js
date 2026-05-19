/**
 * UniEvent — Routes pour le formulaire de contact
 */

const express = require('express');
const router = express.Router();
const db = require('../config/db-sqlite');

/**
 * POST /api/contact
 * Enregistrer un nouveau message de contact
 */
router.post('/', (req, res) => {
  const { nom, email, sujet, message } = req.body;

  if (!nom || !email || !message) {
    return res.status(400).json({
      success: false,
      message: 'Veuillez remplir tous les champs obligatoires (Nom, Email, Message).'
    });
  }

  const query = `INSERT INTO contacts (nom, email, sujet, message) VALUES (?, ?, ?, ?)`;
  const params = [nom, email, sujet, message];

  db.run(query, params, function(err) {
    if (err) {
      console.error('Erreur lors de l\'enregistrement du contact:', err.message);
      return res.status(500).json({
        success: false,
        message: 'Une erreur est survenue lors de l\'envoi du message.'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Votre message a été envoyé avec succès ! Nous vous répondrons dans les plus brefs délais.',
      contactId: this.lastID
    });
  });
});

/**
 * GET /api/contact (Admin seulement - Optionnel)
 * Liste des messages reçus
 */
router.get('/', (req, res) => {
  // Ici on pourrait ajouter une vérification de rôle admin
  db.all('SELECT * FROM contacts ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
    res.json({ success: true, messages: rows });
  });
});

module.exports = router;
