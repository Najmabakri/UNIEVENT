const natural = require('natural');

class AIContentService {
  constructor() {
    this.initializeNLP();
  }

  initializeNLP() {
    try {
      // Initialisation des outils NLP
      this.tokenizer = new natural.WordTokenizer();
      this.stemmer = natural.PorterStemmer;
      
      // Catégories et mots-clés associés
      this.categoryKeywords = {
        hackathon: ['code', 'programmation', 'développement', 'innovation', 'créativité', 'technologie', 'digital'],
        conference: ['conférence', 'présentation', 'discours', 'expert', 'savoir', 'connaissance', 'apprentissage'],
        atelier: ['atelier', 'pratique', 'main', 'formation', 'compétence', 'technique', 'apprentissage'],
        culturel: ['culture', 'art', 'musique', 'théâtre', 'exposition', 'créativité', 'divertissement'],
        sport: ['sport', 'compétition', 'athlétique', 'équipe', 'santé', 'bien-être', 'énergie'],
        autre: ['événement', 'rencontre', 'réseau', 'communauté', 'partage', 'collaboration']
      };

      console.log('✅ Service IA de contenu initialisé');
    } catch (error) {
      console.error('❌ Erreur initialisation service IA:', error);
    }
  }

  // Générer une description d'événement
  async generateDescription({ title, category, keywords = [] }) {
    try {
      const categoryKeywords = this.categoryKeywords[category] || [];
      const allKeywords = [...keywords, ...categoryKeywords];

      // Templates de description par catégorie
      const templates = {
        hackathon: [
          `Rejoignez notre ${title.toLowerCase()}, une compétition intensive de ${allKeywords.join(' et ')} où vous pourrez développer vos compétences et collaborer avec d'autres passionnés.`,
          `Participez à ${title}, un événement unique dédié à ${allKeywords.join(', ')}. Mettez vos talents au défi et créez des solutions innovantes.`,
          `${title} vous invite à une expérience immersive de ${allKeywords.join(' et ')}. Développez, innovez et connectez-vous avec la communauté tech.`
        ],
        conference: [
          `Découvrez ${title}, une conférence incontournable sur ${allKeywords.join(' et ')}. Des experts partagent leurs connaissances et expériences pour vous inspirer.`,
          `Assistez à ${title}, un événement d'excellence explorant ${allKeywords.join(', ')}. Enrichissez vos connaissances et élargissez votre réseau professionnel.`,
          `${title} vous propose une plongée dans ${allKeywords.join(' et ')}. Apprenez des meilleurs et découvrez les dernières tendances du secteur.`
        ],
        atelier: [
          `Apprenez ${allKeywords.join(' et ')} dans notre atelier ${title}. Une approche pratique et interactive pour maîtriser de nouvelles compétences.`,
          `Maîtrisez ${allKeywords.join(', ')} grâce à ${title}. Un atelier conçu pour vous offrir une expérience d'apprentissage concrète et appliquée.`,
          `${title} est votre opportunité de perfectionner ${allKeywords.join(' et ')}. Des exercices pratiques et un encadrement personnalisé.`
        ],
        culturel: [
          `Vivez une expérience culturelle unique avec ${title}. Un événement célébrant ${allKeywords.join(' et ')} dans une ambiance conviviale et inspirante.`,
          `${title} vous emporte dans un univers de ${allKeywords.join(', ')}. Une programmation riche et variée pour tous les passionnés.`,
          `Explorez ${allKeywords.join(' et ')} à travers ${title}. Une célébration de la créativité et de la diversité culturelle.`
        ],
        sport: [
          `Défiez-vous dans notre compétition ${title}. Un événement sportif mettant à l'épreuve ${allKeywords.join(' et ')} dans un esprit de fair-play.`,
          `${title} rassemble les passionnés de ${allKeywords.join(', ')}. Une journée de compétition, d'effort et de partage sportif.`,
          `Participez à ${title} et exprimez votre potentiel en ${allKeywords.join(' et ')}. Un événement qui allie performance et convivialité.`
        ],
        autre: [
          `Rejoignez-nous pour ${title}, un événement exceptionnel axé sur ${allKeywords.join(' et ')}. Une occasion unique de partager et d'apprendre.`,
          `${title} vous propose une expérience mémorable autour de ${allKeywords.join(', ')}. Venez découvrir, échanger et vous connecter.`,
          `Découvrez ${title}, un moment privilégié pour explorer ${allKeywords.join(' et ')}. Une programmation adaptée à tous les curieux.`
        ]
      };

      const categoryTemplates = templates[category] || templates.autre;
      const selectedTemplate = categoryTemplates[Math.floor(Math.random() * categoryTemplates.length)];

      // Ajouter des détails spécifiques
      const additionalDetails = this.generateAdditionalDetails(category, allKeywords);
      
      return `${selectedTemplate} ${additionalDetails}`;

    } catch (error) {
      console.error('Erreur génération description IA:', error);
      throw new Error('Impossible de générer la description automatiquement');
    }
  }

