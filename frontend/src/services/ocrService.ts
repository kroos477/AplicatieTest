/**
 * OCR Service pentru BuildSmart
 * Extrage text din documente și acte românești
 */

interface OCRResult {
  text: string;
  confidence: number;
  language: string;
  boundingBoxes?: Array<{
    text: string;
    confidence: number;
    bounds: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
  }>;
}

interface OCRDocumentType {
  type: 'cu' | 'dtac' | 'contract' | 'factura' | 'aviz' | 'unknown';
  fields: Record<string, string>;
}

class OCRService {
  /**
   * Extract text from document image
   */
  async extractText(imageUri: string): Promise<OCRResult> {
    try {
      console.log('📄 Starting OCR on:', imageUri);

      // TODO: Înlocuiește cu OCR real (Google ML Kit, Tesseract, etc.)
      // Pentru acum, simulăm OCR pentru demo
      const ocrResult = await this.mockOCR(imageUri);

      console.log('✅ OCR complete:', ocrResult.text.substring(0, 100) + '...');
      return ocrResult;

    } catch (error) {
      console.error('❌ OCR error:', error);
      throw error;
    }
  }

  /**
   * Mock OCR pentru demo (înlocuiește cu OCR real)
   */
  private async mockOCR(imageUri: string): Promise<OCRResult> {
    // Simulare OCR pentru diferite tipuri de documente românești

    const mockDocuments = [
      {
        text: `CERTIFICAT DE URBANISM
Nr. 123/2025

Beneficiar: POPESCU ION
Adresă: Str. Mihai Eminescu nr. 15, Brașov

Obiectiv: Construire casă P+1
Suprafață teren: 500 m²
Regim înălțime: P+1
Suprafață construită: 120 m²

Avize necesare:
- Aviz mediu (APM)
- Aviz ISU
- Aviz Enel
- Aviz Apa

Valabil până la: 31.12.2025

Emitent: Primăria Brașov
Data: 15.01.2025`,
        confidence: 0.92,
        language: 'ro-RO',
      },
      {
        text: `FACTURA Nr. 001234/2025

Furnizor: CONSTRUCTII MODERNE SRL
CUI: RO12345678
Adresă: București, România

Client: Popescu Ion
Proiect: Casă Brașov

Materiale:
- Cărămizi 1000 buc x 2.5 RON = 2500 RON
- Ciment 50 saci x 25 RON = 1250 RON
- Nisip 10 tone x 150 RON = 1500 RON

Total: 5250 RON
TVA 19%: 997.5 RON
Total cu TVA: 6247.5 RON

Data emiterii: 15.03.2025
Data scadenței: 15.04.2025`,
        confidence: 0.89,
        language: 'ro-RO',
      },
      {
        text: `CONTRACT DE CONSTRUCȚII Nr. 567/2025

Între:
Executant: CONSTRUCTII PROFESIONALE SRL
CUI: RO98765432

Beneficiar: Popescu Ion
Proiect: Construire casă P+1, Brașov

Obiect contract:
- Construire casă P+1 după proiect
- Termen execuție: 6 luni
- Valoare contract: 150.000 EUR

Plăți:
- Avans 30%: 45.000 EUR
- La roșu: 30%: 45.000 EUR
- Final: 40%: 60.000 EUR

Garanție: 5 ani
Penalități: 0.1% per zi întârziere

Semnături:
Executant: ________________
Beneficiar: ________________`,
        confidence: 0.87,
        language: 'ro-RO',
      },
    ];

    // Alege document bazat pe hash pentru consistență
    const hash = imageUri.length % mockDocuments.length;
    return mockDocuments[hash];
  }

  /**
   * Detect document type și extract fields
   */
  async analyzeDocument(imageUri: string): Promise<OCRDocumentType> {
    const ocrResult = await this.extractText(imageUri);

    // Analiză pentru detectarea tipului de document
    const documentType = this.detectDocumentType(ocrResult.text);

    // Extract fields specifice tipului de document
    const fields = this.extractDocumentFields(ocrResult.text, documentType);

    return {
      type: documentType,
      fields,
    };
  }

  /**
   * Detect document type based on content
   */
  private detectDocumentType(text: string): OCRDocumentType['type'] {
    const upperText = text.toUpperCase();

    if (upperText.includes('CERTIFICAT DE URBANISM') || upperText.includes('CERTIFICAT URBANISM')) {
      return 'cu';
    }

    if (upperText.includes('DOCUMENTAȚIE TEHNICĂ') || upperText.includes('DTAC')) {
      return 'dtac';
    }

    if (upperText.includes('CONTRACT') && upperText.includes('CONSTRUCȚII')) {
      return 'contract';
    }

    if (upperText.includes('FACTURA') || upperText.includes('RON') || upperText.includes('LEI')) {
      return 'factura';
    }

    if (upperText.includes('AVIZ') && (upperText.includes('MEDIU') || upperText.includes('ISU') || upperText.includes('APA'))) {
      return 'aviz';
    }

    return 'unknown';
  }

