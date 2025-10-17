const puppeteer = require('puppeteer');
const { OpenAI } = require('openai');
const mongoose = require('mongoose');

class MaterialsScraperService {
    constructor() {
        this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        this.suppliers = {
            'dedeman': {
                baseUrl: 'https://www.dedeman.ro',
                selectors: {
                    prices: '.price-value',
                    availability: '.availability-status',
                    delivery: '.delivery-info',
                    specifications: '.product-specs'
                }
            },
            'hornbach': {
                baseUrl: 'https://www.hornbach.ro',
                selectors: {
                    prices: '.price',
                    availability: '.stock-info',
                    delivery: '.delivery-time',
                    specifications: '.specs-list'
                }
            }
        };
        this.browser = null;
    }

    async initialize() {
        this.browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
    }

    async scrapeSupplierPrices(supplier, materials) {
        try {
            if (!this.browser) await this.initialize();
            
            const page = await this.browser.newPage();
            await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
            
            // Load supplier configuration
            const supplierConfig = this.suppliers[supplier];
            if (!supplierConfig) {
                throw new Error(`Supplier ${supplier} not configured`);
            }

            // Set custom headers if required
            if (supplierConfig.headers) {
                await page.setExtraHTTPHeaders(supplierConfig.headers);
            }

            // Navigate and authenticate if needed
            await this.handleAuthentication(page, supplierConfig);

            // Scrape prices for each material
            const results = await Promise.all(
                materials.map(material => 
                    this.scrapeMaterialPrice(page, material, supplierConfig)
                )
            );

            await page.close();

            return {
                success: true,
                data: {
                    supplier,
                    timestamp: new Date(),
                    results: results.filter(r => r.success)
                }
            };
        } catch (error) {
            console.error(`Scraping Error for ${supplier}:`, error);
            return {
                success: false,
                error: error.message || 'Eroare la extragerea prețurilor'
            };
        }
    }

    async updateAllPrices() {
        try {
            // Get all active materials that need price updates
            const materials = await mongoose.model('ConstructionPrice')
                .find({
                    status: 'active',
                    lastUpdate: { 
                        $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) // Older than 24h
                    }
                })
                .select('name category specifications suppliers')
                .lean();

            // Group materials by supplier
            const supplierMaterials = this.groupMaterialsBySupplier(materials);

            // Scrape prices from each supplier
            const updates = await Promise.all(
                Object.entries(supplierMaterials).map(([supplier, materials]) =>
                    this.scrapeSupplierPrices(supplier, materials)
                )
            );

            // Process and save updates
            const processedUpdates = await this.processUpdates(updates);

            return {
                success: true,
                data: {
                    updates: processedUpdates,
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Price Update Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la actualizarea prețurilor'
            };
        }
    }

    async handleAuthentication(page, supplierConfig) {
        if (!supplierConfig.auth) return;

        await page.goto(supplierConfig.auth.url);

        if (supplierConfig.auth.type === 'form') {
            await page.type(supplierConfig.auth.selectors.username, supplierConfig.auth.credentials.username);
            await page.type(supplierConfig.auth.selectors.password, supplierConfig.auth.credentials.password);
            await page.click(supplierConfig.auth.selectors.submit);
            await page.waitForNavigation();
        } else if (supplierConfig.auth.type === 'token') {
            await page.evaluate((token) => {
                localStorage.setItem('authToken', token);
            }, supplierConfig.auth.token);
        }
    }

