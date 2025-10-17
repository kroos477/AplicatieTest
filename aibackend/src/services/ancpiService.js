const axios = require('axios');
const config = require('../config/services.json');

class ANCPIService {
    constructor() {
        this.baseUrl = config.ancpi.baseUrl;
        this.apiKey = config.ancpi.apiKey;
    }

    async checkCadastru(parcelId) {
        try {
            const response = await axios.get(`${this.baseUrl}/parcels/${parcelId}`, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`
                }
            });
            
            return {
                success: true,
                data: {
                    parcelDetails: response.data,
                    restrictions: response.data.restrictions || [],
                    owners: response.data.owners || [],
                    area: response.data.area,
                    category: response.data.category
                }
            };
        } catch (error) {
            console.error('ANCPI Cadastru Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la verificarea cadastrală'
            };
        }
    }

    async getPUZ(city, zone) {
        try {
            const response = await axios.get(`${this.baseUrl}/puz`, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`
                },
                params: {
                    city,
                    zone
                }
            });

            return {
                success: true,
                data: {
                    zoneType: response.data.zoneType,
                    maxHeight: response.data.maxHeight,
                    pot: response.data.pot, // Procent Ocupare Teren
                    cut: response.data.cut, // Coeficient Utilizare Teren
                    restrictions: response.data.restrictions || [],
                    allowedUsage: response.data.allowedUsage || []
                }
            };
        } catch (error) {
            console.error('ANCPI PUZ Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la obținerea PUZ'
            };
        }
    }

    async checkServitudes(coordinates) {
        try {
            const response = await axios.post(`${this.baseUrl}/servitudes/check`, {
                coordinates
            }, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`
                }
            });

            return {
                success: true,
                data: {
                    hasServitudes: response.data.hasServitudes,
                    servitudesList: response.data.servitudes || [],
                    affectedArea: response.data.affectedArea,
                    restrictions: response.data.restrictions || []
                }
            };
        } catch (error) {
            console.error('ANCPI Servitudes Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la verificarea servituților'
            };
        }
    }

    async getUrbanismCertificate(address) {
        try {
            const response = await axios.post(`${this.baseUrl}/urbanismcertificate/request`, {
                address
            }, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`
                }
            });

            return {
                success: true,
                data: {
                    certificateId: response.data.certificateId,
                    status: response.data.status,
                    estimatedTime: response.data.estimatedTime,
                    requirements: response.data.requirements || [],
                    documents: response.data.requiredDocuments || []
                }
            };
        } catch (error) {
            console.error('ANCPI Urbanism Certificate Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la solicitarea certificatului de urbanism'
            };
        }
    }

    // Helper method pentru validarea coordonatelor GPS
    validateCoordinates(coordinates) {
        return coordinates.every(coord => 
            typeof coord.lat === 'number' && 
            typeof coord.lng === 'number' &&
            coord.lat >= -90 && coord.lat <= 90 &&
            coord.lng >= -180 && coord.lng <= 180
        );
    }
}

module.exports = new ANCPIService();