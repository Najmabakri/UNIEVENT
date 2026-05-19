const User = require('../models/user.model');

const AuthController = {
  async register(req, res) {
    try {
      const { prenom, nom, email, password, universite, role } = req.body;
      if (!prenom || !nom || !email || !password || !universite || !role)
        return res.status(400).json({ message: 'Tous les champs sont obligatoires.' });
      if (password.length < 8)
        return res.status(400).json({ message: 'Mot de passe trop court (8 car. min).' });
      const existing = await User.findByEmail(email);
      if (existing) return res.status(409).json({ message: 'Cet email est deja utilise.' });
      const userId = await User.create({ prenom, nom, email, password, universite, role });
      req.session.userId = userId;
      return res.status(201).json({ message: 'Compte cree avec succes.', userId, role });
    } catch (err) {
      console.error('register error:', err);
      return res.status(500).json({ message: 'Erreur serveur.' });
    }
  },
  async login(req, res) {
    try {
      const { email, password } = req.body;
      console.log(`🔑 Tentative de connexion pour : ${email}`);
      
      if (!email || !password) return res.status(400).json({ message: 'Email et mot de passe requis.' });
      
      const user = await User.findByEmail(email.trim().toLowerCase());
      if (!user) {
        console.log('❌ Utilisateur non trouvé dans la base.');
        return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
      }
      
      const valid = await User.verifyPassword(password, user.password);
      if (!valid) {
        console.log('❌ Mot de passe incorrect.');
        return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
      }
      
      console.log('✅ Connexion réussie !');
      req.session.userId = user.id;
      const { password: _pw, ...safeUser } = user;
      return res.json({ message: 'Connexion reussie.', user: safeUser });
    } catch (err) {
      console.error('login error:', err);
      return res.status(500).json({ message: 'Erreur serveur.' });
    }
  },
  async logout(req, res) {
    req.session.destroy(() => { res.clearCookie('connect.sid'); return res.json({ message: 'Deconnecte.' }); });
  },
  async me(req, res) {
    try {
      const user = await User.findById(req.session.userId);
      if (!user) return res.status(404).json({ message: 'Utilisateur introuvable.' });
      return res.json({ user });
    } catch (err) { return res.status(500).json({ message: 'Erreur serveur.' }); }
  },
};
module.exports = AuthController;
