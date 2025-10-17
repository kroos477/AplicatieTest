const { OpenAI } = require('openai');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const config = require('../config/services.json');
const { formatDate, romanianMonths } = require('../utils/dateUtils');

class DocumentGenerationService {
    constructor() {
        this.openai = new OpenAI({ apiKey: config.openai.apiKey });
        this.templatesPath = path.join(__dirname, '../templates/documents');
    }

    async generateCerereCU(projectData) {
        try {
            // 1. Generate content using AI
            const content = await this.generateCUContent(projectData);
            
            // 2. Create PDF
            const pdfPath = await this.createCUPdf(content, projectData);
            
            return {
                success: true,
                data: {
                    filePath: pdfPath,
                    metadata: {
                        type: 'cerere_cu',
                        generated: new Date(),
                        projectId: projectData.projectId,
                        content: content
                    }
                }
            };
        } catch (error) {
            console.error('Generate CU Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la generarea cererii CU'
            };
        }
    }

    async generateDTAC(projectData, technicalDetails, urbanismNorms) {
        try {
            // 1. Generate DTAC content sections using AI
            const sections = await this.generateDTACSections(projectData, technicalDetails, urbanismNorms);
            
            // 2. Create complete DTAC PDF
            const pdfPath = await this.createDTACPdf(sections, projectData);

            return {
                success: true,
                data: {
                    filePath: pdfPath,
                    metadata: {
                        type: 'dtac',
                        generated: new Date(),
                        projectId: projectData.projectId,
                        sections: sections.map(s => s.title)
                    }
                }
            };
        } catch (error) {
            console.error('Generate DTAC Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la generarea DTAC'
            };
        }
    }

    async generateAvizRequest(projectData, avizType) {
        try {
            // 1. Load aviz template
            const template = await this.loadAvizTemplate(avizType);
            
            // 2. Generate content using AI
            const content = await this.generateAvizContent(template, projectData, avizType);
            
            // 3. Create PDF
            const pdfPath = await this.createAvizPdf(content, projectData, avizType);

            return {
                success: true,
                data: {
                    filePath: pdfPath,
                    metadata: {
                        type: `aviz_${avizType}`,
                        generated: new Date(),
                        projectId: projectData.projectId,
                        content: content
                    }
                }
            };
        } catch (error) {
            console.error('Generate Aviz Error:', error);
            return {
                success: false,
                error: error.message || 'Eroare la generarea cererii de aviz'
            };
        }
    }

    async generateCUContent(projectData) {
        const prompt = `Generează conținutul unei cereri pentru Certificat de Urbanism cu următoarele date:
        - Solicitant: ${projectData.owner.name}
        - CNP/CUI: ${projectData.owner.identifier}
        - Adresa: ${projectData.owner.address}
        - Imobil (teren și/sau construcții) situat în județul ${projectData.location.county}, localitatea ${projectData.location.city}
        - Nr. Cadastral: ${projectData.location.cadastralNumber}
        - Suprafața terenului: ${projectData.technical.area}m²
        
        Scopul solicitării:
        ${projectData.purpose || 'Construire locuință unifamilială'}
        
        Returnează un JSON cu câmpurile formularului completate conform legislației în vigoare.`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în legislație și urbanism din România." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content);
    }

    async generateDTACSections(projectData, technicalDetails, urbanismNorms) {
        const sections = [
            'Memoriu tehnic',
            'Plan de situație',
            'Plan de arhitectură',
            'Structură',
            'Instalații'
        ];

        const sectionsContent = await Promise.all(sections.map(async section => {
            const prompt = `Generează conținutul secțiunii "${section}" pentru DTAC cu următoarele specificații:
            - Tip proiect: ${projectData.type}
            - Suprafață construită: ${technicalDetails.builtArea}m²
            - Regim înălțime: ${technicalDetails.height}
            - POT maxim: ${urbanismNorms.pot}%
            - CUT maxim: ${urbanismNorms.cut}
            - Retrageri: ${JSON.stringify(urbanismNorms.setbacks)}
            
            Returnează un JSON cu:
            - titlu secțiune
            - subcapitole
            - conținut tehnic
            - schițe necesare
            - note și observații`;

            const response = await this.openai.chat.completions.create({
                model: "gpt-4",
                messages: [
                    { role: "system", content: "Ești un arhitect expert în documentații DTAC." },
                    { role: "user", content: prompt }
                ],
                response_format: { type: "json_object" }
            });

            return JSON.parse(response.choices[0].message.content);
        }));

        return sectionsContent;
    }

