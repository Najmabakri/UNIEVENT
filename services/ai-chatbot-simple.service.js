/**
 * UniEvent — Service Chatbot IA (Version Simplifiée)
 * Assistant intelligent pour aider les utilisateurs à trouver des événements
 */

const Event = require('../models/event.model');
const aiRecommendation = require('./ai-recommendation-simple.service');

class AIChatbotService {
  constructor() {
    // Pas d'initialisation NLP complexe
  }

  /**
   * Traite un message utilisateur et retourne une réponse intelligente
   */
  async processMessage(message, userId = null) {
    try {
      const intent = this.detectIntent(message);
      
      // Traiter les intentions spécifiques
      switch (intent) {
        case 'search.events':
          return await this.handleEventSearch(message, userId);
        case 'category.hackathon':
        case 'category.conference':
        case 'category.workshop':
        case 'category.cultural':
        case 'category.sport':
          return await this.handleCategorySearch(intent.split('.')[1], userId);
        case 'preference.tech':
        case 'preference.ai':
        case 'preference.practical':
        case 'preference.learning':
          return await this.handlePreferenceSearch(intent.split('.')[1], userId);
        case 'greeting.hello':
        case 'greeting.evening':
          return this.handleGreeting(intent);
        case 'help.general':
        case 'help.how':
        case 'help.lost':
          return this.handleHelp(intent);
        default:
          return await this.handleSemanticSearch(message, userId);
      }
    } catch (error) {
      console.error('Erreur traitement message:', error);
      return {
        text: 'Désolé, j\'ai rencontré une erreur. Pouvez-vous reformuler votre question ?',
        suggestions: ['Rechercher des événements', 'Aide et assistance', 'Catégories d événements'],
        events: []
      };
    }
  }

  /**
   * Détecte l'intention de l'utilisateur (version simplifiée)
   */
  detectIntent(query) {
    const queryLower = query.toLowerCase();
    
    // Salutations
    if (queryLower.includes('bonjour') || queryLower.includes('salut') || queryLower.includes('hello')) {
      return 'greeting.hello';
    }
    if (queryLower.includes('bonsoir')) {
      return 'greeting.evening';
    }
    
    // Recherche d'événements
    if (queryLower.includes('cherche') || queryLower.includes('recherche') || queryLower.includes('montre') || queryLower.includes('événements')) {
      return 'search.events';
    }
    
    // Catégories spécifiques
    if (queryLower.includes('hackathon') || queryLower.includes('code') || queryLower.includes('programmation')) {
      return 'category.hackathon';
    }
    if (queryLower.includes('conférence') || queryLower.includes('conference') || queryLower.includes('talk')) {
      return 'category.conference';
    }
    if (queryLower.includes('atelier') || queryLower.includes('workshop') || queryLower.includes('pratique')) {
      return 'category.workshop';
    }
    if (queryLower.includes('culturel') || queryLower.includes('culture') || queryLower.includes('art')) {
      return 'category.cultural';
    }
    if (queryLower.includes('sport') || queryLower.includes('sportif') || queryLower.includes('compétition')) {
      return 'category.sport';
    }
    
    // Préférences utilisateur
    if (queryLower.includes('technologie') || queryLower.includes('tech') || queryLower.includes('informatique')) {
      return 'preference.tech';
    }
    if (queryLower.includes('ia') || queryLower.includes('intelligence') || queryLower.includes('machine learning')) {
      return 'preference.ai';
    }
    if (queryLower.includes('pratique') || queryLower.includes('hands-on') || queryLower.includes('concret')) {
      return 'preference.practical';
    }
    if (queryLower.includes('apprendre') || queryLower.includes('apprentissage') || queryLower.includes('formation')) {
      return 'preference.learning';
    }
    
    // Aide et assistance
    if (queryLower.includes('aide') || queryLower.includes('help')) {
      return 'help.general';
    }
    if (queryLower.includes('comment') || queryLower.includes('marche')) {
      return 'help.how';
    }
    if (queryLower.includes('perdu') || queryLower.includes('perdue')) {
      return 'help.lost';
    }
    
    // Questions sur les événements
    if (queryLower.includes('inscrire') || queryLower.includes('inscription')) {
      return 'info.register';
    }
    if (queryLower.includes('gratuit') || queryLower.includes('prix')) {
      return 'info.free';
    }
    if (queryLower.includes('où') || queryLower.includes('lieu') || queryLower.includes('localisation')) {
      return 'info.location';
    }
    
    return 'search.events'; // Par défaut
  }

  /**
   * Gère les salutations
   */
  handleGreeting(intent) {
    const responses = {
      'greeting.hello': {
        text: 'Bonjour ! Je suis votre assistant UniEvent. Je peux vous aider à trouver des événements qui vous intéressent. Que recherchez-vous aujourd\'hui ?',
        suggestions: ['Rechercher des événements', 'Catégories', 'Aide'],
        events: []
      },
      'greeting.evening': {
        text: 'Bonsoir ! Je suis là pour vous aider à trouver les événements parfaits pour vous. Comment puis-je vous assister ?',
        suggestions: ['Rechercher des événements', 'Catégories', 'Aide'],
        events: []
      }
    };

    return responses[intent] || responses['greeting.hello'];
  }

