const axios = require('axios');
const cheerio = require('cheerio');
const { OpenAI } = require('openai');
const config = require('../config/services.json');

class MaterialScrapingService {
    constructor() {
        this.openai = new OpenAI({ apiKey: config.openai.apiKey });
        this.suppliers = {
            'dedeman': {
                baseUrl: 'https://www.dedeman.ro',
                searchPath: '/materiale-constructii'
            },
            'hornbach': {
                baseUrl: 'https://www.hornbach.ro',
                searchPath: '/materiale-constructii'
            },
            'leroy-merlin': {
                baseUrl: 'https://www.leroymerlin.ro',
                searchPath: '/materiale-de-constructii'
            }
        };
    }

    async scrapeAllSuppliers(materialQuery) {
        try {
            const results = await Promise.all(
                Object.keys(this.suppliers).map(supplier =>
                    this.scrapeSingleSupplier(supplier, materialQuery)
                )
            );

            return {
                success: true,
                data: this.consolidateResults(results),
                timestamp: new Date()
            };
        } catch (error) {
            console.error('Material Scraping Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la extragerea datelor despre materiale'
            };
        }
    }

    async scrapeSingleSupplier(supplierName, materialQuery) {
        const supplier = this.suppliers[supplierName];
        if (!supplier) {
            throw new Error(`Supplier ${supplierName} not configured`);
        }

        try {
            // 1. Get search results
            const searchUrl = this.buildSearchUrl(supplier, materialQuery);
            const searchResults = await this.fetchAndParse(searchUrl);

            // 2. Extract product links
            const productLinks = await this.extractProductLinks(
                searchResults,
                supplier
            );

            // 3. Scrape individual products
            const products = await Promise.all(
                productLinks.slice(0, 5).map(link =>
                    this.scrapeProduct(link, supplier)
                )
            );

            // 4. Process results
            return {
                supplier: supplierName,
                products: products.filter(p => p !== null),
                timestamp: new Date()
            };
        } catch (error) {
            console.error(`Error scraping ${supplierName}:`, error);
            return {
                supplier: supplierName,
                error: error.message,
                products: []
            };
        }
    }

    buildSearchUrl(supplier, query) {
        const encodedQuery = encodeURIComponent(query);
        return `${supplier.baseUrl}${supplier.searchPath}?q=${encodedQuery}`;
    }

    async fetchAndParse(url) {
        try {
            const response = await axios.get(url, {
                headers: {
                    'User-Agent': 'BuildSmart/1.0 MaterialPriceBot',
                    'Accept': 'text/html,application/xhtml+xml,application/xml',
                    'Accept-Language': 'ro-RO,ro;q=0.9,en-US;q=0.8,en;q=0.7'
                }
            });
            return cheerio.load(response.data);
        } catch (error) {
            throw new Error(`Failed to fetch ${url}: ${error.message}`);
        }
    }

    async extractProductLinks($, supplier) {
        // Define selector patterns for each supplier
        const selectors = {
            'dedeman': '.product-box .product-title a',
            'hornbach': '.product-list-item .product-link',
            'leroy-merlin': '.product-card .product-title a'
        };

        const selector = selectors[supplier.name];
        if (!selector) {
            throw new Error(`Selectors not configured for ${supplier.name}`);
        }

        const links = [];
        $(selector).each((i, el) => {
            const href = $(el).attr('href');
            if (href) {
                links.push(
                    href.startsWith('http') ? href : `${supplier.baseUrl}${href}`
                );
            }
        });

        return links;
    }

    async scrapeProduct(url, supplier) {
        try {
            const $ = await this.fetchAndParse(url);
            
            // Extract basic product data
            const basicData = this.extractBasicProductData($, supplier);
            
            // Extract specifications
            const specifications = this.extractSpecifications($, supplier);
            
            // Extract availability
            const availability = this.extractAvailability($, supplier);
            
            // Extract price history if available
            const priceHistory = await this.extractPriceHistory(url, supplier);

            return {
                ...basicData,
                specifications,
                availability,
                priceHistory,
                url,
                lastUpdated: new Date()
            };
        } catch (error) {
            console.error(`Error scraping product ${url}:`, error);
            return null;
        }
    }

