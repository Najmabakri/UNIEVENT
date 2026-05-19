/**
 * UniEvent — Middleware d'authentification
 */

function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ message: 'Non authentifié. Veuillez vous connecter.' });
  }
  next();
}

module.exports = { requireAuth };
