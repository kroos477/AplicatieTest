const mongoose = require('mongoose');

const permitSchema = new mongoose.Schema({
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
      'certificat_urbanism',           // CU - Step 1
      'autorizatie_construire',        // Main building permit
      'autorizatie_desfiintare',       // Demolition permit
      'aviz_apm',                      // Environmental approval
      'aviz_isu',                      // Fire safety approval
      'aviz_enel',                     // Electricity connection
      'aviz_apa',                      // Water connection
      'aviz_gaze',                     // Gas connection
      'aviz_mediu',                    // Environment approval
      'aviz_monumentelor',             // Historical monuments (if applicable)
      'acord_vecinatate',              // Neighbor consent
      'other'
    ]
  },
  name: {
    type: String,
    required: true
  },
  description: String,
  
  // Status tracking (OUG 31/2025 - 30 days automatic approval)
  status: {
    type: String,
    enum: [
      'not_started',      // Not yet submitted
      'draft',            // Being prepared
      'pending',          // Submitted, waiting for review
      'in_review',        // Under review by authorities
      'approved',         // Approved
      'auto_approved',    // Automatically approved after 30 days (OUG 31/2025)
      'rejected',         // Rejected
      'expired',          // Expired
      'appealed'          // Under appeal
    ],
    default: 'not_started',
    index: true
  },
  
  // Submission details
  submittedTo: {
    authority: String,          // e.g., 'Primăria Timișoara'
    department: String,          // e.g., 'Serviciul Urbanism'
    address: String,
    phone: String,
    email: String,
    website: String
  },
  submittedAt: Date,
  submissionMethod: {
    type: String,
    enum: ['online', 'physical', 'email', 'other'],
    default: 'online'
  },
  confirmationNumber: String,    // Tracking number from authority
  
  // OUG 31/2025 - Automatic approval tracking
  approvalDeadline: Date,        // +30 days from submission (or custom)
  autoApprovalDate: Date,        // Date when auto-approval kicks in
  daysUntilAutoApproval: Number, // Calculated field
  autoApprovalEnabled: {
    type: Boolean,
    default: true
  },
  
  // Approval/Rejection details
  reviewedBy: String,
  reviewedAt: Date,
  approvedAt: Date,
  rejectedAt: Date,
  rejectionReason: String,
  rejectionDetails: {
    code: String,
    category: String,
    resolution: String,           // How to fix the issue
    estimatedTimeToFix: Number    // Days
  },
  
  // Appeal process
  appealSubmittedAt: Date,
  appealReason: String,
  appealDecision: String,
  appealDecidedAt: Date,
  
  // Required documents
  requiredDocuments: [{
    documentType: String,
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document'
    },
    isRequired: Boolean,
    isProvided: Boolean,
    providedAt: Date
  }],
  
  // Validity period
  validFrom: Date,
  validUntil: Date,
  renewalRequired: Boolean,
  renewalDate: Date,
  
  // Fees and payments
  fees: {
    amount: Number,
    currency: {
      type: String,
      default: 'RON'
    },
    paid: Boolean,
    paidAt: Date,
    paymentMethod: String,
    receiptNumber: String
  },
  
  // Conditions and restrictions
  conditions: [String],          // Special conditions imposed by authority
  restrictions: [String],        // Building restrictions
  
  // AI assistance
  aiGenerated: {
    type: Boolean,
    default: false
  },
  aiGenerationData: {
    formData: mongoose.Schema.Types.Mixed,
    template: String,
    generatedAt: Date
  },
  
  // Notifications tracking
  notifications: [{
    type: {
      type: String,
      enum: ['reminder', 'deadline', 'approval', 'rejection', 'expiry_warning']
    },
    message: String,
    sentAt: Date,
    method: String,              // 'push', 'email', 'sms'
    read: Boolean
  }],
  
  // Consultant assistance
  consultantAssigned: {
    consultantId: String,
    consultantName: String,
    assignedAt: Date,
    status: String               // 'active', 'completed'
  },
  
  // Timeline tracking
  timeline: [{
    event: String,
    description: String,
    occurredAt: Date,
    performedBy: String
  }],
  
  // Related permits (dependencies)
  dependsOn: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Permit'
  }],
  requiredFor: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Permit'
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
permitSchema.index({ projectId: 1, type: 1 });
permitSchema.index({ userId: 1, status: 1 });
permitSchema.index({ status: 1, approvalDeadline: 1 }); // For deadline tracking
permitSchema.index({ validUntil: 1 }); // For expiry checks

