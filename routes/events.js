const express = require('express');
const router = express.Router();
const EventController = require('../controllers/eventController');
const { authenticate, authorize, canCreateEvents, canRegisterToEvent, checkOwnership } = require('../middlewares/auth');
const Event = require('../models/Event');

// Routes publiques (lecture seule)
router.get('/', EventController.getEvents);
router.get('/upcoming', EventController.getEvents); // Événements à venir
router.get('/search', EventController.getEvents); // Recherche d'événements
router.get('/:id', EventController.getEventById);

// Routes protégées - inscription aux événements
router.post('/:eventId/register', authenticate, canRegisterToEvent, EventController.registerToEvent);
router.delete('/:eventId/register', authenticate, EventController.cancelRegistration);

// Routes protégées - QR Code
router.post('/scan-qr', authenticate, authorize('organisateur', 'admin'), EventController.scanQRCode);

// Routes organisateurs et admins
router.post('/', authenticate, canCreateEvents, EventController.createEvent);
router.get('/my-events', authenticate, authorize('organisateur', 'admin'), EventController.getMyEvents);
router.get('/my-registrations', authenticate, EventController.getMyRegistrations);
router.get('/:eventId/participants', authenticate, checkOwnership(Event, 'eventId'), EventController.getEventParticipants);

// Routes CRUD avec vérification de propriété
router.put('/:id', authenticate, checkOwnership(Event, 'id'), EventController.updateEvent);
router.delete('/:id', authenticate, checkOwnership(Event, 'id'), EventController.deleteEvent);

module.exports = router;
