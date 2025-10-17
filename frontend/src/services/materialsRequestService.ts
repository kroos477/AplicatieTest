import { API_URL } from '@/src/config/api';

export interface MaterialsRequest {
  _id: string;
  requestNumber: string;
  userId: string;
  projectId: {
    _id: string;
    title: string;
    type: string;
  };
  conversationId?: string;
  userContact: {
    name: string;
    email: string;
    phone: string;
  };
  materials: Array<{
    name: string;
    quantity: number;
    unit: string;
    specifications?: string;
    estimatedPrice?: number;
    category?: string;
  }>;
  totalEstimatedCost: number;
  status: 'pending' | 'reviewing' | 'quoted' | 'accepted' | 'rejected' | 'completed';
  vindemIeftinOffer?: {
    materials: Array<any>;
    subtotal: number;
    commission: number;
    platformFee: number;
    tax: number;
    deliveryFee: number;
    total: number;
    validUntil: Date;
    notes?: string;
    respondedAt: Date;
  };
  submittedAt: Date;
  reviewedAt?: Date;
  quotedAt?: Date;
  acceptedAt?: Date;
  completedAt?: Date;
  source: 'chat' | 'project_tab' | 'wizard' | 'manual';
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateRequestData {
  userId: string;
  projectId: string;
  conversationId?: string;
  userContact: {
    name: string;
    email: string;
    phone: string;
  };
  notes?: string;
  source?: 'chat' | 'project_tab' | 'wizard' | 'manual';
}

class MaterialsRequestService {
  
  // Create a new materials request
  async createRequest(data: CreateRequestData): Promise<{ success: boolean; request?: MaterialsRequest; message?: string; error?: string }> {
    try {
      const response = await fetch(`${API_URL}/api/materials-requests/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      return result;
    } catch (error: any) {
      console.error('Error creating materials request:', error);
      return { success: false, error: error.message };
    }
  }

  // Get user's materials requests
  async getUserRequests(userId: string, status?: string): Promise<{ success: boolean; requests?: MaterialsRequest[]; error?: string }> {
    try {
      const url = status 
        ? `${API_URL}/api/materials-requests/user/${userId}?status=${status}`
        : `${API_URL}/api/materials-requests/user/${userId}`;
      
      const response = await fetch(url);
      const result = await response.json();
      return result;
    } catch (error: any) {
      console.error('Error fetching user requests:', error);
      return { success: false, error: error.message };
    }
  }

  // Get single request details
  async getRequestDetails(requestId: string): Promise<{ success: boolean; request?: MaterialsRequest; error?: string }> {
    try {
      const response = await fetch(`${API_URL}/api/materials-requests/${requestId}`);
      const result = await response.json();
      return result;
    } catch (error: any) {
      console.error('Error fetching request details:', error);
      return { success: false, error: error.message };
    }
  }

  // Accept offer
  async acceptOffer(requestId: string, notes?: string): Promise<{ success: boolean; request?: MaterialsRequest; message?: string; error?: string }> {
    try {
      const response = await fetch(`${API_URL}/api/materials-requests/${requestId}/accept`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ notes: notes || '' }),
      });

      const result = await response.json();
      return result;
    } catch (error: any) {
      console.error('Error accepting offer:', error);
      return { success: false, error: error.message };
    }
  }

  // Reject offer
  async rejectOffer(requestId: string, reason?: string): Promise<{ success: boolean; request?: MaterialsRequest; message?: string; error?: string }> {
    try {
      const response = await fetch(`${API_URL}/api/materials-requests/${requestId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason: reason || 'Nu specific' }),
      });

      const result = await response.json();
      return result;
    } catch (error: any) {
      console.error('Error rejecting offer:', error);
      return { success: false, error: error.message };
    }
  }

  // Delete request
  async deleteRequest(requestId: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await fetch(`${API_URL}/api/materials-requests/${requestId}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      return result;
    } catch (error: any) {
      console.error('Error deleting request:', error);
      return { success: false, error: error.message };
    }
  }

  // Get all pending requests (for Vindem-Ieftin dashboard - admin only)
  async getPendingRequests(): Promise<{ success: boolean; requests?: MaterialsRequest[]; count?: number; error?: string }> {
    try {
      const response = await fetch(`${API_URL}/api/materials-requests/pending/all`);
      const result = await response.json();
      return result;
    } catch (error: any) {
      console.error('Error fetching pending requests:', error);
      return { success: false, error: error.message };
    }
  }

  // Get statistics (admin only)
  async getStatistics(): Promise<{ success: boolean; statistics?: any; error?: string }> {
    try {
      const response = await fetch(`${API_URL}/api/materials-requests/statistics/all`);
      const result = await response.json();
      return result;
    } catch (error: any) {
      console.error('Error fetching statistics:', error);
      return { success: false, error: error.message };
    }
  }

  // Helper: Get status color
  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      pending: '#F59E0B',
      reviewing: '#8B5CF6',
      quoted: '#10B981',
      accepted: '#3B82F6',
      rejected: '#6B7280',
      completed: '#22C55E',
    };
    return colors[status] || colors.pending;
  }

  // Helper: Get status label
  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      pending: 'În așteptare',
      reviewing: 'În revizie',
      quoted: 'Ofertă primită',
      accepted: 'Acceptată',
      rejected: 'Respinsă',
      completed: 'Finalizată',
    };
    return labels[status] || 'Necunoscut';
  }

  // Helper: Check if request has active offer
  hasActiveOffer(request: MaterialsRequest): boolean {
    return request.status === 'quoted' && !!request.vindemIeftinOffer;
  }

  // Helper: Check if offer is expired
  isOfferExpired(request: MaterialsRequest): boolean {
    if (!request.vindemIeftinOffer) return false;
    return new Date(request.vindemIeftinOffer.validUntil) < new Date();
  }
}

export default new MaterialsRequestService();
