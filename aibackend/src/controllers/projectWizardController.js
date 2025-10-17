const Project = require('../models/Project');
const Document = require('../models/Document');
const Permit = require('../models/Permit');
const MaterialsList = require('../models/MaterialsList');
const budgetService = require('../services/budgetEstimationService');
const materialsService = require('../services/materialsGenerationService');
const vindemIeftinService = require('../services/vindemIeftinService');
const aiService = require('../services/aiService');

/**
 * Project Wizard Controller - 6 Step Process
 * PAS 0: Initial Idea
 * PAS 1: Technical Planning
 * PAS 2: Permits & Approvals
 * PAS 3: Material Acquisition
 * PAS 4: Contractor Matching
 * PAS 5: Execution & Monitoring
 */

// PAS 0: Analyze initial project idea
exports.analyzeIdea = async (req, res) => {
  try {
    const { userId, input, inputType } = req.body; // inputType: 'text', 'voice', 'photo'

    // Use AI to analyze project idea
    const analysis = await aiService.extractProjectData([
      { role: 'user', content: input }
    ]);

    // Check land registry (ANCPI) if location provided
    let landCheck = null;
    if (analysis.project?.location?.city) {
      // TODO: Integrate ANCPI API
      landCheck = {
        cadastru: 'Available',
        puz: 'Residential Zone',
        restrictions: []
      };
    }

    // Estimate budget
    let budgetEstimation = null;
    if (analysis.hasEnoughData && analysis.project) {
      budgetEstimation = await budgetService.estimateProjectBudget({
        type: analysis.project.type,
        area: analysis.project.technical?.area,
        location: analysis.project.location,
        constructionType: 'caramida', // default
        finishLevel: 'standard'
      });
    }

    // Check Law 50/1991 exceptions
    const law50Exceptions = checkLaw50Exceptions(analysis.project);

    // Check PNRR eligibility
    const pnrrEligibility = budgetService.checkPNRRFunding(
      analysis.project || {},
      []
    );

    res.json({
      success: true,
      analysis: {
        ...analysis,
        landCheck,
        budgetEstimation: budgetEstimation?.budget,
        timeline: budgetEstimation?.timeline,
        law50Exceptions,
        pnrrEligibility,
        readyForNextStep: analysis.hasEnoughData && analysis.confidence !== 'low'
      }
    });

  } catch (error) {
    console.error('Error analyzing idea:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// PAS 0: Create project from analyzed idea
exports.createProjectFromIdea = async (req, res) => {
  try {
    const { userId, projectData, conversationId } = req.body;

    // Create project
    const project = new Project({
      userId,
      name: projectData.title || `Proiect ${projectData.type}`,
      description: projectData.description,
      type: projectData.type,
      status: 'planning',
      location: projectData.location,
      budget: projectData.budget,
      technical: projectData.technical,
      timeline: {
        estimatedDuration: projectData.timeline?.estimatedDuration || 4
      },
      conversationId,
      wizardStep: 1, // Move to Step 1
      wizardData: {
        step0: {
          completed: true,
          completedAt: new Date(),
          data: projectData
        }
      }
    });

    await project.save();

    res.json({
      success: true,
      project: {
        id: project._id,
        name: project.name,
        type: project.type,
        status: project.status,
        currentStep: 1
      },
      message: 'Proiect creat! Trecem la planificare tehnică.'
    });

  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// PAS 1: Technical planning - upload documents
exports.uploadProjectDocument = async (req, res) => {
  try {
    const { projectId, userId, documentType } = req.body;
    const file = req.file; // From multer

    if (!file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    const project = await Project.findById(projectId);
    if (!project || project.userId !== userId) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    // Create document record
    const document = new Document({
      projectId,
      userId,
      type: documentType,
      name: file.originalname,
      file: {
        url: `/uploads/${file.filename}`,
        path: file.path,
        size: file.size,
        mimeType: file.mimetype,
        originalName: file.originalname
      },
      status: 'pending'
    });

    // TODO: OCR processing for text extraction
    // if (file.mimetype === 'application/pdf') {
    //   document.metadata.extractedText = await ocrService.extractText(file.path);
    // }

    await document.save();

    // Update project
    if (!project.documents) project.documents = [];
    project.documents.push(document._id);
    await project.save();

    res.json({
      success: true,
      document: {
        id: document._id,
        type: document.type,
        name: document.name,
        uploadedAt: document.createdAt
      }
    });

  } catch (error) {
    console.error('Error uploading document:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// PAS 1: Generate AI documents (DTAC, CU request, etc.)
exports.generateDocument = async (req, res) => {
  try {
    const { projectId, userId, documentType } = req.body;

    const project = await Project.findById(projectId);
    if (!project || project.userId !== userId) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    // TODO: Use AI to generate document
    const generatedContent = await generateDocumentContent(project, documentType);

    const document = new Document({
      projectId,
      userId,
      type: documentType,
      name: `${documentType}_${Date.now()}.pdf`,
      generatedByAI: true,
      aiGenerationData: {
        prompt: `Generate ${documentType} for ${project.type}`,
        model: 'gpt-4-turbo-preview',
        timestamp: new Date()
      },
      status: 'draft',
      file: {
        url: generatedContent.url,
        size: generatedContent.size,
        mimeType: 'application/pdf'
      }
    });

    await document.save();

    res.json({
      success: true,
      document: {
        id: document._id,
        type: document.type,
        name: document.name,
        downloadUrl: document.file.url
      }
    });

  } catch (error) {
    console.error('Error generating document:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// PAS 1: Complete technical planning
exports.completeTechnicalPlanning = async (req, res) => {
  try {
    const { projectId, userId, technicalData } = req.body;

    const project = await Project.findById(projectId);
    if (!project || project.userId !== userId) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    // Update project with technical details
    project.technical = {
      ...project.technical,
      ...technicalData
    };

    project.wizardStep = 2; // Move to Step 2 (Permits)
    project.wizardData.step1 = {
      completed: true,
      completedAt: new Date(),
      data: technicalData
    };

    await project.save();

    res.json({
      success: true,
      project: {
        id: project._id,
        currentStep: 2
      },
      message: 'Planificare tehnică completă! Trecem la autorizații.'
    });

  } catch (error) {
    console.error('Error completing technical planning:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// PAS 2: Generate permit forms
exports.generatePermitForms = async (req, res) => {
  try {
    const { projectId, userId, permitTypes } = req.body;

    const project = await Project.findById(projectId)
      .populate('documents');
    
    if (!project || project.userId !== userId) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    const generatedForms = [];

    for (const permitType of permitTypes) {
      // Create permit record
      const permit = new Permit({
        projectId,
        userId,
        type: permitType,
        name: getPermitName(permitType),
        status: 'draft',
        aiGenerated: true,
        aiGenerationData: {
          formData: project.toObject(),
          template: permitType,
          generatedAt: new Date()
        }
      });

      // TODO: Generate actual form content using AI
      // This would use AI to fill out Romanian permit forms

      await permit.save();
      generatedForms.push(permit);
    }

    res.json({
      success: true,
      permits: generatedForms.map(p => ({
        id: p._id,
        type: p.type,
        name: p.name,
        status: p.status
      })),
      message: 'Formulare generate! Verifică și trimite.'
    });

  } catch (error) {
    console.error('Error generating permit forms:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// PAS 2: Submit permit for approval
exports.submitPermit = async (req, res) => {
  try {
    const { permitId, userId, submissionData } = req.body;

    const permit = await Permit.findById(permitId);
    if (!permit || permit.userId !== userId) {
      return res.status(404).json({ success: false, error: 'Permit not found' });
    }

    // Update permit with submission details
    permit.status = 'pending';
    permit.submittedTo = submissionData.authority;
    permit.submittedAt = new Date();
    permit.submissionMethod = submissionData.method || 'online';
    permit.confirmationNumber = submissionData.confirmationNumber;

    // Calculate auto-approval deadline (OUG 31/2025 - 30 days)
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + 30);
    permit.approvalDeadline = deadline;
    permit.autoApprovalDate = deadline;

    permit.addTimeline('submitted', `Cerere trimisă la ${submissionData.authority.authority}`);

    await permit.save();

    res.json({
      success: true,
      permit: {
        id: permit._id,
        status: permit.status,
        autoApprovalDate: permit.autoApprovalDate,
        daysUntilAutoApproval: 30
      },
      message: 'Cerere trimisă! Aprobare automată în 30 zile conform OUG 31/2025.'
    });

  } catch (error) {
    console.error('Error submitting permit:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// PAS 3: Generate materials list
exports.generateMaterialsList = async (req, res) => {
  try {
    const { projectId, userId } = req.body;

    const project = await Project.findById(projectId);
    if (!project || project.userId !== userId) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    // Generate materials using AI
    const materialsData = await materialsService.generateMaterialsList({
      type: project.type,
      area: project.technical.area,
      floors: project.technical.floors,
      rooms: project.technical.rooms,
      constructionType: project.technical.constructionType || 'caramida',
      roofType: project.technical.roofType || 'tigla',
      hasBasement: project.technical.hasBasement || false,
      specialFeatures: project.technical.specialFeatures || [],
      finishLevel: project.technical.finishLevel || 'standard'
    });

    // Create MaterialsList document
    const materialsList = new MaterialsList({
      projectId,
      userId,
      name: `Lista Materiale - ${project.name}`,
      description: `Generată automat pentru ${project.type} ${project.technical.area}m²`,
      projectDetails: materialsData.projectDetails,
      materials: materialsData.materials,
      summary: materialsData.summary,
      generatedBy: 'ai',
      generatedAt: new Date(),
      aiGenerationData: {
        model: materialsData.aiModel,
        tokensUsed: 0,
        confidence: 85
      },
      budget: {
        allocated: project.budget?.max || 0
      }
    });

    await materialsList.save();

    // Update project
    project.wizardStep = 3;
    project.wizardData.step3 = {
      completed: false,
      materialsListId: materialsList._id
    };
    await project.save();

    res.json({
      success: true,
      materialsList: {
        id: materialsList._id,
        totalItems: materialsList.summary.totalItems,
        totalCost: materialsList.summary.totalEstimatedCost,
        currency: materialsList.summary.currency
      },
      message: 'Listă materiale generată! Verifică și solicită ofertă.'
    });

  } catch (error) {
    console.error('Error generating materials list:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// PAS 3: Request quote from Vindem-Ieftin
exports.requestVindemIeftinQuote = async (req, res) => {
  try {
    const { materialsListId, userId, projectData, contactInfo } = req.body;

    const result = await vindemIeftinService.requestQuote(
      materialsListId,
      projectData,
      contactInfo
    );

    res.json(result);

  } catch (error) {
    console.error('Error requesting quote:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get project wizard status
exports.getWizardStatus = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { userId } = req.query;

    const project = await Project.findById(projectId);
    if (!project || project.userId !== userId) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    // Get related documents, permits, materials
    const documents = await Document.find({ projectId }).select('-metadata.extractedText');
    const permits = await Permit.find({ projectId });
    const materialsList = await MaterialsList.findOne({ projectId });

    const status = {
      currentStep: project.wizardStep,
      steps: {
        step0: {
          name: 'Ideea inițială',
          completed: project.wizardData?.step0?.completed || false,
          completedAt: project.wizardData?.step0?.completedAt
        },
        step1: {
          name: 'Planificare tehnică',
          completed: project.wizardData?.step1?.completed || false,
          completedAt: project.wizardData?.step1?.completedAt,
          documents: documents.length
        },
        step2: {
          name: 'Autorizații',
          completed: project.wizardData?.step2?.completed || false,
          permits: permits.length,
          pendingPermits: permits.filter(p => ['pending', 'in_review'].includes(p.status)).length,
          approvedPermits: permits.filter(p => ['approved', 'auto_approved'].includes(p.status)).length
        },
        step3: {
          name: 'Materiale',
          completed: project.wizardData?.step3?.completed || false,
          hasMaterialsList: !!materialsList,
          quoteRequested: !!materialsList?.vindemIeftinQuote?.quoteId
        },
        step4: {
          name: 'Firme',
          completed: project.wizardData?.step4?.completed || false
        },
        step5: {
          name: 'Execuție',
          completed: project.wizardData?.step5?.completed || false
        }
      },
      project: {
        id: project._id,
        name: project.name,
        type: project.type,
        status: project.status,
        progress: calculateProjectProgress(project, documents, permits, materialsList)
      }
    };

    res.json({ success: true, status });

  } catch (error) {
    console.error('Error getting wizard status:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Helper functions
function checkLaw50Exceptions(projectData) {
  if (!projectData) return { hasExceptions: false, exceptions: [] };

  const exceptions = [];

  // Gard sub 2m nu necesită autorizație
  if (projectData.type === 'gard' && projectData.technical?.height < 2) {
    exceptions.push('Gard sub 2m - nu necesită autorizație de construire');
  }

  return {
    hasExceptions: exceptions.length > 0,
    exceptions
  };
}

function getPermitName(permitType) {
  const names = {
    'certificat_urbanism': 'Certificat de Urbanism',
    'autorizatie_construire': 'Autorizație de Construire',
    'aviz_apm': 'Aviz Protecția Mediului',
    'aviz_isu': 'Aviz ISU',
    'aviz_enel': 'Aviz Racord Electric',
    'aviz_apa': 'Aviz Racord Apă',
    'aviz_gaze': 'Aviz Racord Gaze'
  };
  return names[permitType] || permitType;
}

async function generateDocumentContent(project, documentType) {
  // TODO: Implement actual document generation
  // This would use AI + templates to generate PDFs
  return {
    url: `/documents/${documentType}_${Date.now()}.pdf`,
    size: 1024000
  };
}

function calculateProjectProgress(project, documents, permits, materialsList) {
  let progress = 0;
  
  // Step weights
  const weights = {
    step0: 10,
    step1: 20,
    step2: 30,
    step3: 20,
    step4: 10,
    step5: 10
  };

  if (project.wizardData?.step0?.completed) progress += weights.step0;
  if (project.wizardData?.step1?.completed) progress += weights.step1;
  if (project.wizardData?.step2?.completed) progress += weights.step2;
  if (project.wizardData?.step3?.completed) progress += weights.step3;
  if (project.wizardData?.step4?.completed) progress += weights.step4;
  if (project.wizardData?.step5?.completed) progress += weights.step5;

  return Math.min(progress, 100);
}

module.exports = exports;
