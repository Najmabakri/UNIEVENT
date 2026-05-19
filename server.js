/**
 * UniEvent — Serveur Express principal
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ---- Middlewares ----
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'dev_secret_change_me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 jours
  },
}));

// ---- Servir les fichiers statiques du frontend ----
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ---- Routes API ----
const authRoutes = require('./routes/auth.routes');
const eventRoutes = require('./routes/event.routes');
const aiRoutes = require('./routes/ai.routes');
const contactRoutes = require('./routes/contact');

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/contact', contactRoutes);

// ---- Routes des pages ----
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'index.html'));
});

app.get('/events.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'events.html'));
});

app.get('/ai-recommendations.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'ai-recommendations.html'));
});

app.get('/about.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'about.html'));
});

app.get('/contact.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'contact.html'));
});

app.get('/login.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'login.html'));
});

app.get('/register.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'register.html'));
});

app.get('/dashboard.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'dashboard.html'));
});

app.get('/admin.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'admin.html'));
});

app.get('/event-details.html', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'event-details.html'));
});

// ---- Fallback HTML ----
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'index.html'));
});

// ---- Démarrage ----
app.listen(PORT, () => {
  console.log(`✅ UniEvent lancé sur http://localhost:${PORT}`);
});