  /**
   * Extract specific fields based on document type
   */
  private extractDocumentFields(text: string, type: OCRDocumentType['type']): Record<string, string> {
    const fields: Record<string, string> = {};

    switch (type) {
      case 'cu':
        fields.numar = this.extractPattern(text, /Nr\.\s*(\d+)/i);
        fields.beneficiar = this.extractPattern(text, /Beneficiar:\s*(.+?)(?:\n|$)/i);
        fields.adresa = this.extractPattern(text, /Adresă:\s*(.+?)(?:\n|$)/i);
        fields.suprafata = this.extractPattern(text, /Suprafață teren:\s*(\d+)\s*m²/i);
        fields.regim = this.extractPattern(text, /Regim înălțime:\s*(.+?)(?:\n|$)/i);
        fields.valabilitate = this.extractPattern(text, /Valabil până la:\s*(.+?)(?:\n|$)/i);
        break;

      case 'factura':
        fields.numar = this.extractPattern(text, /FACTURA Nr\.\s*(\d+)/i);
        fields.furnizor = this.extractPattern(text, /Furnizor:\s*(.+?)(?:\n|$)/i);
        fields.total = this.extractPattern(text, /Total(?: cu TVA)?:\s*([\d.,]+)\s*RON/i);
        fields.data = this.extractPattern(text, /Data emiterii:\s*(.+?)(?:\n|$)/i);
        break;

      case 'contract':
        fields.numar = this.extractPattern(text, /CONTRACT.*Nr\.\s*(\d+)/i);
        fields.executant = this.extractPattern(text, /Executant:\s*(.+?)(?:\n|$)/i);
        fields.valoare = this.extractPattern(text, /Valoare contract:\s*([\d.,]+)\s*EUR/i);
        fields.termen = this.extractPattern(text, /Termen execuție:\s*(.+?)(?:\n|$)/i);
        break;
    }

    return fields;
  }

  /**
   * Extract pattern using regex
   */
  private extractPattern(text: string, pattern: RegExp): string {
    const match = text.match(pattern);
    return match ? match[1].trim() : '';
  }

  /**
   * Auto-fill form cu date extrase din document
   */
  async autoFillForm(imageUri: string, formFields: Record<string, any>): Promise<Record<string, any>> {
    try {
      const documentAnalysis = await this.analyzeDocument(imageUri);
      const filledForm = { ...formFields };

      // Map extracted fields to form fields
      Object.entries(documentAnalysis.fields).forEach(([key, value]) => {
        if (value && filledForm.hasOwnProperty(key)) {
          filledForm[key] = value;
        }
      });

      console.log('📋 Auto-filled form:', filledForm);
      return filledForm;

    } catch (error) {
      console.error('❌ Auto-fill error:', error);
      return formFields;
    }
  }

  /**
   * Validate document pentru conformitate
   */
  async validateDocument(imageUri: string): Promise<{
    isValid: boolean;
    issues: string[];
    suggestions: string[];
  }> {
    try {
      const ocrResult = await this.extractText(imageUri);
      const issues: string[] = [];
      const suggestions: string[] = [];

      // Basic validation rules pentru documente românești
      if (ocrResult.text.length < 50) {
        issues.push('Text extras prea scurt - posibil document neclar');
      }

      if (!ocrResult.text.match(/\d{4}/)) {
        issues.push('Nu s-a detectat anul în document');
      }

      if (ocrResult.confidence < 0.7) {
        suggestions.push('Încearcă o poză mai clară pentru acuratețe mai bună');
      }

      return {
        isValid: issues.length === 0,
        issues,
        suggestions,
      };

    } catch (error) {
      return {
        isValid: false,
        issues: ['Eroare la procesarea documentului'],
        suggestions: ['Încearcă din nou cu o poză mai clară'],
      };
    }
  }
}

export const ocrService = new OCRService();

// Convenience functions
export const extractText = (uri: string) =>
  ocrService.extractText(uri);

export const analyzeDocument = (uri: string) =>
  ocrService.analyzeDocument(uri);

export const autoFillForm = (uri: string, formFields: Record<string, any>) =>
  ocrService.autoFillForm(uri, formFields);

export const validateDocument = (uri: string) =>
  ocrService.validateDocument(uri);

export default ocrService;
