const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware d'authentification
const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Accès non autorisé - Token manquant'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Token invalide ou utilisateur inactif'
      });
    }

    req.user = {
      userId: user._id,
      role: user.role,
      email: user.email
    };

    next();
  } catch (error) {
    console.error('Erreur authentification:', error);
    res.status(401).json({
      success: false,
      message: 'Token invalide'
    });
  }
};

// Middleware d'autorisation par rôle
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentification requise'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Accès interdit - Permissions insuffisantes'
      });
    }

    next();
  };
};

// Middleware pour vérifier si l'utilisateur est propriétaire de la ressource
const checkOwnership = (resourceModel, resourceIdParam = 'id') => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params[resourceIdParam];
      const resource = await resourceModel.findById(resourceId);

      if (!resource) {
        return res.status(404).json({
          success: false,
          message: 'Ressource non trouvée'
        });
      }

      // Vérifier si l'utilisateur est propriétaire ou admin
      const isOwner = resource.createdBy?.toString() === req.user.userId;
      const isAdmin = req.user.role === 'admin';

      if (!isOwner && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Accès interdit - Vous n\'êtes pas propriétaire de cette ressource'
        });
      }

      req.resource = resource;
      next();
    } catch (error) {
      console.error('Erreur vérification propriété:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de la vérification des permissions'
      });
    }
  };
};

// Middleware pour les organisateurs (vérifie si l'utilisateur peut créer des événements)
const canCreateEvents = (req, res, next) => {
  const allowedRoles = ['organisateur', 'admin'];
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Seuls les organisateurs et administrateurs peuvent créer des événements'
    });
  }
  next();
};

// Middleware pour vérifier si l'utilisateur peut s'inscrire à un événement
const canRegisterToEvent = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const Event = require('../models/Event');
    const Registration = require('../models/Registration');

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Événement non trouvé'
      });
    }

    // Vérifier si l'événement est encore ouvert aux inscriptions
    if (!event.canRegister) {
      return res.status(400).json({
        success: false,
        message: 'Les inscriptions à cet événement sont closes'
      });
    }

    // Vérifier si l'utilisateur n'est pas déjà inscrit
    const existingRegistration = await Registration.findOne({
      user: req.user.userId,
      event: eventId
    });

    if (existingRegistration) {
      return res.status(400).json({
        success: false,
        message: 'Vous êtes déjà inscrit à cet événement'
      });
    }

    req.event = event;
    next();
  } catch (error) {
    console.error('Erreur vérification inscription:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la vérification de l\'inscription'
    });
  }
};

// Middleware optionnel (ne bloque pas si non authentifié)
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
      const user = await User.findById(decoded.userId);

      if (user && user.isActive) {
        req.user = {
          userId: user._id,
          role: user.role,
          email: user.email
        };
      }
    }

    next();
  } catch (error) {
    // Ignorer les erreurs d'authentification pour ce middleware optionnel
    next();
  }
};

module.exports = {
  authenticate,
  authorize,
  checkOwnership,
  canCreateEvents,
  canRegisterToEvent,
  optionalAuth
};
