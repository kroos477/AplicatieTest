import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { useState, useEffect } from 'react';

/**
 * Network State Management
 * Tracks online/offline status and connection type
 */

type NetworkStatus = {
  isConnected: boolean;
  isInternetReachable: boolean;
  type: string | null;
  details: any;
};

class NetworkManager {
  private listeners: Array<(status: NetworkStatus) => void> = [];
  private currentStatus: NetworkStatus = {
    isConnected: false,
    isInternetReachable: false,
    type: null,
    details: null,
  };

  constructor() {
    this.initialize();
  }

  private async initialize() {
    // Subscribe to network state updates
    NetInfo.addEventListener((state: NetInfoState) => {
      this.updateStatus(state);
    });

    // Get initial state
    const state = await NetInfo.fetch();
    this.updateStatus(state);
  }

  private updateStatus(state: NetInfoState) {
    this.currentStatus = {
      isConnected: state.isConnected ?? false,
      isInternetReachable: state.isInternetReachable ?? false,
      type: state.type,
      details: state.details,
    };

    // Notify all listeners
    this.listeners.forEach(listener => listener(this.currentStatus));
    
    console.log('📡 Network status:', this.currentStatus);
  }

  /**
   * Get current network status
   */
  getStatus(): NetworkStatus {
    return { ...this.currentStatus };
  }

  /**
   * Check if online
   */
  isOnline(): boolean {
    return this.currentStatus.isConnected && 
           (this.currentStatus.isInternetReachable ?? true);
  }

  /**
   * Check if offline
   */
  isOffline(): boolean {
    return !this.isOnline();
  }

  /**
   * Subscribe to network changes
   */
  subscribe(listener: (status: NetworkStatus) => void): () => void {
    this.listeners.push(listener);
    
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Wait for online status
   */
  async waitForOnline(timeout: number = 30000): Promise<boolean> {
    if (this.isOnline()) {
      return true;
    }

    return new Promise((resolve) => {
      const timeoutId = setTimeout(() => {
        unsubscribe();
        resolve(false);
      }, timeout);

      const unsubscribe = this.subscribe((status) => {
        if (status.isConnected && status.isInternetReachable) {
          clearTimeout(timeoutId);
          unsubscribe();
          resolve(true);
        }
      });
    });
  }
}

export const networkManager = new NetworkManager();

/**
 * React Hook for network status
 */
export function useNetworkStatus() {
  const [status, setStatus] = useState<NetworkStatus>(networkManager.getStatus());

  useEffect(() => {
    const unsubscribe = networkManager.subscribe(setStatus);
    return unsubscribe;
  }, []);

  return {
    ...status,
    isOnline: networkManager.isOnline(),
    isOffline: networkManager.isOffline(),
  };
}

export default networkManager;
