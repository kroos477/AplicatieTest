const mongoose = require('mongoose');

const materialsRequestSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation'
  },
  
  // Request Details
  requestNumber: {
    type: String,
    unique: true,
    required: true
  },
  
  // User Contact
  userContact: {
    name: String,
    email: String,
    phone: String
  },
  
  // Materials List (AI Generated)
  materials: [{
    name: String,
    quantity: Number,
    unit: String,
    specifications: String,
    estimatedPrice: Number,
    category: String
  }],
  
  totalEstimatedCost: {
    type: Number,
    default: 0
  },
  
  // Status Tracking
  status: {
    type: String,
    enum: ['pending', 'reviewing', 'quoted', 'accepted', 'rejected', 'completed'],
    default: 'pending',
    index: true
  },
  
  // Vindem-Ieftin Response
  vindemIeftinOffer: {
    materials: [{
      materialId: mongoose.Schema.Types.ObjectId,
      name: String,
      quantity: Number,
      unit: String,
      unitPrice: Number,
      totalPrice: Number,
      availability: String, // 'in_stock', 'on_order', 'unavailable'
      deliveryDays: Number,
      notes: String
    }],
    subtotal: Number,
    commission: Number, // 6% from platform
    platformFee: Number, // Our fee
    tax: Number,
    deliveryFee: Number,
    total: Number,
    validUntil: Date,
    notes: String,
    respondedAt: Date,
    respondedBy: String // Vindem-Ieftin user ID
  },
  
  // Timeline
  submittedAt: {
    type: Date,
    default: Date.now
  },
  reviewedAt: Date,
  quotedAt: Date,
  acceptedAt: Date,
  completedAt: Date,
  
  // Notes & Communication
  userNotes: String,
  internalNotes: String, // For Vindem-Ieftin
  
  // Metadata
  source: {
    type: String,
    enum: ['chat', 'project_tab', 'wizard', 'manual'],
    default: 'chat'
  },
  
  // Analytics
  viewedByVindem: {
    type: Boolean,
    default: false
  },
  viewedAt: Date,
  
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

// Indexes for performance
materialsRequestSchema.index({ userId: 1, status: 1 });
materialsRequestSchema.index({ status: 1, createdAt: -1 });
materialsRequestSchema.index({ requestNumber: 1 });

// Pre-save middleware
materialsRequestSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  // Calculate total estimated cost if not set
  if (this.materials && this.materials.length > 0) {
    this.totalEstimatedCost = this.materials.reduce((sum, item) => {
      return sum + (item.estimatedPrice || 0);
    }, 0);
  }
  
  next();
});

// Generate unique request number
materialsRequestSchema.statics.generateRequestNumber = async function() {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  
  // Find highest number for today
  const prefix = `VIM-${year}${month}${day}`;
  const lastRequest = await this.findOne({
    requestNumber: new RegExp(`^${prefix}`)
  }).sort({ requestNumber: -1 });
  
  let sequence = 1;
  if (lastRequest) {
    const lastSeq = parseInt(lastRequest.requestNumber.split('-').pop());
    sequence = lastSeq + 1;
  }
  
  return `${prefix}-${sequence.toString().padStart(4, '0')}`;
};

// Method to add Vindem-Ieftin offer
materialsRequestSchema.methods.addOffer = function(offerData) {
  this.vindemIeftinOffer = offerData;
  this.status = 'quoted';
  this.quotedAt = new Date();
  return this.save();
};

// Method to accept offer
materialsRequestSchema.methods.acceptOffer = function() {
  if (this.status !== 'quoted') {
    throw new Error('Cannot accept offer - not in quoted status');
  }
  this.status = 'accepted';
  this.acceptedAt = new Date();
  return this.save();
};

// Method to reject offer
materialsRequestSchema.methods.rejectOffer = function(reason) {
  this.status = 'rejected';
  this.userNotes = (this.userNotes || '') + `\nRejection reason: ${reason}`;
  return this.save();
};

module.exports = mongoose.model('MaterialsRequest', materialsRequestSchema);
