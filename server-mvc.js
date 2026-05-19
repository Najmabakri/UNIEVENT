/**
 * UniEvent — Serveur Express avec Architecture MVC Stricte
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/database');

// Importer les routes
const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const aiRoutes = require('./routes/ai');

const app = express();
const PORT = process.env.PORT || 3000;

// ---- Connexion à la base de données ----
connectDB();

// ---- Middlewares ----
app.use(cors({ 
  origin: process.env.FRONTEND_URL || 'http://localhost:3000', 
  credentials: true 
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ---- Middleware de logging ----
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ---- Routes API ----
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/ai', aiRoutes);

// ---- Routes des pages statiques ----
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'index.html'));
});

app.get('/events.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'events.html'));
});

app.get('/event-details.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'event-details.html'));
});

app.get('/ai-recommendations.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'ai-recommendations.html'));
});

app.get('/dashboard.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'dashboard.html'));
});

app.get('/login.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'login.html'));
});

app.get('/register.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'register.html'));
});

app.get('/about.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'about.html'));
});

app.get('/contact.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'contact.html'));
});

// ---- Servir les fichiers statiques ----
app.use('/css', express.static(path.join(__dirname, '..', 'frontend', 'css')));
app.use('/js', express.static(path.join(__dirname, '..', 'frontend', 'js')));
app.use('/images', express.static(path.join(__dirname, '..', 'frontend', 'images')));

// ---- Route de santé ----
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// ---- Middleware de gestion des erreurs 404 ----
app.use('*', (req, res) => {
  // Si c'est une requête API, retourner une erreur 404
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({
      success: false,
      message: 'Route API non trouvée'
    });
  }
  
  // Sinon, servir la page d'accueil (SPA behavior)
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'index.html'));
});

// ---- Middleware de gestion des erreurs ----
app.use((error, req, res, next) => {
  console.error('Erreur serveur:', error);
  
  // Erreur de validation Mongoose
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map(err => err.message);
    return res.status(400).json({
      success: false,
      message: 'Erreur de validation',
      errors: messages
    });
  }
  
  // Erreur de duplication (email unique)
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Cette ressource existe déjà'
    });
  }
  
  // Erreur JWT
  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Token invalide'
    });
  }
  
  // Erreur par défaut
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Erreur serveur interne',
    error: process.env.NODE_ENV === 'development' ? error.stack : undefined
  });
});

// ---- Démarrage du serveur ----
const server = app.listen(PORT, () => {
  console.log(`🚀 UniEvent MVC Server démarré sur http://localhost:${PORT}`);
  console.log(`📊 Mode: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🗄️  Base de données: MongoDB`);
  console.log(`🔐 Authentification: JWT`);
  console.log(`🤖 IA Services: Activés`);
});

// ---- Gestion gracieuse de l'arrêt ----
process.on('SIGTERM', () => {
  console.log('🛑 Signal SIGTERM reçu, arrêt gracieux...');
  server.close(() => {
    console.log('✅ Serveur arrêté');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🛑 Signal SIGINT reçu, arrêt gracieux...');
  server.close(() => {
    console.log('✅ Serveur arrêté');
    process.exit(0);
  });
});

module.exports = app;
