const User = require('../models/User');
const jwt = require('jsonwebtoken');

class AuthController {
  // Inscription d'un nouvel utilisateur
  static async register(req, res) {
    try {
      const { prenom, nom, email, password, universite, role = 'etudiant', telephone } = req.body;

      // Validation des données
      if (!prenom || !nom || !email || !password || !universite) {
        return res.status(400).json({
          success: false,
          message: 'Tous les champs obligatoires doivent être remplis'
        });
      }

      // Vérifier si l'email existe déjà
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'Cet email est déjà utilisé'
        });
      }

      // Créer le nouvel utilisateur
      const user = new User({
        prenom,
        nom,
        email,
        password,
        universite,
        role,
        telephone
      });

      await user.save();

      // Générer le token JWT
      const token = jwt.sign(
        { userId: user._id, role: user.role },
        process.env.JWT_SECRET || 'fallback_secret',
        { expiresIn: '7d' }
      );

      res.status(201).json({
        success: true,
        message: 'Compte créé avec succès',
        data: {
          user: user.toPublicJSON(),
          token,
          role: user.role
        }
      });

    } catch (error) {
      console.error('Erreur inscription:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de l\'inscription',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Connexion d'un utilisateur
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email et mot de passe sont requis'
        });
      }

      // Trouver l'utilisateur avec le mot de passe
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Email ou mot de passe incorrect'
        });
      }

      // Vérifier si le compte est actif
      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Ce compte a été désactivé'
        });
      }

      // Vérifier le mot de passe
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Email ou mot de passe incorrect'
        });
      }

      // Générer le token JWT
      const token = jwt.sign(
        { userId: user._id, role: user.role },
        process.env.JWT_SECRET || 'fallback_secret',
        { expiresIn: '7d' }
      );

      // Mettre à jour la dernière connexion
      user.lastLogin = new Date();
      await user.save();

      res.json({
        success: true,
        message: 'Connexion réussie',
        data: {
          user: user.toPublicJSON(),
          token,
          role: user.role
        }
      });

    } catch (error) {
      console.error('Erreur connexion:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de la connexion',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Obtenir le profil de l'utilisateur connecté
  static async getProfile(req, res) {
    try {
      const user = await User.findById(req.user.userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Utilisateur non trouvé'
        });
      }

      res.json({
        success: true,
        data: {
          user: user.toPublicJSON()
        }
      });

    } catch (error) {
      console.error('Erreur profil:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de la récupération du profil'
      });
    }
  }

  // Mettre à jour le profil
  static async updateProfile(req, res) {
    try {
      const { prenom, nom, telephone, preferences } = req.body;
      const userId = req.user.userId;

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Utilisateur non trouvé'
        });
      }

      // Mettre à jour les champs autorisés
      if (prenom) user.prenom = prenom;
      if (nom) user.nom = nom;
      if (telephone !== undefined) user.telephone = telephone;
      if (preferences) user.preferences = { ...user.preferences, ...preferences };

      await user.save();

      res.json({
        success: true,
        message: 'Profil mis à jour avec succès',
        data: {
          user: user.toPublicJSON()
        }
      });

    } catch (error) {
      console.error('Erreur mise à jour profil:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de la mise à jour du profil'
      });
    }
  }

  // Changer le mot de passe
  static async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user.userId;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          message: 'Le mot de passe actuel et le nouveau mot de passe sont requis'
        });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({
          success: false,
          message: 'Le nouveau mot de passe doit contenir au moins 8 caractères'
        });
      }

      const user = await User.findById(userId).select('+password');
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Utilisateur non trouvé'
        });
      }

      // Vérifier le mot de passe actuel
      const isCurrentPasswordValid = await user.comparePassword(currentPassword);
      if (!isCurrentPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Le mot de passe actuel est incorrect'
        });
      }

      // Mettre à jour le mot de passe
      user.password = newPassword;
      await user.save();

      res.json({
        success: true,
        message: 'Mot de passe changé avec succès'
      });

    } catch (error) {
      console.error('Erreur changement mot de passe:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur lors du changement de mot de passe'
      });
    }
  }

  // Déconnexion (coté client - suppression du token)
  static async logout(req, res) {
    try {
      // Dans une application avec token JWT, la déconnexion se fait coté client
      // On peut implémenter une blacklist de tokens si nécessaire
      res.json({
        success: true,
        message: 'Déconnexion réussie'
      });

    } catch (error) {
      console.error('Erreur déconnexion:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de la déconnexion'
      });
    }
  }

  // Obtenir tous les utilisateurs (admin uniquement)
  static async getAllUsers(req, res) {
    try {
      const { page = 1, limit = 10, role, universite, search } = req.query;
      const skip = (page - 1) * limit;

      // Construire le filtre
      const filter = { isActive: true };
      if (role) filter.role = role;
      if (universite) filter.universite = universite;
      if (search) {
        filter.$or = [
          { prenom: { $regex: search, $options: 'i' } },
          { nom: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ];
      }

      const users = await User.find(filter)
        .skip(skip)
        .limit(parseInt(limit))
        .sort({ createdAt: -1 });

      const total = await User.countDocuments(filter);

      res.json({
        success: true,
        data: {
          users: users.map(user => user.toPublicJSON()),
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          }
        }
      });

    } catch (error) {
      console.error('Erreur récupération utilisateurs:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de la récupération des utilisateurs'
      });
    }
  }

  // Désactiver un utilisateur (admin uniquement)
  static async deactivateUser(req, res) {
    try {
      const { userId } = req.params;

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Utilisateur non trouvé'
        });
      }

      user.isActive = false;
      await user.save();

      res.json({
        success: true,
        message: 'Utilisateur désactivé avec succès'
      });

    } catch (error) {
      console.error('Erreur désactivation utilisateur:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de la désactivation de l\'utilisateur'
      });
    }
  }
}

module.exports = AuthController;
