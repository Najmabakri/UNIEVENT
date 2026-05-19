/**
 * UniEvent — Routes API pour les fonctionnalités IA
 */

const express = require('express');
const router = express.Router();
const aiRecommendation = require('../services/ai-recommendation-simple.service');
const aiChatbot = require('../services/ai-chatbot-simple.service');
const aiContent = require('../services/aiContentService');
// const aiMatching = require('../services/ai-matching.service');
const aiMatching = { 
  calculateUserEventCompatibility: () => 0.8, 
  getCollaborativeRecommendations: () => [], 
  calculateEventCompatibility: () => 0.5 
}; // Mock pour permettre le démarrage
const { requireAuth } = require('../middlewares/auth.middleware');

/**
 * GET /api/ai/recommendations
 * Obtenir des recommandations d'événements personnalisées
 */
router.get('/recommendations', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    const limit = parseInt(req.query.limit) || 5;
    
    const recommendations = await aiRecommendation.getRecommendations(userId, limit);
    
    res.json({
      success: true,
      recommendations,
      count: recommendations.length
    });
  } catch (error) {
    console.error('Erreur recommandations IA:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la génération des recommandations'
    });
  }
});

/**
 * POST /api/ai/chatbot
 * Interface du chatbot IA
 */
router.post('/chatbot', async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.session.userId || null;
    
    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Le message est requis'
      });
    }
    
    const response = await aiChatbot.processMessage(message, userId);
    
    res.json({
      success: true,
      response
    });
  } catch (error) {
    console.error('Erreur chatbot IA:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du traitement du message'
    });
  }
});

/**
 * POST /api/ai/generate-description
 * Générer une description optimisée pour un événement
 */
router.post('/generate-description', async (req, res) => {
  try {
    const { event } = req.body;
    
    if (!event) {
      return res.status(400).json({
        success: false,
        message: 'Les données de l\'événement sont requises'
      });
    }
    
    const description = aiContent.generateOptimizedDescription(event);
    const tags = aiContent.generateTags(event);
    const socialTitle = aiContent.generateSocialTitle(event);
    const socialDescription = aiContent.generateSocialDescription(event);
    
    res.json({
      success: true,
      content: {
        description,
        tags,
        socialTitle,
        socialDescription
      }
    });
  } catch (error) {
    console.error('Erreur génération description IA:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la génération du contenu'
    });
  }
});

/**
 * POST /api/ai/improve-description
 * Améliorer une description existante
 */
router.post('/improve-description', async (req, res) => {
  try {
    const { description } = req.body;
    if (!description) return res.status(400).json({ success: false, message: 'Texte requis' });
    
    const improved = await aiContent.improveDescription(description);
    
    res.json({ success: true, improved });
  } catch (error) {
    console.error('Erreur IA:', error);
    res.status(500).json({ success: false, message: 'Erreur IA' });
  }
});

/**
 * GET /api/ai/compatibility/:eventId
 * Calculer la compatibilité utilisateur-événement
 */
router.get('/compatibility/:eventId', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    const eventId = req.params.eventId;
    
    // Récupérer les détails de l'événement
    const Event = require('../models/event.model');
    const event = await Event.findById(eventId);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Événement introuvable'
      });
    }
    
    const compatibility = await aiMatching.calculateUserEventCompatibility(userId, event);
    
    res.json({
      success: true,
      compatibility,
      event: {
        id: event.id,
        title: event.title,
        category: event.category,
        date: event.date,
        location: event.location
      }
    });
  } catch (error) {
    console.error('Erreur calcul compatibilité IA:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du calcul de compatibilité'
    });
  }
});

/**
 * GET /api/ai/user-profile
 * Analyser le profil utilisateur
 */
router.get('/user-profile', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    const preferences = await aiRecommendation.analyzeUserPreferences(userId);
    
    res.json({
      success: true,
      profile: preferences
    });
  } catch (error) {
    console.error('Erreur analyse profil IA:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'analyse du profil'
    });
  }
});

