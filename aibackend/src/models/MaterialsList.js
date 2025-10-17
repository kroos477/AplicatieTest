const mongoose = require('mongoose');

const materialItemSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
    enum: [
      'fundatie_structura',    // Foundation & structure
      'zidarie',              // Masonry
      'acoperis',             // Roof
      'izolatii',             // Insulation
      'instalatii_electrice', // Electrical
      'instalatii_sanitare',  // Plumbing
      'instalatii_termice',   // Heating
      'finisaje_exterioare',  // Exterior finishes
      'finisaje_interioare',  // Interior finishes
      'tamplarie',            // Carpentry/Windows
      'diverse'               // Miscellaneous
    ]
  },
  name: {
    type: String,
    required: true
  },
  description: String,
  specifications: String,        // Technical specifications
  
  // Quantity
  quantity: {
    type: Number,
    required: true
  },
  unit: {
    type: String,
    required: true,
    enum: ['buc', 'mc', 'mp', 'ml', 'kg', 'tone', 'sac', 'cutie', 'rola', 'set', 'lot']
  },
  
  // Pricing
  estimatedPricePerUnit: Number,
  estimatedTotalPrice: Number,
  currency: {
    type: String,
    default: 'RON'
  },
  
  // Actual pricing (from suppliers)
  actualPricePerUnit: Number,
  actualTotalPrice: Number,
  
  // Priority & Status
  priority: {
    type: String,
    enum: ['critical', 'high', 'medium', 'low'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['not_ordered', 'quote_requested', 'quote_received', 'ordered', 'in_transit', 'delivered', 'installed'],
    default: 'not_ordered'
  },
  
  // Supplier information
  preferredSupplier: {
    name: String,
    supplierId: String,
    contactPerson: String,
    phone: String,
    email: String
  },
  
  // Alternative suppliers
  alternativeSuppliers: [{
    name: String,
    supplierId: String,
    pricePerUnit: Number,
    availability: String,
    deliveryTime: Number,  // Days
    rating: Number
  }],
  
  // Order tracking
  orderId: String,
  orderDate: Date,
  expectedDeliveryDate: Date,
  actualDeliveryDate: Date,
  deliveryStatus: String,
  trackingNumber: String,
  
  // Installation tracking
  installedDate: Date,
  installedBy: String,
  installationNotes: String,
  
  // Quality & Certifications
  certifications: [String],      // e.g., 'CE', 'ISO 9001', 'Energy Star'
  warranty: {
    duration: Number,            // Months
    provider: String,
    terms: String
  },
  
  // Eco-friendly
  isEcoFriendly: Boolean,
  ecoRating: Number,             // 1-5 stars
  pnrrEligible: Boolean,         // Eligible for PNRR funding
  
  // Notes
  notes: String,
  internalNotes: String,         // Only visible to admins
  
  // AI calculation details
  calculationMethod: String,     // How quantity was calculated
  calculationFormula: String,
  calculationSource: String      // 'ai', 'manual', 'template'
});

