const mongoose = require('mongoose');
const QRCode = require('qrcode');

const registrationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'L\'utilisateur est obligatoire']
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: [true, 'L\'événement est obligatoire']
  },
  registrationDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['inscrit', 'present', 'absent', 'annule'],
    default: 'inscrit'
  },
  qrCode: {
    type: String,
    required: true
  },
  qrCodeScannedAt: {
    type: Date,
    default: null
  },
  checkedInBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  notes: {
    type: String,
    maxlength: [500, 'Les notes ne peuvent pas dépasser 500 caractères']
  },
  paymentStatus: {
    type: String,
    enum: ['gratuit', 'en_attente', 'paye', 'rembourse'],
    default: 'gratuit'
  },
  paymentAmount: {
    type: Number,
    default: 0,
    min: [0, 'Le montant ne peut pas être négatif']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index composé unique pour éviter les doublons d'inscription
registrationSchema.index({ user: 1, event: 1 }, { unique: true });
registrationSchema.index({ event: 1 });
registrationSchema.index({ user: 1 });
registrationSchema.index({ status: 1 });
registrationSchema.index({ registrationDate: 1 });

// Virtual pour vérifier si l'inscription est valide
registrationSchema.virtual('isValid').get(function() {
  return this.status === 'inscrit' || this.status === 'present';
});

// Virtual pour le temps restant avant l'événement
registrationSchema.virtual('timeToEvent').get(function() {
  if (!this.event || !this.event.date) return null;
  const now = new Date();
  const eventDate = new Date(this.event.date);
  const diffMs = eventDate - now;
  
  if (diffMs <= 0) return 'terminé';
  
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  
  if (days > 0) return `${days} jour${days > 1 ? 's' : ''}`;
  if (hours > 0) return `${hours} heure${hours > 1 ? 's' : ''}`;
  return 'moins d\'une heure';
});

// Middleware avant sauvegarde - générer le QR Code
registrationSchema.pre('save', async function(next) {
  if (!this.qrCode) {
    await this.generateQRCode();
  }
  next();
});

// Méthode pour générer le QR Code
registrationSchema.methods.generateQRCode = async function() {
  try {
    const qrData = {
      registrationId: this._id.toString(),
      userId: this.user.toString(),
      eventId: this.event.toString(),
      timestamp: new Date().toISOString()
    };
    
    const qrCodeString = await QRCode.toDataURL(JSON.stringify(qrData), {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    
    this.qrCode = qrCodeString;
  } catch (error) {
    console.error('Erreur génération QR Code:', error);
    throw new Error('Impossible de générer le QR Code');
  }
};

// Méthode pour scanner le QR Code
registrationSchema.methods.scanQRCode = function(scannedBy) {
  this.qrCodeScannedAt = new Date();
  this.status = 'present';
  this.checkedInBy = scannedBy;
  return this.save();
};

// Méthode pour vérifier le QR Code
registrationSchema.methods.verifyQRCode = function(qrData) {
  try {
    const parsedData = typeof qrData === 'string' ? JSON.parse(qrData) : qrData;
    
    return parsedData.registrationId === this._id.toString() &&
           parsedData.userId === this.user.toString() &&
           parsedData.eventId === this.event.toString();
  } catch (error) {
    return false;
  }
};

// Méthodes statiques pour les requêtes fréquentes
registrationSchema.statics.findByUser = function(userId, status = null) {
  const query = { user: userId };
  if (status) query.status = status;
  
  return this.find(query)
    .populate('event', 'title date location category status')
    .sort({ registrationDate: -1 });
};

registrationSchema.statics.findByEvent = function(eventId, status = null) {
  const query = { event: eventId };
  if (status) query.status = status;
  
  return this.find(query)
    .populate('user', 'prenom nom email universite')
    .sort({ registrationDate: 1 });
};

registrationSchema.statics.getStatsByEvent = function(eventId) {
  return this.aggregate([
    { $match: { event: mongoose.Types.ObjectId(eventId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
};

registrationSchema.statics.getStatsByUser = function(userId) {
  return this.aggregate([
    { $match: { user: mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
};

// Méthode pour obtenir les statistiques de présence
registrationSchema.statics.getAttendanceStats = function(eventId) {
  return this.aggregate([
    { $match: { event: mongoose.Types.ObjectId(eventId) } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        presents: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
        absents: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
        inscrits: { $sum: { $cond: [{ $eq: ['$status', 'inscrit'] }, 1, 0] } }
      }
    }
  ]);
};

// Middleware avant suppression
registrationSchema.pre('remove', async function(next) {
  // Logique de nettoyage si nécessaire
  next();
});

const Registration = mongoose.model('Registration', registrationSchema);

module.exports = Registration;
