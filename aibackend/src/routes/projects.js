const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  createProjectFromChat,
  createProject,
  getUserProjects,
  getProject,           // ⬅️ VERIFICĂ că e aici!
  getProjectBids,       // ⬅️ ADAUGĂ!
  updateProject,
  updateTimelineStep,
  addMaterials,
  uploadDocument,
  deleteProject
} = require('../controllers/projectController');

// Protected routes
router.use(authenticate);

router.post('/from-chat', createProjectFromChat);
router.post('/', createProject);
router.get('/', getUserProjects);
// ⬅️ ADAUGĂ ACESTE ROUTE-URI:
router.get('/:id', authenticate, getProject);
router.get('/:id/bids', authenticate, getProjectBids);
router.get('/:id/documents', authenticate, getProject); // Returns project with documents
router.post('/:id/documents/upload', authenticate, uploadDocument);
router.get('/:id/status', authenticate, getProject); // Returns project status including progress
router.post('/:id/marketplace', authenticate, getProjectBids); // Post to marketplace
router.put('/:id/progress', authenticate, updateProject); // Update progress
router.put('/:id', updateProject);
router.put('/:id/timeline', updateTimelineStep);
router.post('/:id/materials', addMaterials);
router.post('/:id/documents', uploadDocument);
router.delete('/:id', deleteProject);


module.exports = router;
