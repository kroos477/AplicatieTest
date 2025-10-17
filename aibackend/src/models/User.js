const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true,
    lowercase: true,
    trim: true 
  },
  password: { 
    type: String, 
    required: true,
    minlength: 6 
  },
  phone: String,
  
  profile: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    avatar: String,
    companyName: String,
    cui: String
  },
  
  userType: {
    type: String,
    enum: ['individual', 'company'],
    default: 'individual'
  },
  
  onboarding: {
    completed: { type: Boolean, default: false },
    currentStep: { type: Number, default: 0 },
    completedAt: Date
  },
  
  subscription: {
    type: {
      type: String,
      enum: ['free', 'basic', 'premium'],
      default: 'free'
    },
    credits: { type: Number, default: 3 }, // 3 proiecte gratis
    expiresAt: Date
  },
  
  preferences: {
    notifications: { type: Boolean, default: true },
    newsletter: { type: Boolean, default: false },
    language: { type: String, default: 'ro' }
  },
  
  isVerified: { type: Boolean, default: false },
  lastLogin: Date,
  fcmToken: String,
  
}, { 
  timestamps: true 
});

// Hash password înainte de save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method pentru comparare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Index pentru căutări rapide
userSchema.index({ email: 1 });
userSchema.index({ 'profile.companyName': 1 });

module.exports = mongoose.model('User', userSchema);