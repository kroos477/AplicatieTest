const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const wizardController = require('../controllers/projectWizardController');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'src/uploads/documents/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images and PDFs
    if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only images and PDFs are allowed'));
    }
  }
});

// PAS 0: Initial Idea
router.post('/analyze-idea', wizardController.analyzeIdea);
router.post('/create-from-idea', wizardController.createProjectFromIdea);

// PAS 1: Technical Planning
router.post('/upload-document', upload.single('document'), wizardController.uploadProjectDocument);
router.post('/generate-document', wizardController.generateDocument);
router.post('/complete-planning', wizardController.completeTechnicalPlanning);

// PAS 2: Permits & Approvals
router.post('/generate-permits', wizardController.generatePermitForms);
router.post('/submit-permit', wizardController.submitPermit);

// PAS 3: Materials
router.post('/generate-materials', wizardController.generateMaterialsList);
router.post('/request-quote', wizardController.requestVindemIeftinQuote);

// General wizard status
router.get('/status/:projectId', wizardController.getWizardStatus);

module.exports = router;
