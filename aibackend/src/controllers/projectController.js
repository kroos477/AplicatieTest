const Project = require('../models/Project');
const Conversation = require('../models/Conversation');
const aiService = require('../services/aiService');

// CREATE PROJECT din Chat AI
exports.createProjectFromChat = async (req, res) => {
  try {
    const { conversationId } = req.body;
    
    // Obține conversația
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: 'Conversație negăsită'
      });
    }
    
    // Extrage date structurate din conversație
    const extracted = await aiService.extractProjectData(conversation.messages);
    
    if (!extracted.hasEnoughData) {
      return res.status(400).json({
        success: false,
        error: 'Date insuficiente pentru creare proiect',
        nextQuestions: extracted.nextQuestions,
        suggestions: extracted.suggestions
      });
    }
    
    // Creează proiect cu datele extrase
    const project = new Project({
      userId: req.userId,
      title: extracted.project.title || 'Proiect nou',
      description: extracted.project.description || '',
      type: extracted.project.type || 'casa',
      status: 'idea',
      location: extracted.project.location,
      budget: extracted.project.budget,
      technical: extracted.project.technical,
      materials: extracted.project.materials || [],
      aiConversationId: conversationId,
      timeline: [
        { step: 0, stepName: 'Ideea Inițială', status: 'completed' },
        { step: 1, stepName: 'Planificare Tehnică', status: 'in_progress' },
        { step: 2, stepName: 'Obținere Avize', status: 'not_started' },
        { step: 3, stepName: 'Achiziție Materiale', status: 'not_started' },
        { step: 4, stepName: 'Oferte Firme', status: 'not_started' },
        { step: 5, stepName: 'Execuție', status: 'not_started' }
      ]
    });
    
    await project.save();
    
    res.status(201).json({
      success: true,
      message: 'Proiect creat cu succes din conversație!',
      project,
      extracted,
      nextStep: 'planning'
    });
    
  } catch (error) {
    console.error('Eroare creare proiect din chat:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// CREATE PROJECT manual (din wizard)
exports.createProject = async (req, res) => {
  try {
    const projectData = req.body;
    
    const project = new Project({
      userId: req.userId,
      ...projectData,
      status: 'idea',
      timeline: [
        { step: 0, stepName: 'Ideea Inițială', status: 'completed' },
        { step: 1, stepName: 'Planificare Tehnică', status: 'in_progress' },
        { step: 2, stepName: 'Obținere Avize', status: 'not_started' },
        { step: 3, stepName: 'Achiziție Materiale', status: 'not_started' },
        { step: 4, stepName: 'Oferte Firme', status: 'not_started' },
        { step: 5, stepName: 'Execuție', status: 'not_started' }
      ]
    });
    
    await project.save();
    
    res.status(201).json({
      success: true,
      message: 'Proiect creat cu succes!',
      project
    });
    
  } catch (error) {
    console.error('Eroare creare proiect:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// GET toate proiectele utilizatorului
// GET all user projects
exports.getUserProjects = async (req, res) => {
  try {
    const projects = await Project.find({ userId: req.userId })
      .sort({ createdAt: -1 });
    
    console.log('✅ Projects found for user:', req.userId, '→', projects.length);
    
    // 🔧 FIX: Răspuns standardizat
    res.json({
      success: true,
      data: projects,        // ⬅️ IMPORTANT: 'data' key
      count: projects.length,
      pagination: {
        page: 1,
        limit: projects.length,
        total: projects.length
      }
    });
    
  } catch (error) {
    console.error('❌ Error getting projects:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
// GET /api/projects/:id - Obține un singur proiect
exports.getProject = async (req, res) => {
  try {
    const projectId = req.params.id;
    
    console.log('📋 Get project:', projectId, 'for user:', req.userId);
    
    // Găsește proiectul
    const project = await Project.findOne({
      _id: projectId,
      userId: req.userId  // ⬅️ IMPORTANT: Verifică că e al user-ului
    });
    
    if (!project) {
      console.log('❌ Project not found:', projectId);
      return res.status(404).json({
        success: false,
        error: 'Proiect negăsit'
      });
    }
    
    console.log('✅ Project found:', project.title);
    
    res.json({
      success: true,
      data: project,
      project: project  // ⬅️ Ambele keys pentru compatibilitate
    });
    
  } catch (error) {
    console.error('❌ Eroare getProject:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// GET /api/projects/:id/bids - Obține oferte pentru proiect
exports.getProjectBids = async (req, res) => {
  try {
    const projectId = req.params.id;
    
    console.log('📊 Get bids for project:', projectId);
    
    // Verifică că proiectul există și e al user-ului
    const project = await Project.findOne({
      _id: projectId,
      userId: req.userId
    });
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Proiect negăsit'
      });
    }
    
    // TODO: Când va fi gata Bid model
    // const bids = await Bid.find({ projectId }).populate('companyId');
    
    // Deocamdată returnăm array gol
    res.json({
      success: true,
      bids: [],
      data: [],  // ⬅️ Ambele keys
      count: 0,
      message: 'Marketplace în dezvoltare - oferte disponibile în curând'
    });
    
  } catch (error) {
    console.error('❌ Eroare getProjectBids:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
// UPDATE proiect
exports.updateProject = async (req, res) => {
  try {
    const updates = req.body;
    
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: updates },
      { new: true, runValidators: true }
    );
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Proiect negăsit'
      });
    }
    
    res.json({
      success: true,
      message: 'Proiect actualizat cu succes!',
      project
    });
    
  } catch (error) {
    console.error('Eroare actualizare proiect:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// UPDATE timeline step
exports.updateTimelineStep = async (req, res) => {
  try {
    const { step, status } = req.body;
    
    const project = await Project.findOne({
      _id: req.params.id,
      userId: req.userId
    });
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Proiect negăsit'
      });
    }
    
    // Update timeline
    const timelineItem = project.timeline.find(t => t.step === step);
    if (timelineItem) {
      timelineItem.status = status;
      if (status === 'in_progress' && !timelineItem.startDate) {
        timelineItem.startDate = new Date();
      }
      if (status === 'completed' && !timelineItem.endDate) {
        timelineItem.endDate = new Date();
      }
    }
    
    // Update project status
    const statusMap = {
      0: 'idea',
      1: 'planning',
      2: 'permits',
      3: 'materials',
      4: 'bidding',
      5: 'execution'
    };
    project.status = statusMap[step] || project.status;
    
    await project.save();
    
    res.json({
      success: true,
      message: 'Timeline actualizat!',
      project
    });
    
  } catch (error) {
    console.error('Eroare actualizare timeline:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// ADD materials to project
exports.addMaterials = async (req, res) => {
  try {
    const { materials } = req.body;
    
    const project = await Project.findOne({
      _id: req.params.id,
      userId: req.userId
    });
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Proiect negăsit'
      });
    }
    
    project.materials.push(...materials);
    await project.save();
    
    res.json({
      success: true,
      message: 'Materiale adăugate!',
      project
    });
    
  } catch (error) {
    console.error('Eroare adăugare materiale:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// UPLOAD document
exports.uploadDocument = async (req, res) => {
  try {
    const { type, name, url } = req.body;
    
    const project = await Project.findOne({
      _id: req.params.id,
      userId: req.userId
    });
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Proiect negăsit'
      });
    }
    
    project.documents.push({
      type,
      name,
      url,
      status: 'pending'
    });
    
    await project.save();
    
    res.json({
      success: true,
      message: 'Document adăugat!',
      project
    });
    
  } catch (error) {
    console.error('Eroare upload document:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// DELETE project
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Proiect negăsit'
      });
    }
    
    res.json({
      success: true,
      message: 'Proiect șters cu succes!'
    });
    
  } catch (error) {
    console.error('Eroare ștergere proiect:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};