  // Générer des détails supplémentaires
  generateAdditionalDetails(category, keywords) {
    const details = {
      hackathon: [
        'Des prix attractifs et une reconnaissance dans la communauté tech.',
        'Des mentors expérimentés pour vous accompagner.',
        'Une opportunité de développer votre portfolio et votre réseau.'
      ],
      conference: [
        'Des sessions interactives et des questions-réponses avec les speakers.',
        'Des opportunités de networking avec les professionnels du secteur.',
        'Des ressources et matériaux exclusifs pour continuer l\'apprentissage.'
      ],
      atelier: [
        'Du matériel professionnel mis à votre disposition.',
        'Un suivi personnalisé et des retours constructifs.',
        'Un certificat de participation à la fin de la session.'
      ],
      culturel: [
        'Une programmation diversifiée pour tous les goûts.',
        'Des artistes et créateurs talentueux à rencontrer.',
        'Une atmosphère chaleureuse et inclusive.'
      ],
      sport: [
        'Des infrastructures de qualité et un encadrement professionnel.',
        'Des récompenses pour les participants et les gagnants.',
        'Une ambiance de sportivité et de respect mutuel.'
      ],
      autre: [
        'Un environnement accueillant et inclusif.',
        'Des activités variées pour satisfaire toutes les curiosités.',
        'Des opportunités de créer de nouvelles connexions.'
      ]
    };

    const categoryDetails = details[category] || details.autre;
    return categoryDetails[Math.floor(Math.random() * categoryDetails.length)];
  }

  // Générer des tags pour un événement
  generateTags(title, description, category) {
    try {
      const text = `${title} ${description}`.toLowerCase();
      const tokens = this.tokenizer.tokenize(text);
      
      // Extraire les mots-clés pertinents
      const keywords = tokens
        .filter(token => token.length > 3)
        .filter(token => !this.isStopWord(token))
        .map(token => this.stemmer.stem(token));

      // Ajouter les tags de catégorie
      const categoryTags = this.categoryKeywords[category] || [];
      
      // Combiner et éliminer les doublons
      const allTags = [...new Set([...keywords, ...categoryTags])];
      
      // Limiter à 10 tags les plus pertinents
      return allTags.slice(0, 10);

    } catch (error) {
      console.error('Erreur génération tags:', error);
      return [];
    }
  }

  // Vérifier si un mot est un stop word
  isStopWord(word) {
    const stopWords = ['le', 'la', 'les', 'de', 'des', 'du', 'pour', 'avec', 'et', 'ou', 'mais', 'dans', 'sur', 'par', 'pour', 'avec', 'une', 'un', 'nos', 'votre', 'vous', 'nous', 'ils', 'elles', 'ce', 'cette', 'ces'];
    return stopWords.includes(word);
  }

  // Analyser le sentiment d'un texte
  analyzeSentiment(text) {
    try {
      const analyzer = new natural.SentimentAnalyzer('French', 
        natural.PorterStemmer, 'afinn');
      
      const tokens = this.tokenizer.tokenize(text.toLowerCase());
      const score = analyzer.getSentiment(tokens);

      if (score > 0.1) return 'positif';
      if (score < -0.1) return 'négatif';
      return 'neutre';

    } catch (error) {
      console.error('Erreur analyse sentiment:', error);
      return 'neutre';
    }
  }

