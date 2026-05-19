/**
 * UniEvent — Service de recommandation IA (Version Simplifiée)
 * Utilise des algorithmes simples pour recommander des événements pertinents
 */

const natural = require('natural');
const Event = require('../models/event.model');

class AIRecommendationService {
  constructor() {
    this.tokenizer = new natural.WordTokenizer();
    this.tfidf = new natural.TfIdf();
  }

  /**
   * Analyse les préférences utilisateur basées sur son historique
   */
  async analyzeUserPreferences(userId) {
    try {
      const userEvents = await Event.getUserRegistrations(userId);
      
      if (userEvents.length === 0) {
        return this.getDefaultPreferences();
      }

      // Extraire les catégories et mots-clés des événements passés
      const categories = userEvents.map(event => event.category);
      const descriptions = userEvents.map(event => event.description || '');
      
      // Analyser la fréquence des catégories
      const categoryFrequency = {};
      categories.forEach(cat => {
        categoryFrequency[cat] = (categoryFrequency[cat] || 0) + 1;
      });

      // Extraire les mots-clés avec TF-IDF
      const keywords = this.extractKeywords(descriptions);

      return {
        categories: Object.keys(categoryFrequency).sort((a, b) => categoryFrequency[b] - categoryFrequency[a]),
        keywords: keywords.slice(0, 10),
        frequency: categoryFrequency
      };
    } catch (error) {
      console.error('Erreur analyse préférences:', error);
      return this.getDefaultPreferences();
    }
  }

  /**
   * Extrait les mots-clés importants des descriptions
   */
  extractKeywords(texts) {
    this.tfidf = new natural.TfIdf();
    
    texts.forEach(text => {
      if (text) {
        this.tfidf.addDocument(text);
      }
    });

    const keywords = [];
    if (this.tfidf.documents.length > 0) {
      this.tfidf.listTerms(0).forEach(item => {
        if (item.tfidf > 0.1) {
          keywords.push(item.term);
        }
      });
    }

    return keywords;
  }

  /**
   * Retourne les préférences par défaut pour les nouveaux utilisateurs
   */
  getDefaultPreferences() {
    return {
      categories: ['hackathon', 'conference', 'atelier'],
      keywords: ['innovation', 'technologie', 'apprentissage', 'réseau'],
      frequency: {}
    };
  }

  /**
   * Recommande des événements basés sur les préférences utilisateur
   */
  async getRecommendations(userId, limit = 5) {
    try {
      const preferences = await this.analyzeUserPreferences(userId);
      let allEvents = await Event.getAll({ limit: 50 });

      // Ajouter des images Pexels dynamiquement
      const PexelsService = require('./pexels.service');
      allEvents = await Promise.all(allEvents.map(async (event) => {
        const photos = await PexelsService.searchPhotos(event.category || event.title);
        return {
          ...event,
          image_url: photos[0]?.url || 'https://images.pexels.com/photos/2333332/pexels-photo-2333332.jpeg'
        };
      }));

      // Calculer un score de pertinence pour chaque événement
      const scoredEvents = allEvents.map(event => {
        const score = this.calculateRelevanceScore(event, preferences);
        // Ajouter un facteur de hasard (10%) pour la diversité
        const diversityFactor = Math.random() * 0.2;
        return { ...event, relevanceScore: score + diversityFactor };
      });

      // Exclure les événements déjà inscrits
      const userEvents = await Event.getUserRegistrations(userId);
      const userEventIds = new Set(userEvents.map(e => e.id));

      // Filtrer et trier par pertinence
      const recommendations = scoredEvents
        .filter(event => !userEventIds.has(event.id))
        .filter(event => event.relevanceScore > 0)
        .sort((a, b) => b.relevanceScore - a.relevanceScore)
        .slice(0, limit);

      return recommendations;
    } catch (error) {
      console.error('Erreur recommandations:', error);
      return [];
    }
  }

