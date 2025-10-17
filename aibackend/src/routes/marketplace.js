const express = require('express');
const router = express.Router();
const marketplaceController = require('../controllers/contractorMarketplaceController');

// User/Owner endpoints
router.post('/list-project', marketplaceController.postProjectToMarketplace);
router.get('/bids/:projectId', marketplaceController.getProjectBids);
router.post('/accept-bid', marketplaceController.acceptBid);

// Company/Contractor endpoints
router.get('/listings', marketplaceController.getMarketplaceListings);
router.post('/submit-bid', marketplaceController.submitBid);

module.exports = router;
