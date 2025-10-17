/**
 * Image Optimization Utilities
 * Handles image compression, caching, and optimization
 */

import * as FileSystem from 'expo-file-system';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

export interface ImageOptimizationOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: SaveFormat;
}

export class ImageOptimizer {
  private cacheDir: string;

  constructor() {
    this.cacheDir = `${FileSystem.cacheDirectory || '/tmp/'}images/`;
    this.ensureCacheDir();
  }

  private async ensureCacheDir(): Promise<void> {
    try {
      const dirInfo = await FileSystem.getInfoAsync(this.cacheDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(this.cacheDir, { intermediates: true });
      }
    } catch (error) {
      console.error('Error creating cache directory:', error);
    }
  }

  /**
   * Optimize image with compression and resizing
   */
  async optimizeImage(
    imageUri: string,
    options: ImageOptimizationOptions = {}
  ): Promise<string> {
    try {
      const {
        maxWidth = 1200,
        maxHeight = 1200,
        quality = 0.8,
        format = SaveFormat.JPEG,
      } = options;

      // Generate cache key based on options
      const cacheKey = this.generateCacheKey(imageUri, options);
      const cachedPath = `${this.cacheDir}${cacheKey}`;

      // Check if already cached
      const cachedInfo = await FileSystem.getInfoAsync(cachedPath);
      if (cachedInfo.exists) {
        console.log('📷 Using cached optimized image:', cacheKey);
        return cachedPath;
      }

      console.log('🖼️ Optimizing image:', imageUri);

      // Optimize image
      const manipulatedImage = await manipulateAsync(
        imageUri,
        [
          { resize: { width: maxWidth, height: maxHeight } },
        ],
        {
          compress: quality,
          format,
        }
      );

      // Copy to cache
      await FileSystem.copyAsync({
        from: manipulatedImage.uri,
        to: cachedPath,
      });

      console.log('✅ Image optimized and cached:', cacheKey);
      return cachedPath;
    } catch (error) {
      console.error('❌ Image optimization failed:', error);
      return imageUri; // Return original on error
    }
  }

  /**
   * Generate cache key for image
   */
  private generateCacheKey(imageUri: string, options: ImageOptimizationOptions): string {
    const { maxWidth = 1200, maxHeight = 1200, quality = 0.8 } = options;
    const hash = this.simpleHash(`${imageUri}_${maxWidth}_${maxHeight}_${quality}`);
    return `${hash}.jpg`;
  }

  /**
   * Simple hash function for cache keys
   */
  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }

  /**
   * Clear image cache
   */
  async clearCache(): Promise<void> {
    try {
      await FileSystem.deleteAsync(this.cacheDir, { idempotent: true });
      await this.ensureCacheDir();
      console.log('🗑️ Image cache cleared');
    } catch (error) {
      console.error('Error clearing image cache:', error);
    }
  }

  /**
   * Get cache size
   */
  async getCacheSize(): Promise<number> {
    try {
      const dirInfo = await FileSystem.getInfoAsync(this.cacheDir);
      if (dirInfo.exists) {
        const files = await FileSystem.readDirectoryAsync(this.cacheDir);
        let totalSize = 0;

        for (const file of files) {
          const fileInfo = await FileSystem.getInfoAsync(`${this.cacheDir}${file}`);
          if (fileInfo.exists) {
            totalSize += fileInfo.size || 0;
          }
        }

        return totalSize;
      }
      return 0;
    } catch (error) {
      console.error('Error getting cache size:', error);
      return 0;
    }
  }

  /**
   * Preload and cache images
   */
  async preloadImages(imageUris: string[]): Promise<string[]> {
    const optimizedUris: string[] = [];

    for (const uri of imageUris) {
      try {
        const optimizedUri = await this.optimizeImage(uri);
        optimizedUris.push(optimizedUri);
      } catch (error) {
        console.error('Error preloading image:', uri, error);
        optimizedUris.push(uri); // Use original on error
      }
    }

    return optimizedUris;
  }
}

export const imageOptimizer = new ImageOptimizer();

// Convenience functions
export const optimizeImage = (uri: string, options?: ImageOptimizationOptions) =>
  imageOptimizer.optimizeImage(uri, options);

export const preloadImages = (uris: string[]) =>
  imageOptimizer.preloadImages(uris);

export const clearImageCache = () =>
  imageOptimizer.clearCache();

export const getImageCacheSize = () =>
  imageOptimizer.getCacheSize();

export default imageOptimizer;
