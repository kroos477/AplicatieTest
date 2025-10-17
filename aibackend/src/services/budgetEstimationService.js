const axios = require('axios');
const config = require('../config/services.json');
const { OpenAI } = require('openai');

class BudgetEstimationService {
    constructor() {
        this.openai = new OpenAI({ apiKey: config.openai.apiKey });
        this.insBaseUrl = config.ins.baseUrl;
        this.insApiKey = config.ins.apiKey;
    }

    async estimateProjectBudget(projectData) {
        try {
            // 1. Get latest INS construction price data
            const insData = await this.getINSConstructionPrices();
            
            // 2. Calculate base cost using AI
            const baseEstimation = await this.calculateBaseCost(projectData, insData);
            
            // 3. Apply regional adjustments
            const regionalFactor = await this.getRegionalPriceFactor(projectData.location);
            
            // 4. Calculate detailed breakdown
            const breakdown = this.calculateCostBreakdown(baseEstimation, projectData);
            
            // 5. Add contingency
            const contingencyPercentage = this.calculateContingency(projectData);
            const contingencyAmount = baseEstimation.totalCost * (contingencyPercentage / 100);

            return {
                success: true,
                data: {
                    totalCost: baseEstimation.totalCost + contingencyAmount,
                    pricePerSqm: (baseEstimation.totalCost + contingencyAmount) / projectData.area,
                    breakdown: breakdown,
                    contingency: {
                        percentage: contingencyPercentage,
                        amount: contingencyAmount
                    },
                    regionalAdjustment: regionalFactor,
                    confidence: baseEstimation.confidence,
                    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
                }
            };
        } catch (error) {
            console.error('Budget Estimation Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la estimarea bugetului'
            };
        }
    }

    async generateMaterialsList(projectData) {
        try {
            // 1. Generate base materials list using AI
            const baseList = await this.generateBaseMaterialsList(projectData);
            
            // 2. Get current market prices
            const pricesData = await this.getMaterialsPrices(baseList.materials);
            
            // 3. Calculate quantities based on project specs
            const quantities = this.calculateMaterialQuantities(baseList.materials, projectData);
            
            // 4. Generate final list with prices and alternatives
            const finalList = this.generateFinalMaterialsList(quantities, pricesData);

            return {
                success: true,
                data: {
                    categories: finalList.categories,
                    totalEstimate: finalList.totalCost,
                    materials: finalList.materials,
                    alternatives: finalList.alternatives,
                    suppliers: finalList.suppliers,
                    validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
                }
            };
        } catch (error) {
            console.error('Materials List Generation Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la generarea listei de materiale'
            };
        }
    }

    async getINSConstructionPrices() {
        try {
            const response = await axios.get(`${this.insBaseUrl}/construction-prices`, {
                headers: { 'Authorization': `Bearer ${this.insApiKey}` }
            });
            return response.data;
        } catch (error) {
            throw new Error('Nu s-au putut obține prețurile INS');
        }
    }

    async calculateBaseCost(projectData, insData) {
        const prompt = `Calculează costul de bază pentru un proiect de construcție cu următoarele specificații:
        - Tip: ${projectData.type}
        - Suprafață: ${projectData.area} m²
        - Materiale principale: ${projectData.mainMaterials.join(', ')}
        - Specificații: ${projectData.specifications}
        
        Prețuri de referință INS:
        ${JSON.stringify(insData, null, 2)}
        
        Returnează un JSON cu:
        - costul total estimat
        - nivel de încredere (high/medium/low)
        - detaliere costuri pe categorii`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în estimarea costurilor pentru proiecte de construcții în România." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content);
    }

    async getRegionalPriceFactor(location) {
        try {
            const response = await axios.get(`${this.insBaseUrl}/regional-factors`, {
                headers: { 'Authorization': `Bearer ${this.insApiKey}` },
                params: { location }
            });
            return response.data.factor;
        } catch (error) {
            return 1.0; // Default factor if service unavailable
        }
    }

