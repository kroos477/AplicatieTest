import AsyncStorage from '@react-native-async-storage/async-storage';
import { networkManager } from './network';

/**
 * Offline Queue System
 * Stores API calls while offline and retries when back online
 */

interface QueuedRequest {
  id: string;
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: any;
  headers?: Record<string, string>;
  timestamp: number;
  retryCount: number;
}

class OfflineQueue {
  private queue: QueuedRequest[] = [];
  private readonly QUEUE_KEY = '@offline_queue';
  private readonly MAX_RETRIES = 3;
  private processing = false;

  constructor() {
    this.initialize();
  }

  private async initialize() {
    // Load queue from storage
    await this.loadQueue();

    // Subscribe to network changes
    networkManager.subscribe((status) => {
      if (status.isConnected && status.isInternetReachable) {
        this.processQueue();
      }
    });
  }

  /**
   * Load queue from AsyncStorage
   */
  private async loadQueue(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem(this.QUEUE_KEY);
      if (stored) {
        this.queue = JSON.parse(stored);
        console.log(`📥 Loaded ${this.queue.length} queued requests`);
      }
    } catch (error) {
      console.error('Error loading queue:', error);
    }
  }

  /**
   * Save queue to AsyncStorage
   */
  private async saveQueue(): Promise<void> {
    try {
      await AsyncStorage.setItem(this.QUEUE_KEY, JSON.stringify(this.queue));
    } catch (error) {
      console.error('Error saving queue:', error);
    }
  }

  /**
   * Add request to queue
   */
  async enqueue(request: Omit<QueuedRequest, 'id' | 'timestamp' | 'retryCount'>): Promise<string> {
    const queuedRequest: QueuedRequest = {
      ...request,
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      retryCount: 0,
    };

    this.queue.push(queuedRequest);
    await this.saveQueue();

    console.log(`📤 Request queued: ${request.method} ${request.url}`);

    // Try to process immediately if online
    if (networkManager.isOnline()) {
      this.processQueue();
    }

    return queuedRequest.id;
  }

  /**
   * Process all queued requests
   */
  async processQueue(): Promise<void> {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    if (!networkManager.isOnline()) {
      console.log('📴 Offline - queue processing postponed');
      return;
    }

    this.processing = true;
    console.log(`🔄 Processing ${this.queue.length} queued requests...`);

    const remainingQueue: QueuedRequest[] = [];

    for (const request of this.queue) {
      try {
        await this.executeRequest(request);
        console.log(`✅ Request completed: ${request.method} ${request.url}`);
      } catch (error) {
        console.error(`❌ Request failed: ${request.method} ${request.url}`, error);
        
        if (request.retryCount < this.MAX_RETRIES) {
          // Retry later
          remainingQueue.push({
            ...request,
            retryCount: request.retryCount + 1,
          });
        } else {
          console.error(`❌ Max retries reached for: ${request.method} ${request.url}`);
        }
      }
    }

    this.queue = remainingQueue;
    await this.saveQueue();
    this.processing = false;

    console.log(`✅ Queue processing complete. ${this.queue.length} requests remaining.`);
  }

  /**
   * Execute a queued request
   */
  private async executeRequest(request: QueuedRequest): Promise<void> {
    const response = await fetch(request.url, {
      method: request.method,
      headers: request.headers || {},
      body: request.data ? JSON.stringify(request.data) : undefined,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  }

  /**
   * Clear all queued requests
   */
  async clear(): Promise<void> {
    this.queue = [];
    await this.saveQueue();
    console.log('🗑️ Queue cleared');
  }

  /**
   * Get queue status
   */
  getStatus() {
    return {
      count: this.queue.length,
      processing: this.processing,
      oldestRequest: this.queue.length > 0 
        ? new Date(Math.min(...this.queue.map(r => r.timestamp)))
        : null,
    };
  }

  /**
   * Remove specific request from queue
   */
  async remove(id: string): Promise<boolean> {
    const initialLength = this.queue.length;
    this.queue = this.queue.filter(r => r.id !== id);
    
    if (this.queue.length < initialLength) {
      await this.saveQueue();
      return true;
    }
    
    return false;
  }
}

export const offlineQueue = new OfflineQueue();

export default offlineQueue;