// Virtuals
permitSchema.virtual('daysUntilDeadline').get(function() {
  if (!this.approvalDeadline) return null;
  const now = new Date();
  const diff = this.approvalDeadline - now;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

permitSchema.virtual('isExpiringSoon').get(function() {
  if (!this.validUntil) return false;
  const days = this.daysUntilExpiry;
  return days !== null && days <= 30 && days > 0;
});

permitSchema.virtual('daysUntilExpiry').get(function() {
  if (!this.validUntil) return null;
  const now = new Date();
  const diff = this.validUntil - now;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

// Pre-save middleware
permitSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  // Calculate auto-approval date (30 days from submission - OUG 31/2025)
  if (this.submittedAt && !this.autoApprovalDate && this.autoApprovalEnabled) {
    const autoDate = new Date(this.submittedAt);
    autoDate.setDate(autoDate.getDate() + 30);
    this.autoApprovalDate = autoDate;
  }
  
  // Calculate days until auto-approval
  if (this.autoApprovalDate && this.status === 'pending') {
    const now = new Date();
    const diff = this.autoApprovalDate - now;
    this.daysUntilAutoApproval = Math.ceil(diff / (1000 * 60 * 60 * 24));
    
    // Auto-approve if deadline passed
    if (diff <= 0 && this.autoApprovalEnabled) {
      this.status = 'auto_approved';
      this.approvedAt = new Date();
      this.reviewedBy = 'Sistem automat (OUG 31/2025)';
    }
  }
  
  next();
});

// Methods
permitSchema.methods.addTimeline = function(event, description, performedBy = 'System') {
  this.timeline.push({
    event,
    description,
    occurredAt: new Date(),
    performedBy
  });
};

permitSchema.methods.addNotification = function(type, message, method = 'push') {
  this.notifications.push({
    type,
    message,
    sentAt: new Date(),
    method,
    read: false
  });
};

permitSchema.methods.markDocumentProvided = function(documentType, documentId) {
  const doc = this.requiredDocuments.find(d => d.documentType === documentType);
  if (doc) {
    doc.isProvided = true;
    doc.documentId = documentId;
    doc.providedAt = new Date();
  }
};

permitSchema.methods.approve = function(reviewedBy = 'Authority') {
  this.status = 'approved';
  this.approvedAt = new Date();
  this.reviewedAt = new Date();
  this.reviewedBy = reviewedBy;
  this.addTimeline('approved', `Permit approved by ${reviewedBy}`, reviewedBy);
};

permitSchema.methods.reject = function(reason, reviewedBy = 'Authority') {
  this.status = 'rejected';
  this.rejectedAt = new Date();
  this.reviewedAt = new Date();
  this.reviewedBy = reviewedBy;
  this.rejectionReason = reason;
  this.addTimeline('rejected', `Permit rejected: ${reason}`, reviewedBy);
};

// Statics
permitSchema.statics.getPendingApprovals = function(userId = null) {
  const query = {
    status: { $in: ['pending', 'in_review'] }
  };
  if (userId) query.userId = userId;
  return this.find(query).sort({ submittedAt: 1 });
};

permitSchema.statics.getExpiringPermits = function(days = 30, userId = null) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  
  const query = {
    validUntil: {
      $gte: new Date(),
      $lte: futureDate
    },
    status: { $in: ['approved', 'auto_approved'] }
  };
  if (userId) query.userId = userId;
  return this.find(query).sort({ validUntil: 1 });
};

permitSchema.statics.getProjectPermits = function(projectId, type = null) {
  const query = { projectId };
  if (type) query.type = type;
  return this.find(query).sort({ createdAt: -1 });
};

permitSchema.statics.checkAutoApprovals = async function() {
  // Find permits eligible for auto-approval (OUG 31/2025)
  const now = new Date();
  const permits = await this.find({
    status: { $in: ['pending', 'in_review'] },
    autoApprovalEnabled: true,
    autoApprovalDate: { $lte: now }
  });
  
  for (const permit of permits) {
    permit.status = 'auto_approved';
    permit.approvedAt = now;
    permit.reviewedBy = 'Sistem automat (OUG 31/2025)';
    permit.addTimeline('auto_approved', 'Aprobare automată conform OUG 31/2025');
    await permit.save();
  }
  
  return permits.length;
};

module.exports = mongoose.model('Permit', permitSchema);