    async scrapeMaterialPrice(page, material, supplierConfig) {
        try {
            // Build search URL
            const searchUrl = this.buildSearchUrl(supplierConfig.baseUrl, material);
            await page.goto(searchUrl);

            // Wait for price elements
            await page.waitForSelector(supplierConfig.selectors.prices, { timeout: 5000 });

            // Extract prices and details
            const priceData = await page.evaluate((selectors) => {
                const prices = Array.from(document.querySelectorAll(selectors.prices))
                    .map(el => ({
                        price: parseFloat(el.textContent.replace(/[^0-9,.]/g, '').replace(',', '.')),
                        unit: el.getAttribute('data-unit') || 'buc'
                    }));

                const availability = document.querySelector(selectors.availability)?.textContent;
                const delivery = document.querySelector(selectors.delivery)?.textContent;
                const specifications = Array.from(document.querySelectorAll(selectors.specifications))
                    .map(el => ({
                        name: el.getAttribute('data-spec'),
                        value: el.textContent.trim()
                    }));

                return { prices, availability, delivery, specifications };
            }, supplierConfig.selectors);

            // Validate and clean data
            const validatedData = await this.validatePriceData(material, priceData);

            return {
                success: true,
                material: material.name,
                data: validatedData
            };
        } catch (error) {
            console.error(`Error scraping ${material.name}:`, error);
            return {
                success: false,
                material: material.name,
                error: error.message
            };
        }
    }

    buildSearchUrl(baseUrl, material) {
        const searchQuery = encodeURIComponent(
            `${material.name} ${material.specifications?.join(' ') || ''}`
        );
        return `${baseUrl}/search?q=${searchQuery}`;
    }

    async validatePriceData(material, priceData) {
        const prompt = `Validează datele extrase pentru materialul de construcții:

Material așteptat:
${JSON.stringify(material, null, 2)}

Date extrase:
${JSON.stringify(priceData, null, 2)}

Verifică și returnează un JSON cu:
1. Dacă prețul pare rezonabil
2. Dacă specificațiile corespund
3. Potențiale probleme sau discrepanțe
4. Sugestii de corecție dacă e cazul`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în validarea datelor pentru materiale de construcții." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        const validation = JSON.parse(response.choices[0].message.content);

        // Apply corrections if needed
        if (validation.needsCorrection) {
            priceData.prices = this.applyPriceCorrections(
                priceData.prices,
                validation.corrections
            );
        }

        return {
            ...priceData,
            validation
        };
    }

    applyPriceCorrections(prices, corrections) {
        return prices.map(price => {
            if (corrections.unitConversion) {
                price.price = price.price * corrections.unitConversion.factor;
                price.unit = corrections.unitConversion.targetUnit;
            }
            return price;
        });
    }

    groupMaterialsBySupplier(materials) {
        return materials.reduce((acc, material) => {
            material.suppliers.forEach(supplier => {
                if (!acc[supplier]) acc[supplier] = [];
                acc[supplier].push(material);
            });
            return acc;
        }, {});
    }

    async processUpdates(updates) {
        const processed = [];

        for (const update of updates) {
            if (!update.success) continue;

            const supplier = update.data.supplier;
            const results = update.data.results;

            for (const result of results) {
                if (!result.success) continue;

                try {
                    // Update price in database
                    await this.updateMaterialPrice(
                        result.material,
                        supplier,
                        result.data
                    );

                    processed.push({
                        material: result.material,
                        supplier,
                        status: 'updated',
                        timestamp: new Date()
                    });
                } catch (error) {
                    console.error(`Error processing update for ${result.material}:`, error);
                    processed.push({
                        material: result.material,
                        supplier,
                        status: 'failed',
                        error: error.message
                    });
                }
            }
        }

        return processed;
    }

    async updateMaterialPrice(materialName, supplier, priceData) {
        const update = {
            $set: {
                [`prices.${supplier}`]: {
                    value: priceData.prices[0].price,
                    unit: priceData.prices[0].unit,
                    availability: priceData.availability,
                    delivery: priceData.delivery,
                    specifications: priceData.specifications,
                    lastUpdate: new Date()
                }
            }
        };

        await mongoose.model('ConstructionPrice').updateOne(
            { name: materialName },
            update
        );
    }

