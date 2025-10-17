import { io, Socket } from 'socket.io-client';

export interface RealTimeEvent {
  type: 'project_update' | 'message' | 'notification' | 'material_update' | 'contractor_bid' | 'permit_status';
  data: any;
  timestamp: Date;
  userId: string;
  projectId?: string;
}

export interface ChatMessage {
  id: string;
  projectId: string;
  senderId: string;
  senderName: string;
  message: string;
  timestamp: Date;
  type: 'text' | 'image' | 'document' | 'system';
  metadata?: any;
}

export interface ProjectUpdate {
  projectId: string;
  field: string;
  oldValue: any;
  newValue: any;
  updatedBy: string;
  timestamp: Date;
}

class WebSocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private eventListeners: Map<string, Function[]> = new Map();

  constructor() {
    this.initializeSocket();
  }

  private initializeSocket() {
    try {
      this.socket = io(process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:3001', {
        transports: ['websocket'],
        timeout: 20000,
        forceNew: true,
      });

      this.socket.on('connect', () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        this.emit('realtime_status', { status: 'connected' });
      });

      this.socket.on('disconnect', (reason) => {
        console.log('WebSocket disconnected:', reason);
        this.emit('realtime_status', { status: 'disconnected', reason });
        this.handleReconnect();
      });

      this.socket.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error);
        this.handleReconnect();
      });

      // Real-time event listeners
      this.socket.on('project_update', (data: ProjectUpdate) => {
        this.emit('project_update', data);
      });

      this.socket.on('new_message', (message: ChatMessage) => {
        this.emit('new_message', message);
      });

      this.socket.on('notification', (notification: any) => {
        this.emit('notification', notification);
      });

      this.socket.on('material_update', (update: any) => {
        this.emit('material_update', update);
      });

      this.socket.on('contractor_bid', (bid: any) => {
        this.emit('contractor_bid', bid);
      });

      this.socket.on('permit_status', (status: any) => {
        this.emit('permit_status', status);
      });

    } catch (error) {
      console.error('Failed to initialize WebSocket:', error);
    }
  }

  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

      setTimeout(() => {
        console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        this.initializeSocket();
      }, delay);
    } else {
      console.error('Max reconnection attempts reached');
      this.emit('realtime_status', { status: 'failed', error: 'Max reconnection attempts reached' });
    }
  }

  // Event subscription system
  public on(event: string, callback: Function) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);
  }

  public off(event: string, callback?: Function) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      if (callback) {
        // Remove specific callback
        const index = listeners.indexOf(callback);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      } else {
        // Remove all listeners for this event
        this.eventListeners.set(event, []);
      }
    }
  }

  private emit(event: string, data: any) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(callback => callback(data));
    }
  }

  // Connection management
  public connect(userId: string, projectId?: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('join', { userId, projectId });
    }
  }

  public disconnect() {
    if (this.socket) {
      this.socket.disconnect();
    }
  }

  public isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Real-time project updates
  public subscribeToProject(projectId: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('subscribe_project', { projectId });
    }
  }

  public unsubscribeFromProject(projectId: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('unsubscribe_project', { projectId });
    }
  }

  // Chat functionality
  public sendMessage(message: Omit<ChatMessage, 'id' | 'timestamp'>) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('send_message', message);
    }
  }

  public joinChat(projectId: string, userId: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('join_chat', { projectId, userId });
    }
  }

  public leaveChat(projectId: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('leave_chat', { projectId });
    }
  }

  // Project updates
  public updateProject(projectId: string, field: string, value: any, userId: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('update_project', { projectId, field, value, userId });
    }
  }

  // Notification system
  public markNotificationAsRead(notificationId: string, userId: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('mark_notification_read', { notificationId, userId });
    }
  }

  // Material updates
  public updateMaterialStatus(materialId: string, status: string, projectId: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('update_material', { materialId, status, projectId });
    }
  }

  // Contractor bidding
  public placeBid(projectId: string, bidData: any, contractorId: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('place_bid', { projectId, bidData, contractorId });
    }
  }

  public updateBidStatus(bidId: string, status: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('update_bid_status', { bidId, status });
    }
  }

  // Permit status updates
  public updatePermitStatus(permitId: string, status: string, projectId: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('update_permit', { permitId, status, projectId });
    }
  }

  // Activity feed
  public getActivityFeed(projectId: string, limit: number = 50) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('get_activity_feed', { projectId, limit });
    }
  }

  // Real-time statistics
  public getLiveStats(projectId: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('get_live_stats', { projectId });
    }
  }

  // File upload progress (for construction photos, documents)
  public trackUploadProgress(uploadId: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('track_upload', { uploadId });
    }
  }

  // Emergency notifications
  public sendEmergencyAlert(projectId: string, alertType: string, message: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('emergency_alert', { projectId, alertType, message });
    }
  }

  // Typing indicators for chat
  public sendTypingIndicator(projectId: string, userId: string, isTyping: boolean) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('typing', { projectId, userId, isTyping });
    }
  }

  // Online presence
  public updatePresence(userId: string, status: 'online' | 'away' | 'busy' | 'offline') {
    if (this.socket && this.socket.connected) {
      this.socket.emit('presence', { userId, status });
    }
  }

  // System health monitoring
  public ping() {
    if (this.socket && this.socket.connected) {
      this.socket.emit('ping');
    }
  }

  // Get connection status
  public getConnectionStatus() {
    return {
      connected: this.socket?.connected || false,
      reconnectAttempts: this.reconnectAttempts,
      transport: this.socket?.io.engine.transport.name || 'none'
    };
  }
}

// Singleton instance
export const websocketService = new WebSocketService();
export default websocketService;
