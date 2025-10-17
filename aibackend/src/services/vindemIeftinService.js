const axios = require('axios');
const config = require('../config/services.json');

class VindemIeftinService {
    constructor() {
        this.baseUrl = config.vindemIeftin.baseUrl;
        this.apiKey = config.vindemIeftin.apiKey;
        this.partnerId = config.vindemIeftin.partnerId;
    }

    async sendQuoteRequest(materialsList, projectData) {
        try {
            const formattedRequest = this.formatQuoteRequest(materialsList, projectData);
            
            const response = await axios.post(
                `${this.baseUrl}/quote-requests`,
                formattedRequest,
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Partner-ID': this.partnerId,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return {
                success: true,
                data: {
                    quoteId: response.data.quoteId,
                    estimatedResponse: response.data.estimatedResponse,
                    assignedConsultant: response.data.consultant,
                    status: 'pending',
                    timestamp: new Date()
                }
            };
        } catch (error) {
            console.error('Vindem-Ieftin Quote Request Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la trimiterea cererii de ofertă'
            };
        }
    }

    async trackQuoteStatus(quoteId) {
        try {
            const response = await axios.get(
                `${this.baseUrl}/quote-requests/${quoteId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Partner-ID': this.partnerId
                    }
                }
            );

            return {
                success: true,
                data: {
                    status: response.data.status,
                    consultant: response.data.consultant,
                    lastUpdate: response.data.lastUpdate,
                    expectedResponse: response.data.expectedResponse,
                    messages: response.data.messages || []
                }
            };
        } catch (error) {
            console.error('Vindem-Ieftin Status Check Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la verificarea statusului'
            };
        }
    }

    async getQuoteResponse(quoteId) {
        try {
            const response = await axios.get(
                `${this.baseUrl}/quotes/${quoteId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Partner-ID': this.partnerId
                    }
                }
            );

            return {
                success: true,
                data: {
                    quote: {
                        id: response.data.id,
                        totalValue: response.data.totalValue,
                        validUntil: response.data.validUntil,
                        deliveryEstimate: response.data.deliveryEstimate,
                        items: response.data.items,
                        alternatives: response.data.alternatives || [],
                        savings: response.data.savings || {},
                        termsAndConditions: response.data.termsAndConditions
                    },
                    logistics: {
                        delivery: response.data.delivery,
                        shipping: response.data.shipping,
                        loadingOptions: response.data.loadingOptions
                    },
                    payment: {
                        methods: response.data.paymentMethods,
                        installments: response.data.installmentOptions || []
                    }
                }
            };
        } catch (error) {
            console.error('Vindem-Ieftin Quote Response Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la obținerea ofertei'
            };
        }
    }

    async placeOrder(quoteId, orderData) {
        try {
            const response = await axios.post(
                `${this.baseUrl}/orders`,
                {
                    quoteId,
                    ...orderData
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Partner-ID': this.partnerId,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return {
                success: true,
                data: {
                    orderId: response.data.orderId,
                    status: response.data.status,
                    estimatedDelivery: response.data.estimatedDelivery,
                    payment: response.data.payment,
                    documents: response.data.documents || [],
                    nextSteps: response.data.nextSteps || []
                }
            };
        } catch (error) {
            console.error('Vindem-Ieftin Order Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la plasarea comenzii'
            };
        }
    }

    async trackDelivery(orderId) {
        try {
            const response = await axios.get(
                `${this.baseUrl}/orders/${orderId}/tracking`,
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Partner-ID': this.partnerId
                    }
                }
            );

            return {
                success: true,
                data: {
                    status: response.data.status,
                    currentLocation: response.data.currentLocation,
                    estimatedArrival: response.data.estimatedArrival,
                    deliverySteps: response.data.deliverySteps || [],
                    contactPerson: response.data.contactPerson,
                    trackingUrl: response.data.trackingUrl
                }
            };
        } catch (error) {
            console.error('Vindem-Ieftin Tracking Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la urmărirea comenzii'
            };
        }
    }

    formatQuoteRequest(materialsList, projectData) {
        // Group materials by category for better processing by Vindem-Ieftin consultants
        const groupedMaterials = materialsList.reduce((acc, material) => {
            const category = material.category || 'other';
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push({
                name: material.name,
                quantity: material.quantity,
                unit: material.unit,
                specifications: material.specifications,
                preferredBrands: material.preferredBrands || [],
                alternatives: material.acceptAlternatives || false
            });
            return acc;
        }, {});

        return {
            projectDetails: {
                type: projectData.type,
                area: projectData.area,
                location: projectData.location,
                timeline: projectData.timeline
            },
            materials: groupedMaterials,
            delivery: {
                address: projectData.deliveryAddress,
                preferences: projectData.deliveryPreferences || {},
                schedule: projectData.deliverySchedule
            },
            preferences: {
                brands: projectData.preferredBrands || [],
                qualityLevel: projectData.qualityLevel || 'standard',
                priceRange: projectData.budgetConstraints,
                acceptAlternatives: projectData.acceptAlternatives || true
            },
            urgency: projectData.urgency || 'normal',
            comments: projectData.additionalComments
        };
    }

    async checkStock(materials) {
        try {
            const response = await axios.post(
                `${this.baseUrl}/stock-check`,
                { materials },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Partner-ID': this.partnerId
                    }
                }
            );

            return {
                success: true,
                data: response.data.items.map(item => ({
                    id: item.id,
                    name: item.name,
                    inStock: item.inStock,
                    availableQuantity: item.availableQuantity,
                    restockDate: item.restockDate,
                    alternatives: item.alternatives || []
                }))
            };
        } catch (error) {
            console.error('Vindem-Ieftin Stock Check Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la verificarea stocului'
            };
        }
    }

    async getBulkPricing(materials, quantity) {
        try {
            const response = await axios.post(
                `${this.baseUrl}/bulk-pricing`,
                { materials, quantity },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Partner-ID': this.partnerId
                    }
                }
            );

            return {
                success: true,
                data: {
                    pricing: response.data.pricing,
                    discounts: response.data.discounts,
                    bulkOptions: response.data.bulkOptions,
                    savings: response.data.savings
                }
            };
        } catch (error) {
            console.error('Vindem-Ieftin Bulk Pricing Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la obținerea prețurilor bulk'
            };
        }
    }

    async getRecommendedAlternatives(materials) {
        try {
            const response = await axios.post(
                `${this.baseUrl}/alternatives`,
                { materials },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Partner-ID': this.partnerId
                    }
                }
            );

            return {
                success: true,
                data: response.data.alternatives.map(alt => ({
                    original: alt.originalProduct,
                    alternatives: alt.recommendations.map(rec => ({
                        id: rec.id,
                        name: rec.name,
                        priceDifference: rec.priceDifference,
                        specifications: rec.specifications,
                        advantages: rec.advantages,
                        disadvantages: rec.disadvantages,
                        savings: rec.potentialSavings
                    }))
                }))
            };
        } catch (error) {
            console.error('Vindem-Ieftin Alternatives Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la obținerea alternativelor'
            };
        }
    }
}

module.exports = new VindemIeftinService();