    async findPricingDiscrepancies() {
        try {
            // Get all materials with multiple supplier prices
            const materials = await mongoose.model('ConstructionPrice')
                .find({
                    'prices.1': { $exists: true } // At least 2 supplier prices
                })
                .lean();

            const discrepancies = [];

            for (const material of materials) {
                const analysis = await this.analyzePriceDiscrepancies(material);
                if (analysis.hasDiscrepancies) {
                    discrepancies.push({
                        material: material.name,
                        analysis
                    });
                }
            }

            return {
                success: true,
                data: {
                    discrepancies,
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Discrepancy Analysis Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la analiza discrepanțelor'
            };
        }
    }

    async analyzePriceDiscrepancies(material) {
        const prices = Object.entries(material.prices).map(([supplier, data]) => ({
            supplier,
            price: data.value,
            unit: data.unit
        }));

        // Convert all prices to same unit if needed
        const normalizedPrices = await this.normalizePrices(prices);

        // Calculate statistics
        const stats = this.calculatePriceStatistics(normalizedPrices);

        // Identify outliers
        const outliers = normalizedPrices.filter(p =>
            Math.abs(p.price - stats.mean) > stats.standardDeviation * 2
        );

        // Generate analysis
        return {
            hasDiscrepancies: outliers.length > 0,
            statistics: stats,
            outliers,
            recommendations: await this.generatePriceRecommendations(
                material,
                normalizedPrices,
                outliers
            )
        };
    }

    async normalizePrices(prices) {
        // Group by unit
        const unitGroups = prices.reduce((acc, p) => {
            if (!acc[p.unit]) acc[p.unit] = [];
            acc[p.unit].push(p);
            return acc;
        }, {});

        // If all same unit, return as is
        if (Object.keys(unitGroups).length === 1) {
            return prices;
        }

        // Use AI to determine conversion factors
        const conversions = await this.getUnitConversions(
            Object.keys(unitGroups)
        );

        // Apply conversions
        return prices.map(p => ({
            ...p,
            price: p.price * (conversions[p.unit] || 1),
            originalUnit: p.unit,
            unit: conversions.targetUnit
        }));
    }

    async getUnitConversions(units) {
        const prompt = `Determină factorii de conversie pentru următoarele unități de măsură:

Unități: ${units.join(', ')}

Returnează un JSON cu:
1. Unitatea țintă recomandată
2. Factori de conversie pentru fiecare unitate`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în conversii de unități de măsură pentru materiale de construcții." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content);
    }

    calculatePriceStatistics(prices) {
        const values = prices.map(p => p.price);
        
        return {
            mean: values.reduce((a, b) => a + b, 0) / values.length,
            median: this.calculateMedian(values),
            standardDeviation: this.calculateStandardDeviation(values),
            min: Math.min(...values),
            max: Math.max(...values)
        };
    }

    calculateMedian(numbers) {
        const sorted = numbers.slice().sort((a, b) => a - b);
        const middle = Math.floor(sorted.length / 2);
        
        if (sorted.length % 2 === 0) {
            return (sorted[middle - 1] + sorted[middle]) / 2;
        }
        
        return sorted[middle];
    }

    calculateStandardDeviation(numbers) {
        const mean = numbers.reduce((a, b) => a + b, 0) / numbers.length;
        const squareDiffs = numbers.map(n => Math.pow(n - mean, 2));
        const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / squareDiffs.length;
        return Math.sqrt(avgSquareDiff);
    }

    async generatePriceRecommendations(material, prices, outliers) {
        const prompt = `Analizează prețurile și generează recomandări:

Material: ${JSON.stringify(material)}
Prețuri: ${JSON.stringify(prices)}
Outliers: ${JSON.stringify(outliers)}

Returnează un JSON cu:
1. Cauze posibile pentru discrepanțe
2. Acțiuni recomandate
3. Priorități de investigare`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în analiza prețurilor materialelor de construcții." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content);
    }

    async close() {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }
    }
}

module.exports = new MaterialsScraperService();