    calculateCostBreakdown(baseEstimation, projectData) {
        return {
            structure: {
                percentage: 40,
                cost: baseEstimation.totalCost * 0.4,
                details: {
                    foundation: { percentage: 15, cost: baseEstimation.totalCost * 0.15 },
                    walls: { percentage: 15, cost: baseEstimation.totalCost * 0.15 },
                    roof: { percentage: 10, cost: baseEstimation.totalCost * 0.10 }
                }
            },
            installations: {
                percentage: 25,
                cost: baseEstimation.totalCost * 0.25,
                details: {
                    electrical: { percentage: 8, cost: baseEstimation.totalCost * 0.08 },
                    plumbing: { percentage: 8, cost: baseEstimation.totalCost * 0.08 },
                    hvac: { percentage: 9, cost: baseEstimation.totalCost * 0.09 }
                }
            },
            finishes: {
                percentage: 20,
                cost: baseEstimation.totalCost * 0.20,
                details: {
                    interior: { percentage: 12, cost: baseEstimation.totalCost * 0.12 },
                    exterior: { percentage: 8, cost: baseEstimation.totalCost * 0.08 }
                }
            },
            other: {
                percentage: 15,
                cost: baseEstimation.totalCost * 0.15,
                details: {
                    design: { percentage: 5, cost: baseEstimation.totalCost * 0.05 },
                    permits: { percentage: 5, cost: baseEstimation.totalCost * 0.05 },
                    management: { percentage: 5, cost: baseEstimation.totalCost * 0.05 }
                }
            }
        };
    }

    calculateContingency(projectData) {
        // Base contingency
        let contingency = 10;

        // Add complexity factors
        if (projectData.type === 'renovation') contingency += 5;
        if (projectData.area > 200) contingency += 2;
        if (projectData.specifications.includes('eco')) contingency += 3;

        // Cap at 15%
        return Math.min(contingency, 15);
    }

    async generateBaseMaterialsList(projectData) {
        const prompt = `Generează o listă detaliată de materiale pentru un proiect de construcție cu următoarele specificații:
        - Tip: ${projectData.type}
        - Suprafață: ${projectData.area} m²
        - Materiale principale: ${projectData.mainMaterials.join(', ')}
        - Specificații: ${projectData.specifications}
        
        Returnează un JSON cu materiale grupate pe categorii, incluzând:
        - cantități estimate
        - specificații tehnice
        - alternative posibile
        - furnizori recomandați`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în materiale de construcții și specificații tehnice." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content);
    }

    async getMaterialsPrices(materials) {
        // Group materials by supplier for efficient querying
        const supplierMaterials = materials.reduce((acc, material) => {
            material.suppliers.forEach(supplier => {
                if (!acc[supplier.id]) acc[supplier.id] = [];
                acc[supplier.id].push(material.id);
            });
            return acc;
        }, {});

        // Query each supplier's API in parallel
        const pricesPromises = Object.entries(supplierMaterials).map(async ([supplierId, materialIds]) => {
            try {
                const response = await axios.get(`${config.suppliers[supplierId].baseUrl}/prices`, {
                    headers: { 'Authorization': `Bearer ${config.suppliers[supplierId].apiKey}` },
                    params: { materials: materialIds.join(',') }
                });
                return response.data;
            } catch (error) {
                console.error(`Error getting prices from supplier ${supplierId}:`, error);
                return null;
            }
        });

        const pricesResults = await Promise.all(pricesPromises);
        
        // Combine and normalize prices data
        return pricesResults.reduce((acc, result) => {
            if (result && result.prices) {
                Object.assign(acc, result.prices);
            }
            return acc;
        }, {});
    }

    calculateMaterialQuantities(materials, projectData) {
        return materials.map(material => {
            const quantity = this.calculateQuantity(material, projectData);
            const buffer = this.calculateBuffer(material, quantity);
            
            return {
                ...material,
                quantity,
                buffer,
                totalQuantity: quantity + buffer
            };
        });
    }

