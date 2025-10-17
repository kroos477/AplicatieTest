const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
  },
  
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'withdrawn'],
    default: 'pending',
  },
  
  pricing: {
    total: { type: Number, required: true },
    materials: Number,
    labor: Number,
    currency: { type: String, default: 'EUR' },
  },
  
  timeline: {
    startDate: Date,
    duration: Number, // days
    endDate: Date,
  },
  
  proposal: {
    message: String,
    approach: String,
    materials: [String],
    terms: String,
  },
  
  attachments: [{
    name: String,
    url: String,
    type: String,
  }],
  
  userNotes: String,
  companyNotes: String,
  
  isViewed: {
    type: Boolean,
    default: false,
  },
  
  viewedAt: Date,
  respondedAt: Date,
  
}, {
  timestamps: true,
});

// Indexes
bidSchema.index({ projectId: 1, status: 1 });
bidSchema.index({ companyId: 1, status: 1 });

module.exports = mongoose.model('Bid', bidSchema);