const materialsListSchema = new mongoose.Schema({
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
  
  name: {
    type: String,
    required: true
  },
  description: String,
  
  // Project details used for calculation
  projectDetails: {
    area: Number,                // m²
    floors: Number,
    rooms: Number,
    type: String,                // 'casa', 'gard', 'extensie', 'renovare'
    constructionType: String,    // 'caramida', 'BCA', 'lemn', 'metal'
    roofType: String,            // 'tigla', 'tabla', 'sarpanta'
    finishLevel: String          // 'standard', 'premium', 'luxury'
  },
  
  // Materials
  materials: [materialItemSchema],
  
  // Summary
  summary: {
    totalItems: Number,
    totalEstimatedCost: Number,
    totalActualCost: Number,
    totalSavings: Number,
    currency: {
      type: String,
      default: 'RON'
    },
    
    // Breakdown by category
    categoryBreakdown: [{
      category: String,
      itemCount: Number,
      estimatedCost: Number,
      actualCost: Number
    }]
  },
  
  // Generation details
  generatedBy: {
    type: String,
    enum: ['ai', 'manual', 'template', 'consultant'],
    default: 'ai'
  },
  generatedAt: Date,
  
  // AI generation data
  aiGenerationData: {
    model: String,               // 'gpt-4-turbo-preview', 'gemini-pro'
    prompt: String,
    tokensUsed: Number,
    confidence: Number,          // 0-100
    sources: [String]            // Data sources used
  },
  
  // Version control
  version: {
    type: Number,
    default: 1
  },
  versionHistory: [{
    version: Number,
    changes: String,
    changedBy: String,
    changedAt: Date,
    snapshot: mongoose.Schema.Types.Mixed
  }],
  
  // Status
  status: {
    type: String,
    enum: ['draft', 'pending_approval', 'approved', 'in_procurement', 'completed', 'archived'],
    default: 'draft'
  },
  approvedBy: String,
  approvedAt: Date,
  
  // Vindem-Ieftin.ro integration
  vindemIeftinQuote: {
    quoteId: String,
    quoteRequestedAt: Date,
    quoteReceivedAt: Date,
    quoteUrl: String,
    consultant: {
      name: String,
      phone: String,
      email: String
    },
    totalPrice: Number,
    deliveryIncluded: Boolean,
    deliveryTime: Number,        // Days
    validUntil: Date,
    notes: String
  },
  
  // Procurement tracking
  procurement: {
    totalOrdered: Number,
    totalDelivered: Number,
    totalInstalled: Number,
    percentComplete: Number,
    
    lastOrderDate: Date,
    lastDeliveryDate: Date,
    
    outstandingOrders: Number,
    delayedDeliveries: Number
  },
  
  // Budget tracking
  budget: {
    allocated: Number,
    spent: Number,
    remaining: Number,
    overBudget: Boolean,
    variance: Number             // Actual vs Estimated
  },
  
  // Sharing & collaboration
  sharedWith: [{
    userId: String,
    role: String,                // 'viewer', 'editor', 'approver'
    sharedAt: Date
  }],
  
  // Export options
  lastExportedAt: Date,
  exportFormat: String,          // 'pdf', 'excel', 'csv'
  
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
materialsListSchema.index({ projectId: 1, status: 1 });
materialsListSchema.index({ userId: 1, createdAt: -1 });
materialsListSchema.index({ 'materials.status': 1 });

// Virtuals
materialsListSchema.virtual('procurementProgress').get(function() {
  if (!this.materials || this.materials.length === 0) return 0;
  const completed = this.materials.filter(m => 
    ['delivered', 'installed'].includes(m.status)
  ).length;
  return Math.round((completed / this.materials.length) * 100);
});

materialsListSchema.virtual('costVariance').get(function() {
  if (!this.summary) return 0;
  return this.summary.totalActualCost - this.summary.totalEstimatedCost;
});

materialsListSchema.virtual('savingsPercentage').get(function() {
  if (!this.summary || !this.summary.totalEstimatedCost) return 0;
  return Math.round((this.summary.totalSavings / this.summary.totalEstimatedCost) * 100);
});

// Pre-save middleware
materialsListSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  // Calculate summary
  if (this.materials && this.materials.length > 0) {
    this.summary.totalItems = this.materials.length;
    
    this.summary.totalEstimatedCost = this.materials.reduce(
      (sum, m) => sum + (m.estimatedTotalPrice || 0), 0
    );
    
    this.summary.totalActualCost = this.materials.reduce(
      (sum, m) => sum + (m.actualTotalPrice || 0), 0
    );
    
    this.summary.totalSavings = this.summary.totalEstimatedCost - this.summary.totalActualCost;
    
    // Category breakdown
    const categories = {};
    this.materials.forEach(m => {
      if (!categories[m.category]) {
        categories[m.category] = {
          category: m.category,
          itemCount: 0,
          estimatedCost: 0,
          actualCost: 0
        };
      }
      categories[m.category].itemCount++;
      categories[m.category].estimatedCost += m.estimatedTotalPrice || 0;
      categories[m.category].actualCost += m.actualTotalPrice || 0;
    });
    
    this.summary.categoryBreakdown = Object.values(categories);
  }
  
  // Update procurement tracking
  if (this.materials) {
    this.procurement.totalOrdered = this.materials.filter(m => 
      ['ordered', 'in_transit', 'delivered', 'installed'].includes(m.status)
    ).length;
    
    this.procurement.totalDelivered = this.materials.filter(m => 
      ['delivered', 'installed'].includes(m.status)
    ).length;
    
    this.procurement.totalInstalled = this.materials.filter(m => 
      m.status === 'installed'
    ).length;
    
    this.procurement.percentComplete = this.materials.length > 0 
      ? Math.round((this.procurement.totalInstalled / this.materials.length) * 100)
      : 0;
  }
  
  // Update budget
  if (this.summary) {
    this.budget.spent = this.summary.totalActualCost || 0;
    this.budget.remaining = this.budget.allocated - this.budget.spent;
    this.budget.overBudget = this.budget.remaining < 0;
    this.budget.variance = this.budget.spent - this.summary.totalEstimatedCost;
  }
  
  next();
});

// Methods
materialsListSchema.methods.addMaterial = function(materialData) {
  this.materials.push(materialData);
  return this.materials[this.materials.length - 1];
};

materialsListSchema.methods.updateMaterialStatus = function(materialId, newStatus) {
  const material = this.materials.id(materialId);
  if (material) {
    material.status = newStatus;
    if (newStatus === 'delivered') {
      material.actualDeliveryDate = new Date();
    } else if (newStatus === 'installed') {
      material.installedDate = new Date();
    }
  }
  return material;
};

materialsListSchema.methods.createVersion = function(changes, changedBy) {
  this.versionHistory.push({
    version: this.version,
    changes,
    changedBy,
    changedAt: new Date(),
    snapshot: this.toObject()
  });
  this.version += 1;
};

materialsListSchema.methods.getMaterialsByCategory = function(category) {
  return this.materials.filter(m => m.category === category);
};

materialsListSchema.methods.getPendingOrders = function() {
  return this.materials.filter(m => 
    ['not_ordered', 'quote_requested'].includes(m.status)
  );
};

// Statics
materialsListSchema.statics.getByProject = function(projectId) {
  return this.findOne({ projectId, status: { $ne: 'archived' } })
    .sort({ createdAt: -1 });
};

materialsListSchema.statics.calculateMaterialsForProject = async function(projectDetails) {
  // This would use AI to calculate materials
  // Placeholder for now - actual implementation would call AI service
  return {
    success: true,
    materials: [],
    summary: {}
  };
};

module.exports = mongoose.model('MaterialsList', materialsListSchema);
