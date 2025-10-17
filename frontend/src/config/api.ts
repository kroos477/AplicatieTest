import axios from 'axios';

// IMPORTANT: Schimbă cu IP-ul computerului tău
// Windows: ipconfig (IPv4 Address)
// Mac: ifconfig | grep "inet "
export const API_URL = 'http://172.20.10.2:3000'; // <-- SCHIMBĂ AICI
const API_ENDPOINT = `${API_URL}/api`;

interface SendMessageResponse {
  success: boolean;
  conversationId: string;
  response: string;
  messageCount?: number;
  extractedData?: {
    hasEnoughData: boolean;
    confidence: 'high' | 'medium' | 'low';
    project?: any;
    nextQuestions?: string[];
    suggestions?: string[];
  };
}

interface ConversationsResponse {
  success: boolean;
  conversations: any[];
}

interface RegenerateResponse {
  success: boolean;
  response: string;
}

export const chatAPI = {
  sendMessage: async (
    userId: string, 
    message: string, 
    conversationId: string | null = null
  ): Promise<SendMessageResponse> => {
    try {
      console.log('📤 Trimit mesaj:', message);
      
      const response = await axios.post(`${API_ENDPOINT}/chat/send`, {
        userId,
        message,
        conversationId
      }, {
        timeout: 60000, // Crescut la 60s pentru mesaje lungi
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ Răspuns primit');
      return response.data;
      
    } catch (error: any) {
      console.error('❌ Eroare API:', error.message);
      
      if (error.code === 'ECONNABORTED') {
        throw new Error('Request timeout - backend-ul e prea lent');
      }
      if (error.code === 'ECONNREFUSED' || error.message?.includes('Network Error')) {
        throw new Error('Nu pot conecta la backend. Verifică:\n1. Backend-ul rulează?\n2. IP-ul e corect?\n3. Ești pe aceeași rețea?');
      }
      
      throw error;
    }
  },

  regenerateResponse: async (conversationId: string): Promise<RegenerateResponse> => {
    try {
      console.log('🔄 Regenerez răspuns pentru:', conversationId);
      
      const response = await axios.post(`${API_ENDPOINT}/chat/regenerate`, {
        conversationId
      }, {
        timeout: 60000, // Crescut la 60s
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare regenerare:', error.message);
      throw error;
    }
  },

  addReaction: async (conversationId: string, messageIndex: number, reaction: string): Promise<{ success: boolean }> => {
    try {
      const response = await axios.post(`${API_ENDPOINT}/chat/reaction`, {
        conversationId,
        messageIndex,
        reaction
      });

      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare reaction:', error.message);
      throw error;
    }
  },

  getConversations: async (userId: string): Promise<ConversationsResponse> => {
    try {
      const response = await axios.get(`${API_ENDPOINT}/chat/conversations/${userId}`);
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare conversații:', error.message);
      throw error;
    }
  }
};

// Wizard API
export const wizardAPI = {
  analyzeIdea: async (userId: string, input: string, inputType: 'text' | 'voice' | 'photo' = 'text') => {
    try {
      const response = await axios.post(`${API_URL}/wizard/analyze-idea`, {
        userId,
        input,
        inputType
      });
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare analyze idea:', error.message);
      throw error;
    }
  },

  createFromIdea: async (userId: string, projectData: any, conversationId?: string) => {
    try {
      const response = await axios.post(`${API_URL}/wizard/create-from-idea`, {
        userId,
        projectData,
        conversationId
      });
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare create project:', error.message);
      throw error;
    }
  },

  getWizardStatus: async (projectId: string, userId: string) => {
    try {
      const response = await axios.get(`${API_URL}/wizard/status/${projectId}`, {
        params: { userId }
      });
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare wizard status:', error.message);
      throw error;
    }
  }
};