  // Extraire les entités d'un texte
  extractEntities(text) {
    try {
      const tokens = this.tokenizer.tokenize(text);
      
      // Extraction simple d'entités (noms propres, dates, lieux)
      const entities = {
        persons: [],
        places: [],
        dates: [],
        organizations: []
      };

      tokens.forEach(token => {
        // Détection simple de dates
        if (token.match(/\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/)) {
          entities.dates.push(token);
        }
        
        // Détection simple de lieux (mots avec majuscules au milieu)
        if (token[0] === token[0].toUpperCase() && token.length > 2) {
          if (token.includes('Université') || token.includes('FST') || token.includes('ENSAM')) {
            entities.organizations.push(token);
          } else {
            entities.places.push(token);
          }
        }
      });

      return entities;

    } catch (error) {
      console.error('Erreur extraction entités:', error);
      return { persons: [], places: [], dates: [], organizations: [] };
    }
  }

  // Générer des recommandations de contenu
  generateContentRecommendations(category, userPreferences) {
    try {
      const recommendations = [];
      
      // Basé sur la catégorie
      const categoryContent = {
        hackathon: ['JavaScript', 'React', 'Node.js', 'Python', 'Machine Learning', 'Blockchain'],
        conference: ['IA', 'Data Science', 'Cloud Computing', 'Cybersécurité', 'DevOps'],
        atelier: ['Design Thinking', 'UX/UI', 'Agile', 'Scrum', 'Git'],
        culturel: ['Art Digital', 'Musique', 'Photographie', 'Cinéma', 'Littérature'],
        sport: ['Fitness', 'Nutrition', 'Mental Preparation', 'Team Building'],
        autre: ['Networking', 'Communication', 'Leadership', 'Innovation']
      };

      const baseRecommendations = categoryContent[category] || [];
      
      // Filtrer selon les préférences utilisateur
      if (userPreferences && userPreferences.centresInteret) {
        const filtered = baseRecommendations.filter(rec => 
          userPreferences.centresInteret.some(pref => 
            rec.toLowerCase().includes(pref.toLowerCase())
          )
        );
        
        if (filtered.length > 0) {
          return filtered.slice(0, 5);
        }
      }

      return baseRecommendations.slice(0, 5);
    } catch (error) {
      console.error('Erreur génération recommandations:', error);
      return [];
    }
  }

  // Améliorer une description existante
  async improveDescription(description) {
    try {
      // Analyse simple pour enrichir le texte
      const sentiment = this.analyzeSentiment(description);
      const enrichment = sentiment === 'positif' ? 
        ' Rejoignez-nous pour une expérience inoubliable !' : 
        ' Un rendez-vous à ne pas manquer pour enrichir votre parcours.';
      
      return `${description}${enrichment} Venez partager ce moment avec la communauté universitaire.`;
    } catch (error) {
      return description;
    }
  }

  // Méthodes pour la compatibilité avec ai.routes.js
  generateOptimizedDescription(event) {
    const title = event.title || 'Événement';
    const category = event.category || 'autre';
    const categoryKeywords = this.categoryKeywords[category] || [];
    
    return `Découvrez ${title}, un événement incontournable de la catégorie ${category}. ${this.generateAdditionalDetails(category, categoryKeywords)}`;
  }

  generateTags(event) {
    const title = event.title || '';
    const description = event.description || '';
    const category = event.category || 'autre';
    
    const text = `${title} ${description}`.toLowerCase();
    const tokens = this.tokenizer.tokenize(text);
    const keywords = tokens.filter(token => token.length > 4).slice(0, 5);
    const categoryTags = this.categoryKeywords[category] || [];
    
    return [...new Set([...keywords, ...categoryTags])].slice(0, 10);
  }

  generateSocialTitle(event) {
    return `🚀 Ne manquez pas ${event.title} !`;
  }

  generateSocialDescription(event) {
    return `Inscrivez-vous dès maintenant à ${event.title} sur UniEvent. Places limitées ! #UniEvent #CampusLife`;
  }
}

module.exports = new AIContentService();
