const materialsService = require('../services/materialsScraperService');

// Caută material specific
exports.searchMaterial = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Query de căutare este obligatoriu',
      });
    }

    const result = await materialsService.searchMaterial(query);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Eroare căutare material:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// Obține lista materialelor comune
exports.getCommonMaterials = async (req, res) => {
  try {
    const materials = materialsService.getCommonMaterials();

    res.json({
      success: true,
      count: materials.length,
      data: materials,
    });
  } catch (error) {
    console.error('Eroare obținere materiale:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// Obține categorii
exports.getCategories = async (req, res) => {
  try {
    const categories = materialsService.getCategoriesList();

    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error('Eroare obținere categorii:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// Calculează materiale pentru casă
exports.calculateForHouse = async (req, res) => {
  try {
    const { area, floors, type } = req.body;

    if (!area || area <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Suprafața este obligatorie',
      });
    }

    const result = await materialsService.calculateMaterialsForHouse(
      area,
      floors || 1,
      type || 'standard'
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Eroare calcul materiale:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// Obține prețuri multiple materiale
exports.getBulkPrices = async (req, res) => {
  try {
    const { materials } = req.body; // array de material names

    if (!materials || !Array.isArray(materials)) {
      return res.status(400).json({
        success: false,
        error: 'Lista de materiale este obligatorie',
      });
    }

    const results = await Promise.all(
      materials.map(m => materialsService.searchMaterial(m))
    );

    res.json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error('Eroare prețuri bulk:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};