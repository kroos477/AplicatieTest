const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

class MaterialsGenerationService {
  /**
   * Generate comprehensive materials list using AI
   * Based on project specifications and construction standards
   */
  async generateMaterialsList(projectData) {
    try {
      const {
        type,              // 'casa', 'gard', 'extensie', 'renovare'
        area,              // m²
        floors = 1,
        rooms,
        constructionType,  // 'caramida', 'BCA', 'lemn'
        roofType = 'tigla',
        hasBasement = false,
        specialFeatures = [],
        finishLevel = 'standard'
      } = projectData;

      // Use AI to generate detailed materials list
      const aiMaterials = await this.generateAIMaterialsList(projectData);
      
      // Combine with standard calculations
      const standardMaterials = this.calculateStandardMaterials(projectData);
      
      // Merge and optimize
      const materials = this.mergeMaterialsLists(aiMaterials, standardMaterials);
      
      // Add pricing estimates
      const materialsWithPricing = await this.addPricingEstimates(materials);
      
      // Calculate summary
      const summary = this.calculateSummary(materialsWithPricing);

      return {
        success: true,
        materials: materialsWithPricing,
        summary,
        projectDetails: {
          area,
          floors,
          rooms,
          type,
          constructionType
        },
        generatedAt: new Date(),
        generatedBy: 'ai',
        aiModel: 'gpt-4-turbo-preview'
      };

    } catch (error) {
      console.error('Error generating materials list:', error);
      throw new Error('Failed to generate materials list');
    }
  }

