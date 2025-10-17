const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getCompanies,
  getCompany,
  getCompanyTypes,
  submitBid,
  getProjectBids,
  updateBidStatus,
} = require('../controllers/companiesController');

// Public routes
router.get('/', getCompanies);
router.get('/types', getCompanyTypes);
router.get('/:id', getCompany);

// Protected routes
router.post('/bids', authenticate, submitBid);
router.get('/bids/project/:projectId', authenticate, getProjectBids);
router.put('/bids/:bidId', authenticate, updateBidStatus);

module.exports = router;