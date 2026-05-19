const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { authenticate, authorize } = require('../middlewares/auth');

// Routes publiques
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);

// Routes protégées
router.get('/profile', authenticate, AuthController.getProfile);
router.put('/profile', authenticate, AuthController.updateProfile);
router.put('/change-password', authenticate, AuthController.changePassword);
router.post('/logout', authenticate, AuthController.logout);

// Routes administrateur uniquement
router.get('/users', authenticate, authorize('admin'), AuthController.getAllUsers);
router.patch('/users/:userId/deactivate', authenticate, authorize('admin'), AuthController.deactivateUser);

module.exports = router;
