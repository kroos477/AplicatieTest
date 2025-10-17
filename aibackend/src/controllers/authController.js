const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

// REGISTER
exports.register = async (req, res) => {
  try {
    const { 
      email, 
      password, 
      firstName, 
      lastName, 
      phone,
      userType,
      companyName,
      cui 
    } = req.body;
    
    // Validare
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        error: 'Email, parolă, nume și prenume sunt obligatorii'
      });
    }
    
    // Verifică dacă există deja
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'Email-ul este deja înregistrat'
      });
    }
    
    // Creează utilizator nou
    const user = new User({
      email: email.toLowerCase(),
      password,
      phone,
      userType: userType || 'individual',
      profile: {
        firstName,
        lastName,
        companyName,
        cui
      },
      onboarding: {
        completed: false,
        currentStep: 0
      },
      subscription: {
        type: 'free',
        credits: 3
      }
    });
    
    await user.save();
    
    // Generează token
    const token = generateToken(user._id.toString());
    
    // Returnează user fără password
    const userResponse = user.toObject();
    delete userResponse.password;
    
    res.status(201).json({
      success: true,
      message: 'Cont creat cu succes!',
      token,
      user: userResponse
    });
    
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      error: 'Eroare la crearea contului: ' + error.message
    });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Validare
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email și parolă sunt obligatorii'
      });
    }
    
    // Găsește utilizatorul
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Email sau parolă greșite'
      });
    }
    
    // Verifică parola
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Email sau parolă greșite'
      });
    }
    
    // Update last login
    user.lastLogin = new Date();
    await user.save();
    
    // Generează token
    const token = generateToken(user._id.toString());
    
    // Returnează user fără password
    const userResponse = user.toObject();
    delete userResponse.password;
    
    res.json({
      success: true,
      message: 'Autentificare reușită!',
      token,
      user: userResponse
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Eroare la autentificare: ' + error.message
    });
  }
};

// GET CURRENT USER
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Utilizator negăsit'
      });
    }
    
    res.json({
      success: true,
      user
    });
    
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      error: 'Eroare la obținerea datelor: ' + error.message
    });
  }
};

// UPDATE ONBOARDING
exports.updateOnboarding = async (req, res) => {
  try {
    const { step, completed } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        'onboarding.currentStep': step,
        'onboarding.completed': completed,
        'onboarding.completedAt': completed ? new Date() : undefined
      },
      { new: true }
    ).select('-password');
    
    res.json({
      success: true,
      user
    });
    
  } catch (error) {
    console.error('Update onboarding error:', error);
    res.status(500).json({
      success: false,
      error: 'Eroare la actualizare: ' + error.message
    });
  }
};

// UPDATE PROFILE
exports.updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, companyName, avatar } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        'profile.firstName': firstName,
        'profile.lastName': lastName,
        'profile.companyName': companyName,
        'profile.avatar': avatar,
        phone
      },
      { new: true }
    ).select('-password');
    
    res.json({
      success: true,
      message: 'Profil actualizat cu succes!',
      user
    });
    
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Eroare la actualizare profil: ' + error.message
    });
  }
};