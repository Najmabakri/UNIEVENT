const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  prenom: {
    type: String,
    required: [true, 'Le prénom est obligatoire'],
    trim: true,
    maxlength: [50, 'Le prénom ne peut pas dépasser 50 caractères']
  },
  nom: {
    type: String,
    required: [true, 'Le nom est obligatoire'],
    trim: true,
    maxlength: [50, 'Le nom ne peut pas dépasser 50 caractères']
  },
  email: {
    type: String,
    required: [true, 'L\'email est obligatoire'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Veuillez entrer un email valide']
  },
  password: {
    type: String,
    required: [true, 'Le mot de passe est obligatoire'],
    minlength: [8, 'Le mot de passe doit contenir au moins 8 caractères'],
    select: false // Ne pas inclure le mot de passe dans les requêtes par défaut
  },
  universite: {
    type: String,
    required: [true, 'L\'université est obligatoire'],
    enum: ['FST Casablanca', 'ENSAM Meknès', 'UM5 Rabat', 'UCA Marrakech', 'ISCAE Casablanca', 'FMPR Rabat', 'Autre']
  },
  role: {
    type: String,
    enum: ['etudiant', 'organisateur', 'admin'],
    default: 'etudiant'
  },
  telephone: {
    type: String,
    trim: true,
    match: [/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/, 'Numéro de téléphone invalide']
  },
  photo: {
    type: String,
    default: null
  },
  preferences: {
    categories: [{
      type: String,
      enum: ['hackathon', 'conference', 'atelier', 'culturel', 'sport', 'autre']
    }],
    centresInteret: [{
      type: String,
      maxlength: [50, 'Le centre d\'intérêt ne peut pas dépasser 50 caractères']
    }]
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index pour la recherche
userSchema.index({ email: 1 });
userSchema.index({ universite: 1 });
userSchema.index({ role: 1 });

// Virtual pour le nom complet
userSchema.virtual('nomComplet').get(function() {
  return `${this.prenom} ${this.nom}`;
});

// Middleware avant sauvegarde - hachage du mot de passe
userSchema.pre('save', async function(next) {
  // Ne hacher que si le mot de passe a été modifié
  if (!this.isModified('password')) return next();

  try {
    // Hacher le mot de passe avec bcrypt
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Méthode pour vérifier le mot de passe
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Méthode pour obtenir les informations publiques
userSchema.methods.toPublicJSON = function() {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

// Méthodes statiques pour les requêtes fréquentes
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email }).select('+password');
};

userSchema.statics.findByRole = function(role) {
  return this.find({ role, isActive: true });
};

userSchema.statics.findByUniversite = function(universite) {
  return this.find({ universite, isActive: true });
};

// Middleware avant suppression
userSchema.pre('remove', async function(next) {
  // Supprimer toutes les inscriptions de l'utilisateur
  await mongoose.model('Registration').deleteMany({ user: this._id });
  next();
});

const User = mongoose.model('User', userSchema);

module.exports = User;
