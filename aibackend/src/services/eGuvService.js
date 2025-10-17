const axios = require('axios');
const config = require('../config/services.json');
const FormData = require('form-data');

class EGuvService {
    constructor() {
        this.baseUrl = config.eguv.baseUrl;
        this.apiKey = config.eguv.apiKey;
        this.institutionId = config.eguv.institutionId;
    }

    async submitPermitApplication(formData, documents) {
        try {
            const form = new FormData();
            
            // Adăugare date formular
            Object.keys(formData).forEach(key => {
                form.append(key, formData[key]);
            });

            // Adăugare documente
            documents.forEach((doc, index) => {
                form.append(`document_${index}`, doc.buffer, {
                    filename: doc.originalname,
                    contentType: doc.mimetype
                });
            });

            const response = await axios.post(`${this.baseUrl}/permits/submit`, form, {
                headers: {
                    ...form.getHeaders(),
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Institution-ID': this.institutionId
                }
            });

            return {
                success: true,
                data: {
                    applicationId: response.data.applicationId,
                    registrationNumber: response.data.registrationNumber,
                    estimatedResponseTime: response.data.estimatedResponseTime,
                    status: response.data.status
                }
            };
        } catch (error) {
            console.error('eGuv Submit Application Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la trimiterea cererii'
            };
        }
    }

    async checkApplicationStatus(applicationId) {
        try {
            const response = await axios.get(`${this.baseUrl}/permits/${applicationId}/status`, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Institution-ID': this.institutionId
                }
            });

            return {
                success: true,
                data: {
                    status: response.data.status,
                    lastUpdate: response.data.lastUpdate,
                    currentStep: response.data.currentStep,
                    assignedTo: response.data.assignedTo,
                    estimatedCompletion: response.data.estimatedCompletion,
                    comments: response.data.comments || [],
                    requiredActions: response.data.requiredActions || []
                }
            };
        } catch (error) {
            console.error('eGuv Status Check Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la verificarea statusului'
            };
        }
    }

    async downloadApprovedPermit(applicationId) {
        try {
            const response = await axios.get(`${this.baseUrl}/permits/${applicationId}/download`, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Institution-ID': this.institutionId
                },
                responseType: 'arraybuffer'
            });

            return {
                success: true,
                data: {
                    content: response.data,
                    filename: response.headers['content-disposition']?.split('filename=')[1] || `permit_${applicationId}.pdf`,
                    contentType: response.headers['content-type']
                }
            };
        } catch (error) {
            console.error('eGuv Download Permit Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la descărcarea documentului'
            };
        }
    }

    async checkAutomaticApproval(applicationId) {
        try {
            const response = await axios.get(`${this.baseUrl}/permits/${applicationId}/automatic-approval`, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Institution-ID': this.institutionId
                }
            });

            return {
                success: true,
                data: {
                    isEligible: response.data.isEligible,
                    daysRemaining: response.data.daysRemaining,
                    automaticApprovalDate: response.data.automaticApprovalDate,
                    status: response.data.status
                }
            };
        } catch (error) {
            console.error('eGuv Automatic Approval Check Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la verificarea aprobării automate'
            };
        }
    }

    async getRequiredDocuments(permitType, cityCode) {
        try {
            const response = await axios.get(`${this.baseUrl}/permits/requirements`, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Institution-ID': this.institutionId
                },
                params: {
                    permitType,
                    cityCode
                }
            });

            return {
                success: true,
                data: {
                    documents: response.data.documents || [],
                    forms: response.data.forms || [],
                    fees: response.data.fees || [],
                    timeline: response.data.timeline || {}
                }
            };
        } catch (error) {
            console.error('eGuv Get Requirements Error:', error);
            return {
                success: false,
                error: error.response?.data?.message || 'Eroare la obținerea cerințelor'
            };
        }
    }
}

module.exports = new EGuvService();