    extractBasicProductData($, supplier) {
        const selectors = {
            'dedeman': {
                title: '.product-title',
                price: '.product-price .price',
                brand: '.product-brand',
                code: '.product-code'
            },
            'hornbach': {
                title: '.product-name',
                price: '.product-price',
                brand: '.product-brand',
                code: '.product-number'
            },
            'leroy-merlin': {
                title: '.product-title',
                price: '.price-wrapper .price',
                brand: '.product-brand',
                code: '.product-reference'
            }
        };

        const s = selectors[supplier.name];
        return {
            title: $(s.title).text().trim(),
            currentPrice: this.extractPrice($(s.price).text()),
            brand: $(s.brand).text().trim(),
            code: $(s.code).text().trim()
        };
    }

    extractPrice(priceText) {
        // Remove currency symbol and non-numeric characters
        const numericPrice = priceText.replace(/[^0-9,\.]/g, '')
            .replace(',', '.');
        return parseFloat(numericPrice);
    }

    extractSpecifications($, supplier) {
        const specs = {};
        
        // Define specification selectors for each supplier
        const selectors = {
            'dedeman': '.specifications-table tr',
            'hornbach': '.product-specifications tr',
            'leroy-merlin': '.product-features tr'
        };

        const selector = selectors[supplier.name];
        $(selector).each((i, row) => {
            const key = $(row).find('th').text().trim();
            const value = $(row).find('td').text().trim();
            if (key && value) {
                specs[this.normalizeSpecKey(key)] = value;
            }
        });

        return specs;
    }

    normalizeSpecKey(key) {
        return key.toLowerCase()
            .replace(/[^a-z0-9]/g, '_')
            .replace(/_+/g, '_')
            .replace(/^_|_$/g, '');
    }

    extractAvailability($, supplier) {
        const selectors = {
            'dedeman': '.stock-info',
            'hornbach': '.availability-info',
            'leroy-merlin': '.stock-status'
        };

        const selector = selectors[supplier.name];
        const availText = $(selector).text().trim();

        return {
            status: this.parseAvailabilityStatus(availText),
            originalText: availText,
            locations: this.extractAvailableLocations($, supplier)
        };
    }

    parseAvailabilityStatus(text) {
        const inStockPatterns = [
            /in stoc/i,
            /disponibil/i,
            /livrare imediata/i
        ];

        const limitedStockPatterns = [
            /stoc limitat/i,
            /ultimele bucati/i
        ];

        const outOfStockPatterns = [
            /indisponibil/i,
            /stoc epuizat/i,
            /la comanda/i
        ];

        if (inStockPatterns.some(pattern => pattern.test(text))) {
            return 'in_stock';
        }
        if (limitedStockPatterns.some(pattern => pattern.test(text))) {
            return 'limited_stock';
        }
        if (outOfStockPatterns.some(pattern => pattern.test(text))) {
            return 'out_of_stock';
        }
        return 'unknown';
    }

    extractAvailableLocations($, supplier) {
        const locations = [];
        
        // Define location selectors for each supplier
        const selectors = {
            'dedeman': '.store-availability .store',
            'hornbach': '.store-stock .store',
            'leroy-merlin': '.store-list .store'
        };

        const selector = selectors[supplier.name];
        $(selector).each((i, store) => {
            locations.push({
                name: $(store).find('.store-name').text().trim(),
                stock: this.parseStockLevel(
                    $(store).find('.stock-level').text().trim()
                )
            });
        });

        return locations;
    }

    parseStockLevel(text) {
        // Convert text stock levels to numeric values
        const stockMap = {
            'peste 10 bucăți': 10,
            '5-10 bucăți': 7,
            '2-5 bucăți': 3,
            'ultima bucată': 1,
            'indisponibil': 0
        };

        return stockMap[text.toLowerCase()] || 0;
    }

    async extractPriceHistory(url, supplier) {
        // This would typically require a database to store historical prices
        // For now, we'll return a simulated history
        return [
            {
                date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                price: 0
            },
            {
                date: new Date(),
                price: 0
            }
        ];
    }

    consolidateResults(results) {
        // Group products by similarity
        const groupedProducts = this.groupSimilarProducts(results);
        
        // Calculate statistics for each group
        return groupedProducts.map(group => ({
            title: this.findMostCommonTitle(group),
            prices: this.calculatePriceStatistics(group),
            specifications: this.consolidateSpecifications(group),
            availability: this.consolidateAvailability(group),
            suppliers: this.extractSupplierInfo(group)
        }));
    }