    calculateQuantity(material, projectData) {
        // Implement quantity calculation logic based on material type and project specs
        const area = projectData.area;
        
        switch (material.type) {
            case 'concrete':
                return area * 0.15; // 15cm thickness average
            case 'bricks':
                return area * 40; // 40 bricks per m²
            case 'tiles':
                return area * 1.1; // 10% extra for cuts
            default:
                return material.defaultQuantity || 0;
        }
    }

    calculateBuffer(material, quantity) {
        // Add safety buffer based on material type
        const bufferFactors = {
            concrete: 0.1, // 10% extra
            bricks: 0.05, // 5% extra
            tiles: 0.1, // 10% extra
            default: 0.07 // 7% extra
        };

        const factor = bufferFactors[material.type] || bufferFactors.default;
        return quantity * factor;
    }

    generateFinalMaterialsList(quantities, pricesData) {
        // Group materials by category
        const categories = quantities.reduce((acc, material) => {
            const category = material.category || 'other';
            if (!acc[category]) {
                acc[category] = {
                    materials: [],
                    totalCost: 0
                };
            }
            
            // Add price information
            const materialWithPrice = {
                ...material,
                price: pricesData[material.id] || null,
                totalCost: (pricesData[material.id]?.price || 0) * material.totalQuantity
            };
            
            acc[category].materials.push(materialWithPrice);
            acc[category].totalCost += materialWithPrice.totalCost;
            
            return acc;
        }, {});

        // Calculate totals and prepare final response
        const totalCost = Object.values(categories).reduce((sum, cat) => sum + cat.totalCost, 0);

        return {
            categories,
            totalCost,
            materials: quantities,
            alternatives: this.generateAlternatives(quantities, pricesData),
            suppliers: this.getTopSuppliers(quantities, pricesData)
        };
    }

    generateAlternatives(quantities, pricesData) {
        return quantities
            .filter(material => material.price > 100) // Only for expensive materials
            .map(material => {
                // Find alternative materials with similar specifications but lower price
                const alternatives = Object.entries(pricesData)
                    .filter(([id, price]) => {
                        const isSameCategory = price.category === material.category;
                        const isLowerPrice = price.price < material.price;
                        const meetSpecs = this.checkSpecifications(material, price);
                        return isSameCategory && isLowerPrice && meetSpecs;
                    })
                    .map(([id, price]) => ({
                        id,
                        name: price.name,
                        price: price.price,
                        savings: (material.price - price.price) * material.totalQuantity,
                        supplier: price.supplier
                    }))
                    .sort((a, b) => b.savings - a.savings)
                    .slice(0, 3); // Top 3 alternatives

                return {
                    original: material,
                    alternatives
                };
            })
            .filter(item => item.alternatives.length > 0);
    }

    checkSpecifications(original, alternative) {
        // Implement logic to check if alternative meets minimum specifications
        return true; // Placeholder
    }

    getTopSuppliers(quantities, pricesData) {
        const supplierScores = {};

        // Score suppliers based on price competitiveness and availability
        quantities.forEach(material => {
            const materialPrices = Object.values(pricesData)
                .filter(p => p.materialId === material.id);

            materialPrices.forEach(price => {
                if (!supplierScores[price.supplierId]) {
                    supplierScores[price.supplierId] = {
                        score: 0,
                        materialCount: 0,
                        totalValue: 0
                    };
                }

                // Score based on price competitiveness
                const avgPrice = materialPrices.reduce((sum, p) => sum + p.price, 0) / materialPrices.length;
                const priceScore = avgPrice / price.price; // Higher if price is lower than average

                supplierScores[price.supplierId].score += priceScore;
                supplierScores[price.supplierId].materialCount += 1;
                supplierScores[price.supplierId].totalValue += price.price * material.totalQuantity;
            });
        });

        // Calculate final scores and sort suppliers
        return Object.entries(supplierScores)
            .map(([supplierId, data]) => ({
                supplierId,
                score: data.score / data.materialCount, // Normalize score
                coverage: data.materialCount / quantities.length, // % of materials available
                totalValue: data.totalValue
            }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 5); // Top 5 suppliers
    }
}

module.exports = new BudgetEstimationService();
