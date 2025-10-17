const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  title: { type: String, required: true },
  description: String,
  type: { 
    type: String, 
    enum: ['casa', 'gard', 'extensie', 'renovare', 'altele'],
    required: true 
  },
  status: {
    type: String,
    enum: ['idea', 'planning', 'permits', 'materials', 'bidding', 'execution', 'completed'],
    default: 'idea'
  },
  
  location: {
    address: String,
    city: String,
    county: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  
  budget: {
    min: { type: Number, required: true },
    max: { type: Number, required: true },
    currency: { type: String, default: 'EUR' }
  },
  
  technical: {
    area: Number,
    floors: Number,
    rooms: Number,
    isEco: { type: Boolean, default: false }
  },
  
  documents: [{
    type: {
      type: String,
      enum: ['cadastral', 'urbanism', 'dtac', 'aviz', 'autorizatie', 'altele']
    },
    name: String,
    url: String,
    uploadedAt: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    }
  }],
  
  timeline: [{
    step: Number,
    stepName: String,
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed'],
      default: 'not_started'
    },
    startDate: Date,
    endDate: Date
  }],
  
  materials: [{
    itemId: String,
    name: String,
    quantity: Number,
    unit: String,
    estimatedPrice: Number,
    vindemIeftinId: String
  }],
  
  bidsCount: { type: Number, default: 0 },
  selectedBidId: String,
  
  aiConversationId: String,
  isPublic: { type: Boolean, default: false },
  tags: [String],
  
}, { 
  timestamps: true 
});

// Indexes
projectSchema.index({ userId: 1, status: 1 });
projectSchema.index({ 'location.city': 1 });
projectSchema.index({ type: 1 });
projectSchema.index({ isPublic: 1, status: 1 });

module.exports = mongoose.model('Project', projectSchema);