/**
 * GET /api/ai/collaborative-recommendations
 * Obtenir des recommandations collaboratives
 */
router.get('/collaborative-recommendations', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    const limit = parseInt(req.query.limit) || 5;
    
    const recommendations = await aiMatching.getCollaborativeRecommendations(userId, limit);
    
    res.json({
      success: true,
      recommendations,
      count: recommendations.length
    });
  } catch (error) {
    console.error('Erreur recommandations collaboratives IA:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la génération des recommandations collaboratives'
    });
  }
});

/**
 * POST /api/ai/analyze-sentiment
 * Analyser le sentiment d'un texte
 */
router.post('/analyze-sentiment', async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'Le texte est requis'
      });
    }
    
    const sentiment = aiContent.analyzeSentiment(text);
    
    res.json({
      success: true,
      sentiment
    });
  } catch (error) {
    console.error('Erreur analyse sentiment IA:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'analyse de sentiment'
    });
  }
});

/**
 * GET /api/ai/similar-events/:eventId
 * Trouver des événements similaires
 */
router.get('/similar-events/:eventId', async (req, res) => {
  try {
    const eventId = req.params.eventId;
    const limit = parseInt(req.query.limit) || 5;
    
    // Récupérer l'événement de référence
    const Event = require('../models/event.model');
    const referenceEvent = await Event.findById(eventId);
    
    if (!referenceEvent) {
      return res.status(404).json({
        success: false,
        message: 'Événement introuvable'
      });
    }
    
    // Récupérer tous les événements et calculer la similarité
    const allEvents = await Event.getAll({ limit: 50 });
    const similarEvents = allEvents
      .filter(event => event.id !== parseInt(eventId))
      .map(event => ({
        ...event,
        similarityScore: aiMatching.calculateEventCompatibility(referenceEvent, event)
      }))
      .filter(event => event.similarityScore > 0.3)
      .sort((a, b) => b.similarityScore - a.similarityScore)
      .slice(0, limit);
    
    res.json({
      success: true,
      similarEvents,
      count: similarEvents.length
    });
  } catch (error) {
    console.error('Erreur recherche événements similaires IA:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la recherche d\'événements similaires'
    });
  }
});

/**
 * GET /api/ai/trending-events
 * Obtenir les événements tendances (basé sur l'IA)
 */
router.get('/trending-events', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    // Simuler une analyse de tendances
    const Event = require('../models/event.model');
    const allEvents = await Event.getAll({ limit: 50 });
    
    // Calculer un score de "tendance" basé sur plusieurs facteurs
    const trendingEvents = allEvents
      .filter(event => {
        const eventDate = new Date(event.date);
        const now = new Date();
        return eventDate > now && eventDate <= new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 jours
      })
      .map(event => {
        // Score basé sur la catégorie, la date, et la capacité
        let trendScore = 0;
        
        // Les hackathons et conférences sont plus tendances
        if (event.category === 'hackathon') trendScore += 0.3;
        if (event.category === 'conference') trendScore += 0.2;
        
        // Les événements bientôt sont plus tendances
        const daysUntil = Math.ceil((new Date(event.date) - new Date()) / (1000 * 60 * 60 * 24));
        if (daysUntil <= 7) trendScore += 0.3;
        else if (daysUntil <= 14) trendScore += 0.2;
        
        // Les événements avec plus de capacité sont plus populaires
        if (event.capacity > 100) trendScore += 0.2;
        
        return { ...event, trendScore };
      })
      .sort((a, b) => b.trendScore - a.trendScore)
      .slice(0, limit);
    
    res.json({
      success: true,
      trendingEvents,
      count: trendingEvents.length
    });
  } catch (error) {
    console.error('Erreur événements tendances IA:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des événements tendances'
    });
  }
});

module.exports = router;