  /**
   * Gère les demandes d'aide
   */
  handleHelp(intent) {
    const responses = {
      'help.general': {
        text: 'Je suis là pour vous aider ! Je peux :\n- Trouver des événements selon vos préférences\n- Vous recommander des événements personnalisés\n- Répondre à vos questions sur les événements\n- Vous aider à vous inscrire\nDites-moi ce dont vous avez besoin !',
        suggestions: ['Rechercher des événements', 'Comment s inscrire', 'Catégories'],
        events: []
      },
      'help.how': {
        text: 'C est simple !\n1. Dites-moi ce que vous cherchez\n2. Je vous recommande des événements\n3. Cliquez pour vous inscrire\n4. Recevez une confirmation\nJe peux vous guider à chaque étape.',
        suggestions: ['Rechercher des événements', 'S inscrire', 'Catégories'],
        events: []
      },
      'help.lost': {
        text: 'Pas de souci ! Je suis là pour vous aider. Dites-moi simplement ce que vous aimeriez faire ou découvrir, et je vous guiderai.',
        suggestions: ['Rechercher des événements', 'Aide', 'Catégories'],
        events: []
      }
    };

    return responses[intent] || responses['help.general'];
  }

  /**
   * Gère la recherche sémantique quand l'intention n'est pas claire
   */
  async handleSemanticSearch(message, userId) {
    const keywords = this.extractKeywords(message);
    const allEvents = await Event.getAll({ limit: 20 });
    
    // Filtrer les événements basés sur les mots-clés
    const matchingEvents = allEvents.filter(event => {
      const eventText = `${event.title} ${event.description || ''} ${event.category}`.toLowerCase();
      return keywords.some(keyword => eventText.includes(keyword.toLowerCase()));
    });

    if (matchingEvents.length > 0) {
      return {
        text: `J'ai trouvé ${matchingEvents.length} événement(s) qui pourraient vous intéresser :`,
        events: matchingEvents.slice(0, 5),
        suggestions: ['Plus de détails', 'S inscrire', 'Autres événements']
      };
    }

    return {
      text: 'Je ne trouve pas d événements correspondants. Voici les événements populaires du moment :',
      events: await this.getPopularEvents(),
      suggestions: ['Hackathons', 'Conférences', 'Ateliers']
    };
  }

  /**
   * Gère la recherche d'événements générale
   */
  async handleEventSearch(message, userId) {
    const events = userId ? 
      await aiRecommendation.getRecommendations(userId, 5) : 
      await this.getPopularEvents();

    return {
      text: userId ? 
        'Voici mes recommandations personnalisées pour vous :' : 
        'Voici les événements populaires du moment :',
      events: events,
      suggestions: ['Filtrer par catégorie', 'Voir les détails', 'S inscrire']
    };
  }

  /**
   * Gère la recherche par catégorie
   */
  async handleCategorySearch(category, userId) {
    const events = await Event.getAll({ category, limit: 10 });
    
    return {
      text: `Voici les événements ${category}s à venir :`,
      events: events.slice(0, 5),
      suggestions: ['S inscrire', 'Voir tous', 'Autres catégories']
    };
  }

  /**
   * Gère la recherche par préférence
   */
  async handlePreferenceSearch(preference, userId) {
    const categoryMap = {
      'tech': ['hackathon', 'conference'],
      'ai': ['conference'],
      'practical': ['workshop', 'atelier'],
      'learning': ['conference', 'workshop']
    };

    const categories = categoryMap[preference] || ['conference'];
    const allEvents = await Event.getAll({ limit: 20 });
    
    const filteredEvents = allEvents.filter(event => 
      categories.includes(event.category)
    );

    return {
      text: `Basé sur votre intérêt pour ${preference}, voici mes recommandations :`,
      events: filteredEvents.slice(0, 5),
      suggestions: ['S inscrire', 'Voir les détails', 'Autres préférences']
    };
  }

  /**
   * Retourne les événements populaires
   */
  async getPopularEvents() {
    const allEvents = await Event.getAll({ limit: 20 });
    
    // Simuler une popularité basée sur la date et la catégorie
    return allEvents
      .filter(event => {
        const eventDate = new Date(event.date);
        const now = new Date();
        return eventDate > now;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 5);
  }

  /**
   * Extrait les mots-clés d'un message
   */
  extractKeywords(message) {
    const stopWords = ['je', 'tu', 'il', 'elle', 'nous', 'vous', 'ils', 'elles', 'le', 'la', 'les', 'un', 'une', 'des', 'et', 'ou', 'mais', 'donc', 'car', 'pour', 'avec', 'sans', 'sur', 'sous', 'dans', 'à', 'de', 'du', 'des', 'est', 'sont', 'être', 'avoir', 'faire', 'aller', 'voir', 'savoir', 'pouvoir', 'vouloir'];
    
    return message.toLowerCase()
      .split(/[\\s,!?;.]+/)
      .filter(word => word.length > 2 && !stopWords.includes(word));
  }
}

module.exports = new AIChatbotService();
