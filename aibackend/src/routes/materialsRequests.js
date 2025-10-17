const express = require('express');
const router = express.Router();
const materialsRequestController = require('../controllers/materialsRequestController');

// User routes
router.post('/create', materialsRequestController.createRequest);
router.get('/user/:userId', materialsRequestController.getUserRequests);
router.get('/:requestId', materialsRequestController.getRequestDetails);
router.post('/:requestId/accept', materialsRequestController.acceptOffer);
router.post('/:requestId/reject', materialsRequestController.rejectOffer);
router.delete('/:requestId', materialsRequestController.deleteRequest);

// Vindem-Ieftin routes
router.get('/pending/all', materialsRequestController.getPendingRequests);
router.post('/:requestId/mark-viewed', materialsRequestController.markAsViewed);
router.post('/:requestId/submit-offer', materialsRequestController.submitOffer);
router.put('/:requestId/status', materialsRequestController.updateStatus);

// Admin/Statistics
router.get('/statistics/all', materialsRequestController.getStatistics);

module.exports = router;