    async groupSimilarProducts(results) {
        const allProducts = results.flatMap(r => 
            r.products.map(p => ({ ...p, supplier: r.supplier }))
        );

        // Use GPT to group similar products
        const groups = [];
        const unprocessed = [...allProducts];

        while (unprocessed.length > 0) {
            const current = unprocessed.shift();
            const group = [current];

            for (let i = unprocessed.length - 1; i >= 0; i--) {
                const similar = await this.checkProductSimilarity(
                    current,
                    unprocessed[i]
                );
                if (similar) {
                    group.push(unprocessed.splice(i, 1)[0]);
                }
            }

            groups.push(group);
        }

        return groups;
    }

    async checkProductSimilarity(product1, product2) {
        const prompt = `Compară aceste două produse și determină dacă sunt același produs:

Produs 1:
${JSON.stringify(product1, null, 2)}

Produs 2:
${JSON.stringify(product2, null, 2)}

Returnează true sau false.`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în materiale de construcții." },
                { role: "user", content: prompt }
            ]
        });

        return response.choices[0].message.content.toLowerCase().includes('true');
    }

    findMostCommonTitle(group) {
        const titles = group.map(p => p.title);
        return this.findMostCommon(titles);
    }

    findMostCommon(items) {
        const counts = items.reduce((acc, item) => {
            acc[item] = (acc[item] || 0) + 1;
            return acc;
        }, {});

        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])[0][0];
    }

    calculatePriceStatistics(group) {
        const prices = group.map(p => p.currentPrice).filter(p => p > 0);
        
        return {
            min: Math.min(...prices),
            max: Math.max(...prices),
            average: prices.reduce((a, b) => a + b, 0) / prices.length,
            median: this.calculateMedian(prices)
        };
    }

    calculateMedian(numbers) {
        const sorted = numbers.sort((a, b) => a - b);
        const middle = Math.floor(sorted.length / 2);

        if (sorted.length % 2 === 0) {
            return (sorted[middle - 1] + sorted[middle]) / 2;
        }
        return sorted[middle];
    }

    consolidateSpecifications(group) {
        const allSpecs = {};
        
        // Combine all specifications
        group.forEach(product => {
            Object.entries(product.specifications).forEach(([key, value]) => {
                if (!allSpecs[key]) {
                    allSpecs[key] = new Set();
                }
                allSpecs[key].add(value);
            });
        });

        // Convert sets to arrays or single values
        return Object.entries(allSpecs).reduce((acc, [key, values]) => {
            acc[key] = values.size === 1 ?
                Array.from(values)[0] :
                Array.from(values);
            return acc;
        }, {});
    }

    consolidateAvailability(group) {
        const totalLocations = group.reduce((acc, p) =>
            acc + (p.availability.locations?.length || 0), 0
        );

        const inStockCount = group.filter(p =>
            p.availability.status === 'in_stock'
        ).length;

        return {
            overallStatus: this.calculateOverallAvailability(group),
            availableSuppliers: inStockCount,
            totalLocations,
            bestAvailability: this.findBestAvailability(group)
        };
    }

    calculateOverallAvailability(group) {
        const statuses = group.map(p => p.availability.status);
        
        if (statuses.every(s => s === 'in_stock')) {
            return 'widely_available';
        }
        if (statuses.some(s => s === 'in_stock')) {
            return 'partially_available';
        }
        if (statuses.some(s => s === 'limited_stock')) {
            return 'limited_availability';
        }
        return 'unavailable';
    }

    findBestAvailability(group) {
        return group.reduce((best, current) => {
            if (!best || this.compareAvailability(current, best) > 0) {
                return current;
            }
            return best;
        }, null);
    }

    compareAvailability(a, b) {
        const statusScore = {
            'in_stock': 3,
            'limited_stock': 2,
            'out_of_stock': 1,
            'unknown': 0
        };

        return statusScore[a.availability.status] -
               statusScore[b.availability.status];
    }

    extractSupplierInfo(group) {
        return group.map(product => ({
            name: product.supplier,
            price: product.currentPrice,
            availability: product.availability.status,
            url: product.url
        }));
    }
}

module.exports = new MaterialScrapingService();
