import * as ImagePicker from 'expo-image-picker';
import { imageOptimizer } from '@/src/utils/imageOptimizer';

/**
 * Photo Analysis Service pentru BuildSmart
 * Analizează poze pentru dimensiuni, tip construcție, documente
 */

interface PhotoAnalysisResult {
  type: 'construction' | 'document' | 'site' | 'unknown';
  confidence: number;
  data: {
    dimensions?: {
      width?: number;
      height?: number;
      area?: number;
    };
    description?: string;
    text?: string; // pentru documente
    elements?: string[]; // obiecte detectate
  };
}

interface PhotoAnalysisOptions {
  enableOCR?: boolean;
  enableDimensionDetection?: boolean;
  enableObjectDetection?: boolean;
}

class PhotoAnalysisService {
  /**
   * Pick image from gallery sau camera
   */
  async pickImage(source: 'camera' | 'gallery' = 'gallery'): Promise<string | null> {
    try {
      // Request permissions
      if (source === 'camera') {
        const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
        if (cameraPermission.status !== 'granted') {
          throw new Error('Camera permission denied');
        }
      }

      const mediaPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (mediaPermission.status !== 'granted') {
        throw new Error('Media library permission denied');
      }

      // Launch picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;

        // Optimize image
        const optimizedUri = await imageOptimizer.optimizeImage(uri, {
          maxWidth: 1200,
          maxHeight: 1200,
          quality: 0.8,
        });

        console.log('📸 Image picked and optimized:', optimizedUri);
        return optimizedUri;
      }

      return null;
    } catch (error) {
      console.error('❌ Error picking image:', error);
      throw error;
    }
  }

  /**
   * Analyze photo pentru construction project
   */
  async analyzePhoto(
    imageUri: string,
    options: PhotoAnalysisOptions = {}
  ): Promise<PhotoAnalysisResult> {
    try {
      console.log('🔍 Analyzing photo:', imageUri);

      // Optimize image first
      const optimizedUri = await imageOptimizer.optimizeImage(imageUri);

      // TODO: Înlocuiește cu AI real pentru image analysis
      // Pentru acum, simulăm analiză pentru demo
      const analysis = await this.mockPhotoAnalysis(optimizedUri, options);

      console.log('✅ Photo analysis complete:', analysis);
      return analysis;

    } catch (error) {
      console.error('❌ Photo analysis error:', error);
      throw error;
    }
  }

  /**
   * Mock photo analysis pentru demo (înlocuiește cu AI real)
   */
  private async mockPhotoAnalysis(
    imageUri: string,
    options: PhotoAnalysisOptions
  ): Promise<PhotoAnalysisResult> {
    // Simulare analiză AI pentru diferite tipuri de poze

    const mockAnalyses = [
      {
        type: 'construction' as const,
        confidence: 0.85,
        data: {
          dimensions: {
            width: 12,
            height: 8,
            area: 96,
          },
          description: 'Casă cu etaj, acoperiș în două ape, fațadă tencuită',
          elements: ['uși', 'ferestre', 'acoperiș', 'fațadă', 'terasă'],
        },
      },
      {
        type: 'document' as const,
        confidence: 0.92,
        data: {
          text: 'CERTIFICAT DE URBANISM Nr. 123/2025\nPentru construire casă P+1\nSuprafață teren: 500m²',
          description: 'Certificat de urbanism pentru construire casă',
        },
      },
      {
        type: 'site' as const,
        confidence: 0.78,
        data: {
          dimensions: {
            width: 25,
            height: 15,
            area: 375,
          },
          description: 'Teren intravilan cu vegetație, acces direct la stradă',
          elements: ['drum acces', 'vegetație', 'utilități', 'vecini'],
        },
      },
    ];

    // Alege analiză bazată pe hash pentru consistență
    const hash = imageUri.length % mockAnalyses.length;
    return mockAnalyses[hash];
  }

  /**
   * Extract dimensions from construction photo
   */
  async extractDimensions(imageUri: string): Promise<{ width?: number; height?: number; area?: number }> {
    const analysis = await this.analyzePhoto(imageUri, { enableDimensionDetection: true });
    return analysis.data.dimensions || {};
  }

  /**
   * Extract text from document photo (OCR)
   */
  async extractText(imageUri: string): Promise<string> {
    const analysis = await this.analyzePhoto(imageUri, { enableOCR: true });

    if (analysis.type === 'document' && analysis.data.text) {
      return analysis.data.text;
    }

    throw new Error('No text found in document');
  }

  /**
   * Detect construction elements în photo
   */
  async detectElements(imageUri: string): Promise<string[]> {
    const analysis = await this.analyzePhoto(imageUri, { enableObjectDetection: true });
    return analysis.data.elements || [];
  }

  /**
   * Generate project description from photo
   */
  async generateProjectDescription(imageUri: string): Promise<string> {
    const analysis = await this.analyzePhoto(imageUri);

    if (analysis.data.description) {
      return analysis.data.description;
    }

    // Fallback pentru descriere generică
    return `Proiect de ${analysis.type === 'construction' ? 'construcție' :
                     analysis.type === 'site' ? 'amenajare teren' : 'renovare'} bazat pe analiza foto.`;
  }

  /**
   * Batch analyze multiple photos
   */
  async analyzeMultiplePhotos(
    imageUris: string[],
    options: PhotoAnalysisOptions = {}
  ): Promise<PhotoAnalysisResult[]> {
    const results: PhotoAnalysisResult[] = [];

    for (const uri of imageUris) {
      try {
        const result = await this.analyzePhoto(uri, options);
        results.push(result);
      } catch (error) {
        console.error('Error analyzing photo:', uri, error);
        results.push({
          type: 'unknown',
          confidence: 0,
          data: {},
        });
      }
    }

    return results;
  }
}

export const photoAnalysisService = new PhotoAnalysisService();

// Convenience functions
export const pickImage = (source?: 'camera' | 'gallery') =>
  photoAnalysisService.pickImage(source);

export const analyzePhoto = (uri: string, options?: PhotoAnalysisOptions) =>
  photoAnalysisService.analyzePhoto(uri, options);

export const extractDimensions = (uri: string) =>
  photoAnalysisService.extractDimensions(uri);

export const extractText = (uri: string) =>
  photoAnalysisService.extractText(uri);

export const detectElements = (uri: string) =>
  photoAnalysisService.detectElements(uri);

export const generateProjectDescription = (uri: string) =>
  photoAnalysisService.generateProjectDescription(uri);

export default photoAnalysisService;
