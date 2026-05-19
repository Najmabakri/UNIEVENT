const express = require('express');
const router = express.Router();
const EventController = require('../controllers/event.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

router.get('/', EventController.getAll);
router.post('/', requireAuth, EventController.create); // Ajout de la création
router.get('/my-registrations', requireAuth, EventController.myRegistrations);
router.get('/my-created', requireAuth, EventController.myCreated);
router.get('/:id', EventController.getById);
router.post('/:id/register', requireAuth, EventController.register);
router.delete('/:id/register', requireAuth, EventController.unregister); // Nouvelle route d'annulation

module.exports = router;
