/**
 * UniEvent — Service API Pexels
 * Permet de récupérer des images libres de droits pour illustrer les événements
 */

const axios = require('axios');

class PexelsService {
  constructor() {
    this.apiKey = process.env.PEXELS_API_KEY || '';
    this.baseUrl = 'https://api.pexels.com/v1/';
  }

  /**
   * Recherche des images basées sur un mot-clé
   */
  async searchPhotos(query, perPage = 1) {
    if (!this.apiKey) {
      console.warn('Pexels API Key manquante. Retour d\'images par défaut.');
      return this.getDefaultImages(query);
    }

    try {
      const response = await axios.get(`${this.baseUrl}search`, {
        headers: {
          Authorization: this.apiKey
        },
        params: {
          query: query,
          per_page: perPage,
          locale: 'fr-FR'
        }
      });

      return response.data.photos.map(photo => ({
        url: photo.src.large,
        thumbnail: photo.src.medium,
        photographer: photo.photographer,
        photographer_url: photo.photographer_url
      }));
    } catch (error) {
      console.error('Erreur Pexels API:', error.message);
      return this.getDefaultImages(query);
    }
  }

  /**
   * Retourne des images par défaut si l'API échoue ou si la clé est absente
   */
  getDefaultImages(query) {
    const category = query.toLowerCase();
    const defaults = {
      hackathon: 'https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg',
      conference: 'https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg',
      atelier: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg',
      sport: 'https://images.pexels.com/photos/163444/sport-treadmill-gym-fitness-163444.jpeg',
      culturel: 'https://images.pexels.com/photos/1313814/pexels-photo-1313814.jpeg',
      autre: 'https://images.pexels.com/photos/2333332/pexels-photo-2333332.jpeg'
    };

    // Chercher une correspondance dans les catégories
    for (const key in defaults) {
      if (category.includes(key)) return [{ url: defaults[key] }];
    }

    return [{ url: defaults.autre }];
  }
}

module.exports = new PexelsService();
