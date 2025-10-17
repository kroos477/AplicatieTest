const express = require('express');
const router = express.Router();
const {
  searchMaterial,
  getCommonMaterials,
  getCategories,
  calculateForHouse,
  getBulkPrices,
} = require('../controllers/materialsController');

// Public routes (nu necesită autentificare pentru prețuri)
router.get('/search', searchMaterial);
router.get('/common', getCommonMaterials);
router.get('/categories', getCategories);
router.post('/calculate', calculateForHouse);
router.post('/bulk-prices', getBulkPrices);

module.exports = router;