    async loadAvizTemplate(avizType) {
        const templatePath = path.join(this.templatesPath, `aviz_${avizType}.json`);
        try {
            const template = await fs.promises.readFile(templatePath, 'utf8');
            return JSON.parse(template);
        } catch (error) {
            throw new Error(`Template pentru aviz ${avizType} nu există`);
        }
    }

    async generateAvizContent(template, projectData, avizType) {
        const prompt = `Generează conținutul unei cereri de aviz de tip ${avizType} folosind template-ul:
        ${JSON.stringify(template)}
        
        Date proiect:
        ${JSON.stringify(projectData)}
        
        Returnează un JSON cu toate câmpurile completate conform cerințelor instituției.`;

        const response = await this.openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: "Ești un expert în documentații pentru avize și autorizații de construire." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content);
    }

    async createCUPdf(content, projectData) {
        const doc = new PDFDocument();
        const fileName = `CU_${projectData.projectId}_${Date.now()}.pdf`;
        const filePath = path.join(__dirname, '../uploads/documents', fileName);

        return new Promise((resolve, reject) => {
            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            // Add header
            doc.fontSize(16).text('CERERE', { align: 'center' });
            doc.fontSize(14).text('PENTRU EMITEREA CERTIFICATULUI DE URBANISM', { align: 'center' });
            doc.moveDown();

            // Add content
            Object.entries(content).forEach(([key, value]) => {
                doc.fontSize(12).text(`${key}: ${value}`);
                doc.moveDown(0.5);
            });

            // Add footer
            doc.moveDown(2);
            doc.fontSize(12).text(`Data: ${formatDate(new Date())}`, { align: 'right' });
            doc.text(`Semnătură: ____________________`, { align: 'right' });

            doc.end();

            stream.on('finish', () => resolve(filePath));
            stream.on('error', reject);
        });
    }

    async createDTACPdf(sections, projectData) {
        const doc = new PDFDocument();
        const fileName = `DTAC_${projectData.projectId}_${Date.now()}.pdf`;
        const filePath = path.join(__dirname, '../uploads/documents', fileName);

        return new Promise((resolve, reject) => {
            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            // Add cover
            doc.fontSize(20).text('DOCUMENTAȚIE TEHNICĂ', { align: 'center' });
            doc.fontSize(16).text('PENTRU AUTORIZAREA EXECUTĂRII LUCRĂRILOR DE CONSTRUIRE', { align: 'center' });
            doc.moveDown(2);
            
            // Project info
            doc.fontSize(14).text(`Proiect: ${projectData.title}`);
            doc.fontSize(12).text(`Beneficiar: ${projectData.owner.name}`);
            doc.text(`Amplasament: ${projectData.location.address}`);
            doc.moveDown(2);

            // Add sections
            sections.forEach(section => {
                // Section title
                doc.addPage();
                doc.fontSize(16).text(section.title, { align: 'center' });
                doc.moveDown();

                // Subcapitole
                section.subcapitole.forEach(subcapitol => {
                    doc.fontSize(14).text(subcapitol.titlu);
                    doc.fontSize(12).text(subcapitol.continut);
                    doc.moveDown();
                });

                // Notes
                if (section.note) {
                    doc.fontSize(10).text('Note:', { italic: true });
                    doc.text(section.note);
                }
            });

            doc.end();

            stream.on('finish', () => resolve(filePath));
            stream.on('error', reject);
        });
    }

    async createAvizPdf(content, projectData, avizType) {
        const doc = new PDFDocument();
        const fileName = `Aviz_${avizType}_${projectData.projectId}_${Date.now()}.pdf`;
        const filePath = path.join(__dirname, '../uploads/documents', fileName);

        return new Promise((resolve, reject) => {
            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            // Add header
            doc.fontSize(16).text(`CERERE AVIZ ${avizType.toUpperCase()}`, { align: 'center' });
            doc.moveDown();

            // Add content
            Object.entries(content).forEach(([key, value]) => {
                if (typeof value === 'object') {
                    doc.fontSize(12).text(key + ':');
                    Object.entries(value).forEach(([subKey, subValue]) => {
                        doc.fontSize(10).text(`  ${subKey}: ${subValue}`);
                    });
                } else {
                    doc.fontSize(12).text(`${key}: ${value}`);
                }
                doc.moveDown(0.5);
            });

            // Add footer
            doc.moveDown(2);
            doc.fontSize(12).text(`Data: ${formatDate(new Date())}`, { align: 'right' });
            doc.text(`Semnătură și ștampilă: ____________________`, { align: 'right' });

            doc.end();

            stream.on('finish', () => resolve(filePath));
            stream.on('error', reject);
        });
    }
}

module.exports = new DocumentGenerationService();
