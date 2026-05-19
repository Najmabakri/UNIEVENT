const Event = require('../models/event.model');

const EventController = {
  async getAll(req, res) {
    try {
      const { category, search, limit, offset } = req.query;
      let events = await Event.getAll({ category, search, limit, offset });
      
      // Ajouter des images Pexels dynamiquement
      const PexelsService = require('../services/pexels.service');
      events = await Promise.all(events.map(async (event) => {
        const photos = await PexelsService.searchPhotos(event.category || event.title);
        return {
          ...event,
          image_url: photos[0]?.url || 'https://images.pexels.com/photos/2333332/pexels-photo-2333332.jpeg'
        };
      }));

      return res.json({ success: true, events });
    } catch (err) {
      console.error('GetAll Events Error:', err);
      return res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
  },
  async getById(req, res) {
    try {
      const event = await Event.findById(req.params.id);
      if (!event) return res.status(404).json({ success: false, message: 'Evenement introuvable.' });
      return res.json({ success: true, event });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
  },
  async register(req, res) {
    try {
      await Event.registerUser(req.params.id, req.session.userId);
      return res.json({ success: true, message: 'Inscription confirmee.' });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
  },
  async myRegistrations(req, res) {
    try {
      const events = await Event.getUserRegistrations(req.session.userId);
      return res.json({ success: true, registrations: events });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
  },
  async myCreated(req, res) {
    try {
      const events = await Event.getCreatedByUser(req.session.userId);
      return res.json({ success: true, events });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
  },
  async create(req, res) {
    try {
      const { title, description, category, date, location, capacity } = req.body;
      const organizerId = req.session.userId;
      
      const eventId = await Event.create({
        title, description, category, date, location, capacity,
        createdBy: organizerId
      });
      
      return res.status(201).json({ 
        success: true, 
        message: 'Événement créé avec succès !',
        eventId 
      });
    } catch (err) {
      console.error('Create Event Error:', err);
      return res.status(500).json({ success: false, message: 'Erreur lors de la création.' });
    }
  },
  async unregister(req, res) {
    try {
      await Event.unregisterUser(req.params.id, req.session.userId);
      return res.json({ success: true, message: 'Inscription annulée.' });
    } catch (err) {
      console.error('Unregister Error:', err);
      return res.status(500).json({ success: false, message: 'Erreur lors de l\'annulation.' });
    }
  },
};
module.exports = EventController;
