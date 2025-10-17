const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
    index: true
  },
  userId: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    required: true,
    enum: [
      'certificat_urbanism',
      'act_proprietate',
      'dtac',
      'aviz_apm',
      'aviz_isu',
      'aviz_enel',
      'aviz_apa',
      'aviz_gaze',
      'autorizatie_construire',
      'proiect_arhitectura',
      'proiect_rezistenta',
      'proiect_instalatii',
      'contract_constructor',
      'contract_proiectant',
      'photo_teren',
      'photo_santier',
      'other'
    ]
  },
  name: {
    type: String,
    required: true
  },
  description: String,
  status: {
    type: String,
    enum: ['draft', 'pending', 'approved', 'rejected', 'expired'],
    default: 'pending'
  },
  file: {
    url: {
      type: String,
      required: true
    },
    path: String,
    size: Number,
    mimeType: String,
    originalName: String
  },
  
  // OCR extracted metadata
  metadata: {
    extractedText: String,
    entities: mongoose.Schema.Types.Mixed, // Extracted entities (dates, numbers, names)
    validationErrors: [String],
    confidence: Number // OCR confidence 0-100
  },
  
  // Validity tracking
  issueDate: Date,
  validFrom: Date,
  validUntil: Date,
  expiryWarningDays: {
    type: Number,
    default: 30
  },
  
  // Approval tracking
  submittedTo: String, // e.g., 'Primăria Timișoara', 'e-guvernare.ro'
  submittedAt: Date,
  approvedAt: Date,
  approvedBy: String,
  rejectionReason: String,
  
  // AI generated flag
  generatedByAI: {
    type: Boolean,
    default: false
  },
  aiGenerationData: {
    prompt: String,
    model: String,
    timestamp: Date
  },
  
  // Document relationships
  relatedDocuments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document'
  }],
  
  // Access control
  isPublic: {
    type: Boolean,
    default: false
  },
  sharedWith: [{
    userId: String,
    role: String, // 'viewer', 'editor'
    sharedAt: Date
  }],
  
  // Audit trail
  versions: [{
    versionNumber: Number,
    url: String,
    uploadedAt: Date,
    changes: String
  }],
  
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes
documentSchema.index({ projectId: 1, type: 1 });
documentSchema.index({ userId: 1, createdAt: -1 });
documentSchema.index({ status: 1, validUntil: 1 }); // For expiry checks
documentSchema.index({ 'metadata.extractedText': 'text' }); // Full-text search

// Virtual for isExpired
documentSchema.virtual('isExpired').get(function() {
  if (!this.validUntil) return false;
  return new Date() > this.validUntil;
});

// Virtual for daysUntilExpiry
documentSchema.virtual('daysUntilExpiry').get(function() {
  if (!this.validUntil) return null;
  const now = new Date();
  const diff = this.validUntil - now;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

// Pre-save middleware
documentSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Methods
documentSchema.methods.addVersion = function(url, changes) {
  const versionNumber = this.versions.length + 1;
  this.versions.push({
    versionNumber,
    url,
    uploadedAt: new Date(),
    changes
  });
  return versionNumber;
};

documentSchema.methods.shareWith = function(userId, role = 'viewer') {
  const existing = this.sharedWith.find(s => s.userId === userId);
  if (!existing) {
    this.sharedWith.push({
      userId,
      role,
      sharedAt: new Date()
    });
  }
};

// Statics
documentSchema.statics.getExpiringDocuments = function(days = 30) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  
  return this.find({
    validUntil: {
      $gte: new Date(),
      $lte: futureDate
    },
    status: 'approved'
  });
};

documentSchema.statics.getProjectDocuments = function(projectId, type = null) {
  const query = { projectId };
  if (type) query.type = type;
  return this.find(query).sort({ createdAt: -1 });
};

module.exports = mongoose.model('Document', documentSchema);
