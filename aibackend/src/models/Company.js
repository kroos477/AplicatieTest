const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['constructor', 'arhitect', 'electrician', 'instalator', 'zugrav', 'tamplar', 'altele'],
    required: true,
  },
  
  contact: {
    email: String,
    phone: String,
    website: String,
  },
  
  location: {
    city: String,
    county: String,
    address: String,
    radius: { type: Number, default: 50 }, // km
  },
  
  rating: {
    average: { type: Number, default: 4.0, min: 0, max: 5 },
    count: { type: Number, default: 0 },
  },
  
  verified: {
    type: Boolean,
    default: false,
  },
  
  profile: {
    description: String,
    specialties: [String],
    yearsExperience: Number,
    teamSize: Number,
    logo: String,
  },
  
  documents: {
    hasInsurance: { type: Boolean, default: false },
    hasCertifications: { type: Boolean, default: false },
    fiscalCode: String,
  },
  
  portfolio: [{
    title: String,
    description: String,
    images: [String],
    completedAt: Date,
    budget: Number,
  }],
  
  stats: {
    projectsCompleted: { type: Number, default: 0 },
    projectsActive: { type: Number, default: 0 },
    responseTime: { type: Number, default: 24 }, // hours
    onTimeRate: { type: Number, default: 95 }, // percentage
  },
  
  pricing: {
    hourlyRate: Number,
    minProject: Number,
  },
  
  availability: {
    type: String,
    enum: ['available', 'busy', 'unavailable'],
    default: 'available',
  },
  
  isActive: {
    type: Boolean,
    default: true,
  },
  
}, {
  timestamps: true,
});

// Indexes
companySchema.index({ 'location.city': 1, type: 1 });
companySchema.index({ 'rating.average': -1 });
companySchema.index({ verified: 1, isActive: 1 });

module.exports = mongoose.model('Company', companySchema);