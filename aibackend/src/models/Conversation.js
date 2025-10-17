const mongoose = require('mongoose');

const reactionSchema = new mongoose.Schema({
  type: { type: String, enum: ['helpful', 'not_helpful', 'thumbs_up', 'thumbs_down', 'heart', 'star'], required: true },
  timestamp: { type: Date, default: Date.now }
});

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  processedContent: { type: String }, // Processed version for AI (cleaned multimodal input)
  inputType: { type: String, enum: ['text', 'voice', 'photo', 'document'], default: 'text' },
  timestamp: { type: Date, default: Date.now },
  reactions: [reactionSchema],

  // Metadata for multimodal messages
  metadata: {
    voiceDuration: Number, // seconds for voice input
    imageAnalysis: {
      type: String, // 'construction', 'document', 'site'
      confidence: Number,
      dimensions: {
        width: Number,
        height: Number,
        area: Number
      }
    },
    ocrResult: {
      extractedText: String,
      documentType: String, // 'cu', 'dtac', 'contract', 'factura'
      confidence: Number
    }
  }
});

const conversationSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  messages: [messageSchema],
  
  // Enhanced metadata
  title: { type: String }, // Auto-generated or user-set
  category: { type: String, default: 'general' }, // casa, gard, extensie, renovare, prețuri, etc.
  starred: { type: Boolean, default: false, index: true },
  archived: { type: Boolean, default: false, index: true },
  
  // Attached project (for context in chat)
  attachedProjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  
  // Extracted project data
  extractedData: {
    hasEnoughData: { type: Boolean, default: false },
    confidence: { type: String, enum: ['high', 'medium', 'low'], default: 'low' },
    projectType: { type: String },
    location: {
      city: String,
      county: String
    },
    budget: {
      min: Number,
      max: Number,
      currency: String
    },
    technical: {
      area: Number,
      floors: Number,
      rooms: Number
    }
  },
  
  // Analytics
  analytics: {
    messageCount: { type: Number, default: 0 },
    userMessageCount: { type: Number, default: 0 },
    aiMessageCount: { type: Number, default: 0 },
    avgResponseTime: { type: Number, default: 0 },
    lastActivityAt: { type: Date, default: Date.now }
  },
  
  // Timestamps
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now }
});

// Indexes for performance
conversationSchema.index({ userId: 1, updatedAt: -1 });
conversationSchema.index({ userId: 1, starred: 1 });
conversationSchema.index({ userId: 1, archived: 1 });
conversationSchema.index({ 'messages.content': 'text' }); // Full-text search

// Pre-save middleware to update analytics
conversationSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  // Update message counts
  this.analytics.messageCount = this.messages.length;
  this.analytics.userMessageCount = this.messages.filter(m => m.role === 'user').length;
  this.analytics.aiMessageCount = this.messages.filter(m => m.role === 'assistant').length;
  this.analytics.lastActivityAt = new Date();
  
  // Auto-generate title from first user message if not set
  if (!this.title && this.messages.length > 0) {
    const firstUserMessage = this.messages.find(m => m.role === 'user');
    if (firstUserMessage) {
      this.title = firstUserMessage.content.substring(0, 50) + (firstUserMessage.content.length > 50 ? '...' : '');
    }
  }
  
  next();
});

module.exports = mongoose.model('Conversation', conversationSchema);