  /**
   * Use AI to generate materials list with precise calculations
   */
  async generateAIMaterialsList(projectData) {
    try {
      const prompt = `Generate a comprehensive materials list for this construction project in Romania:

Project Type: ${projectData.type}
Area: ${projectData.area} m²
Floors: ${projectData.floors}
Rooms: ${projectData.rooms || 'N/A'}
Construction Type: ${projectData.constructionType}
Roof Type: ${projectData.roofType}
Basement: ${projectData.hasBasement ? 'Yes' : 'No'}
Special Features: ${projectData.specialFeatures.join(', ') || 'None'}

Provide a detailed JSON list with:
{
  "materials": [
    {
      "category": "fundatie_structura|zidarie|acoperis|etc",
      "name": "Product name in Romanian",
      "quantity": numerical_value,
      "unit": "buc|mc|mp|ml|kg|tone|sac",
      "specifications": "Technical specs",
      "calculationMethod": "How quantity was calculated",
      "priority": "critical|high|medium|low"
    }
  ]
}

Use Romanian standards and typical construction practices.
Include EXACT quantities based on area calculations.
Be comprehensive but practical.`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4-turbo-preview",
        messages: [
          {
            role: "system",
            content: "You are a construction materials expert in Romania. Calculate precise quantities based on standard construction formulas. Return ONLY valid JSON."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(completion.choices[0].message.content);
      return result.materials || [];

    } catch (error) {
      console.error('Error generating AI materials:', error);
      return [];
    }
  }

  /**
   * Calculate standard materials based on construction formulas
   */
  calculateStandardMaterials(projectData) {
    const { area, floors, constructionType, roofType, hasBasement } = projectData;
    
    const materials = [];

    // FUNDAȚIE & STRUCTURĂ
    if (hasBasement || constructionType !== 'lemn') {
      // Beton fundație
      const foundationVolume = area * 0.3; // m³ (avg 30cm depth)
      materials.push({
        category: 'fundatie_structura',
        name: 'Beton C25/30',
        quantity: Math.ceil(foundationVolume),
        unit: 'mc',
        specifications: 'Pentru fundație, rezistență C25/30',
        calculationMethod: `Suprafață ${area}m² × 0.3m adâncime`,
        priority: 'critical'
      });

      // Fier beton
      const rebarWeight = foundationVolume * 100; // ~100kg/m³
      materials.push({
        category: 'fundatie_structura',
        name: 'Fier beton Ø12mm',
        quantity: Math.ceil(rebarWeight / 1000),
        unit: 'tone',
        specifications: 'Bare 12m, ștreang OB37',
        calculationMethod: `${foundationVolume}m³ × 100kg/m³`,
        priority: 'critical'
      });
    }

    // ZIDĂRIE
    if (constructionType === 'caramida') {
      // Cărămidă
      const wallArea = area * 3 * floors; // Aproximativ pereți
      const bricksNeeded = wallArea * 60; // ~60 cărămizi/m²
      materials.push({
        category: 'zidarie',
        name: 'Cărămidă ceramică',
        quantity: Math.ceil(bricksNeeded),
        unit: 'buc',
        specifications: '250×120×65mm, pentru pereți portanți',
        calculationMethod: `${wallArea}m² pereți × 60 buc/m²`,
        priority: 'critical'
      });

      // Mortar
      const mortarVolume = wallArea * 0.02; // m³
      const cementSacks = Math.ceil(mortarVolume * 7); // ~7 saci/m³
      materials.push({
        category: 'zidarie',
        name: 'Ciment CEM II 42.5',
        quantity: cementSacks,
        unit: 'sac',
        specifications: 'Saci 50kg, pentru mortar zidărie',
        calculationMethod: `${mortarVolume}m³ mortar × 7 saci/m³`,
        priority: 'high'
      });

    } else if (constructionType === 'BCA') {
      // BCA blocks
      const wallArea = area * 3 * floors;
      const bcaBlocks = wallArea * 8; // ~8 BCA/m² (600×250×200)
      materials.push({
        category: 'zidarie',
        name: 'BCA Ytong 600×250×200',
        quantity: Math.ceil(bcaBlocks),
        unit: 'buc',
        specifications: 'Clasa 600, λ=0.11 W/mK',
        calculationMethod: `${wallArea}m² × 8 buc/m²`,
        priority: 'critical'
      });
    }

    // ACOPERIȘ
    const roofArea = area * 1.3; // +30% pentru pantă
    
    if (roofType === 'tigla') {
      materials.push({
        category: 'acoperis',
        name: 'Țiglă ceramică',
        quantity: Math.ceil(roofArea),
        unit: 'mp',
        specifications: 'Bramac sau similar, inclusiv accesorii',
        calculationMethod: `${area}m² × 1.3 (pantă)`,
        priority: 'high'
      });
    } else if (roofType === 'tabla') {
      materials.push({
        category: 'acoperis',
        name: 'Tablă cutată Bilka',
        quantity: Math.ceil(roofArea),
        unit: 'mp',
        specifications: 'Grosime 0.5mm, acoperită Aluzinc',
        calculationMethod: `${area}m² × 1.3 (pantă)`,
        priority: 'high'
      });
    }

    // Șarpantă lemn
    const timberVolume = roofArea * 0.05; // m³
    materials.push({
      category: 'acoperis',
      name: 'Cherestea șarpantă',
      quantity: Math.ceil(timberVolume),
      unit: 'mc',
      specifications: 'Lemn răşinos, uscat, 50×150mm',
      calculationMethod: `${roofArea}m² × 0.05m³/m²`,
      priority: 'high'
    });

    // IZOLAȚII
    materials.push({
      category: 'izolatii',
      name: 'Polistiren expandat 10cm',
      quantity: Math.ceil(area * 1.5), // Pereți exteriori
      unit: 'mp',
      specifications: 'EPS 100, λ=0.036 W/mK',
      calculationMethod: `Aproximativ ${area * 1.5}m² pereți exteriori`,
      priority: 'high'
    });

    materials.push({
      category: 'izolatii',
      name: 'Vată minerală 15cm',
      quantity: Math.ceil(area), // Acoperiș
      unit: 'mp',
      specifications: 'Pentru mansardă/acoperiș, densitate 50kg/m³',
      calculationMethod: `Suprafață acoperiș ${area}m²`,
      priority: 'high'
    });

    // INSTALAȚII ELECTRICE
    const electricalLength = area * 3; // ~3m cablu/m²
    materials.push({
      category: 'instalatii_electrice',
      name: 'Cablu electric 3×2.5mm²',
      quantity: Math.ceil(electricalLength),
      unit: 'ml',
      specifications: 'Cablu MYYM pentru prize',
        calculationMethod: `${area}m² × 3m/m²`,
      priority: 'medium'
    });

    // INSTALAȚII SANITARE
    materials.push({
      category: 'instalatii_sanitare',
      name: 'Țeavă PPR Ø20mm',
      quantity: Math.ceil(area * 2),
      unit: 'ml',
      specifications: 'Pentru apă rece/caldă, sistem Aquasystem',
      calculationMethod: `${area}m² × 2m/m²`,
      priority: 'medium'
    });

    // FINISAJE
    materials.push({
      category: 'finisaje_interioare',
      name: 'Parchet laminat',
      quantity: Math.ceil(area * 0.7), // 70% din suprafață
      unit: 'mp',
      specifications: 'Clasa 32, 8mm grosime, culoare stejar',
      calculationMethod: `${area}m² × 0.7 (70% suprafață)`,
      priority: 'low'
    });

    materials.push({
      category: 'finisaje_interioare',
      name: 'Gresie și faianță',
      quantity: Math.ceil(area * 0.3), // 30% - băi, bucătărie
      unit: 'mp',
      specifications: 'Dimensiuni 30×60cm, calitate I',
      calculationMethod: `${area}m² × 0.3 (băi + bucătărie)`,
      priority: 'low'
    });

    // TÂMPLĂRIE
    const windowArea = area * 0.15; // ~15% suprafață ferestre
    materials.push({
      category: 'tamplarie',
      name: 'Ferestre PVC',
        quantity: Math.ceil(windowArea),
      unit: 'mp',
      specifications: 'Profil 5 camere, geam termopan',
      calculationMethod: `${area}m² × 0.15 (15% suprafață)`,
      priority: 'medium'
    });

    return materials;
  }

  /**
   * Merge AI-generated and standard materials lists
   */
  mergeMaterialsLists(aiMaterials, standardMaterials) {
    // Use AI materials as primary, supplement with standard where missing
    const merged = [...aiMaterials];
    
    standardMaterials.forEach(stdMat => {
      const exists = merged.find(m => 
        m.name === stdMat.name || 
        (m.category === stdMat.category && m.name.toLowerCase().includes(stdMat.name.toLowerCase().split(' ')[0]))
      );
      
      if (!exists) {
        merged.push(stdMat);
      }
    });

    return merged;
  }

  /**
   * Add pricing estimates from database/market data
   */
  async addPricingEstimates(materials) {
    // Price database (RON) - Romania 2025
    const priceDatabase = {
      'Beton C25/30': { pricePerUnit: 400, unit: 'mc' },
      'Fier beton': { pricePerUnit: 3500, unit: 'tone' },
      'Cărămidă': { pricePerUnit: 2.5, unit: 'buc' },
      'Ciment': { pricePerUnit: 40, unit: 'sac' },
      'BCA': { pricePerUnit: 6, unit: 'buc' },
      'Țiglă': { pricePerUnit: 45, unit: 'mp' },
      'Tablă': { pricePerUnit: 35, unit: 'mp' },
      'Cherestea': { pricePerUnit: 1200, unit: 'mc' },
      'Polistiren': { pricePerUnit: 25, unit: 'mp' },
      'Vată minerală': { pricePerUnit: 30, unit: 'mp' },
      'Cablu electric': { pricePerUnit: 8, unit: 'ml' },
      'Țeavă PPR': { pricePerUnit: 12, unit: 'ml' },
      'Parchet': { pricePerUnit: 80, unit: 'mp' },
      'Gresie': { pricePerUnit: 60, unit: 'mp' },
      'Ferestre PVC': { pricePerUnit: 500, unit: 'mp' }
    };

    return materials.map(material => {
      // Find price from database
      let pricePerUnit = 0;
      for (const [key, value] of Object.entries(priceDatabase)) {
        if (material.name.toLowerCase().includes(key.toLowerCase())) {
          pricePerUnit = value.pricePerUnit;
          break;
        }
      }

      const estimatedTotalPrice = pricePerUnit * material.quantity;

      return {
        ...material,
        estimatedPricePerUnit: pricePerUnit,
        estimatedTotalPrice,
        currency: 'RON',
        calculationSource: 'ai',
        status: 'not_ordered'
      };
    });
  }

  /**
   * Calculate materials summary
   */
  calculateSummary(materials) {
    const summary = {
      totalItems: materials.length,
      totalEstimatedCost: 0,
      currency: 'RON',
      categoryBreakdown: {}
    };

    materials.forEach(material => {
      summary.totalEstimatedCost += material.estimatedTotalPrice || 0;

      if (!summary.categoryBreakdown[material.category]) {
        summary.categoryBreakdown[material.category] = {
          category: material.category,
          itemCount: 0,
          estimatedCost: 0
        };
      }

      summary.categoryBreakdown[material.category].itemCount++;
      summary.categoryBreakdown[material.category].estimatedCost += material.estimatedTotalPrice || 0;
    });

    return summary;
  }

  /**
   * Optimize materials list for cost savings
   */
  async optimizeMaterialsList(materials) {
    // Suggest alternatives for expensive items
    const optimizations = [];

    for (const material of materials) {
      if (material.estimatedTotalPrice > 5000) {
        // Check for cheaper alternatives
        const alternatives = await this.findAlternatives(material);
        if (alternatives.length > 0) {
          optimizations.push({
            originalMaterial: material.name,
            alternatives,
            potentialSavings: alternatives[0].priceDifference
          });
        }
      }
    }

    return optimizations;
  }

  /**
   * Find alternative materials/suppliers
   */
  async findAlternatives(material) {
    // This would query database or external APIs
    // Placeholder implementation
    return [];
  }
}

module.exports = new MaterialsGenerationService();