  /**
   * Calcule le score de pertinence d'un événement pour un utilisateur
   */
  calculateRelevanceScore(event, preferences) {
    let score = 0;

    // Score basé sur la catégorie
    if (preferences.categories.includes(event.category)) {
      const categoryIndex = preferences.categories.indexOf(event.category);
      score += (3 - categoryIndex) * 0.4; // Plus de poids pour les catégories préférées
    }

    // Score basé sur les mots-clés
    const eventText = `${event.title} ${event.description || ''}`.toLowerCase();
    const matchingKeywords = preferences.keywords.filter(keyword => 
      eventText.includes(keyword.toLowerCase())
    );
    score += matchingKeywords.length * 0.2;

    // Score basé sur la date (événements proches)
    const eventDate = new Date(event.date);
    const now = new Date();
    const daysUntil = Math.ceil((eventDate - now) / (1000 * 60 * 60 * 24));
    
    if (daysUntil >= 0 && daysUntil <= 30) {
      score += 0.3 * (1 - daysUntil / 30); // Plus de score pour les événements proches
    }

    // Score basé sur la capacité (événements avec places disponibles)
    if (event.capacity > 0) {
      score += 0.1;
    }

    return Math.round(score * 100) / 100;
  }

  /**
   * Analyse une requête utilisateur (version simplifiée)
   */
  async analyzeUserQuery(query) {
    const keywords = this.extractKeywords([query]);
    
    // Analyse simple basée sur les mots-clés
    const intent = this.detectIntent(query);
    
    return {
      intent: intent,
      keywords: keywords,
      confidence: 0.7
    };
  }

  /**
   * Détecte l'intention de l'utilisateur (version simplifiée)
   */
  detectIntent(query) {
    const queryLower = query.toLowerCase();
    
    if (queryLower.includes('hackathon') || queryLower.includes('code') || queryLower.includes('programmation')) {
      return 'tech.events';
    }
    if (queryLower.includes('ia') || queryLower.includes('intelligence') || queryLower.includes('machine learning')) {
      return 'ai.events';
    }
    if (queryLower.includes('atelier') || queryLower.includes('workshop') || queryLower.includes('pratique')) {
      return 'workshop.events';
    }
    if (queryLower.includes('conférence') || queryLower.includes('conference') || queryLower.includes('talk')) {
      return 'conference.events';
    }
    if (queryLower.includes('culturel') || queryLower.includes('culture') || queryLower.includes('art')) {
      return 'cultural.events';
    }
    if (queryLower.includes('sport') || queryLower.includes('sportif') || queryLower.includes('compétition')) {
      return 'sports.events';
    }
    
    return 'search.events';
  }

  /**
   * Génère une description optimisée pour un événement
   */
  generateOptimizedDescription(event) {
    const templates = {
      hackathon: `Rejoignez ${event.title}, une compétition intense où innovation et technologie se rencontrent. Développez vos compétences, collaborez avec des talents et créez des solutions impactantes.`,
      conference: `Participez à ${event.title}, une conférence inspirante qui rassemble des experts pour partager leurs connaissances et visions. Une opportunité unique d'apprendre et de réseauter.`,
      atelier: `Découvrez ${event.title}, un atelier pratique conçu pour vous faire acquérir de nouvelles compétences concrètes. Apprenez par la pratique avec des professionnels du domaine.`,
      culturel: `Vivez l'expérience ${event.title}, un événement culturel qui célèbre la diversité et la créativité. Une occasion de découvrir de nouvelles perspectives et de partager des moments mémorables.`,
      sport: `Participez à ${event.title}, une activité sportive qui allie compétition et esprit d'équipe. Dépassez vos limites et partagez des valeurs de fair-play et de camaraderie.`,
      autre: `Découvrez ${event.title}, un événement unique qui vous offre une expérience enrichissante et mémorable. Une opportunité de grandir et de vous épanouir.`
    };

    return templates[event.category] || templates.autre;
  }
}

module.exports = new AIRecommendationService();
