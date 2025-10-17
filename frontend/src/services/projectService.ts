import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 🔧 Schimbă cu IP-ul tău real!
const API_URL = 'http://172.20.10.2:3000/api';  // ⬅️ ACTUALIZEAZĂ!

console.log('📧 Project API_URL configurat:', API_URL);

interface ProjectData {
  title: string;
  description?: string;
  type: string;
  location: {
    city: string;
    county: string;
    address?: string;
    coordinates?: {
      lat?: number;
      lng?: number;
    };
  };
  budget?: {
    min?: number;
    max?: number;
    currency: string;
  };
  technical?: {
    area?: number;
    floors?: number;
    rooms?: number;
  };
  requirements?: string[];
  status?: string;
}

const getAuthHeader = async () => {
  // 🔧 FIX: Schimbat de la 'userToken' la 'token'
  const token = await AsyncStorage.getItem('token');  // ⬅️ CORECT!
  
  console.log('🔑 Token găsit:', token ? '✅ DA' : '❌ NU');
  console.log('🔑 Token length:', token?.length || 0);
  
  if (!token) {
    console.error('❌ EROARE: Nu există token de autentificare!');
    console.error('❌ Verifică dacă ești logat și token-ul a fost salvat corect.');
  }
  
  return {
    headers: {
      'Authorization': token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json'
    }
  };
};

export const projectService = {
  // Creează un proiect nou
  createProject: async (projectData: ProjectData) => {
    try {
      console.log('📤 ===== ÎNCEPUT CREARE PROIECT =====');
      console.log('📤 API URL:', API_URL);
      console.log('📤 Date proiect:', JSON.stringify(projectData, null, 2));
      
      const config = await getAuthHeader();
      console.log('🔐 Authorization header:', config.headers.Authorization ? '✅ Prezent' : '❌ Lipsă');
      
      if (!config.headers.Authorization || config.headers.Authorization === 'Bearer ') {
        throw new Error('Token de autentificare lipsă! Te rog reconectează-te.');
      }
      
      console.log('🚀 Trimit request...');
      
      const response = await axios.post(
        `${API_URL}/projects`,
        projectData,
        config
      );
      
      console.log('✅ ===== SUCCES CREARE PROIECT =====');
      console.log('✅ Response:', JSON.stringify(response.data, null, 2));
      
      return response.data;
      
    } catch (error: any) {
      console.error('❌ ===== EROARE CREARE PROIECT =====');
      
      if (error.response) {
        console.error('❌ Status Code:', error.response.status);
        console.error('❌ Status Text:', error.response.statusText);
        console.error('❌ Response Data:', JSON.stringify(error.response.data, null, 2));
        
        // Erori specifice
        if (error.response.status === 401) {
          throw 'Sesiune expirată. Te rog reconectează-te.';
        }
        
        throw error.response.data.error || `Eroare ${error.response.status}: ${error.response.statusText}`;
        
      } else if (error.request) {
        console.error('❌ Request trimis dar fără răspuns');
        console.error('❌ Verifică:');
        console.error('   1. Backend-ul rulează? (node index.js)');
        console.error('   2. IP-ul este corect?', API_URL);
        console.error('   3. Firewall-ul blochează?');
        
        throw 'Nu s-a putut conecta la server. Verifică dacă backend-ul rulează pe ' + API_URL;
        
      } else {
        console.error('❌ Eroare:', error.message);
        throw error.message || 'Eroare necunoscută';
      }
    }
  },

  // Creează proiect din conversație AI
  createProjectFromChat: async (conversationId: string) => {
    try {
      console.log('📤 Creare proiect din chat:', conversationId);
      
      const config = await getAuthHeader();
      
      const response = await axios.post(
        `${API_URL}/projects/from-chat`,
        { conversationId },
        config
      );
      
      console.log('✅ Proiect creat din chat:', response.data);
      return response.data;
      
    } catch (error: any) {
      console.error('❌ Eroare creare proiect din chat:', error);
      throw error.response?.data?.error || 'Eroare la crearea proiectului din chat';
    }
  },

  // Obține toate proiectele utilizatorului
  getUserProjects: async () => {
  try {
    console.log('📥 Obțin proiecte...');
    const config = await getAuthHeader();
    const response = await axios.get(`${API_URL}/projects`, config);
    
    // 🔧 FIX: Handle multiple response structures
    const projectsData = response.data.data 
      || response.data.projects 
      || response.data 
      || [];
    
    console.log('✅ Proiecte obținute:', projectsData.length);
    console.log('📋 Proiecte:', JSON.stringify(projectsData, null, 2));
    
    // Returnează format consistent
    return {
      success: true,
      data: Array.isArray(projectsData) ? projectsData : [],
      count: projectsData.length || 0
    };
    
  } catch (error: any) {
    console.error('❌ Eroare obținere proiecte:', error.message);
    
    if (error.response?.status === 401) {
      throw 'Sesiune expirată. Te rog reconectează-te.';
    }
    
    throw error.response?.data?.error || 'Eroare la obținerea proiectelor';
  }
},

  // Alias pentru compatibilitate
  getProjects: async () => {
    return projectService.getUserProjects();
  },

  // Obține un proiect specific
  getProject: async (projectId: string) => {
    try {
      console.log('🔄 Începere getProject pentru ID:', projectId);
      
      if (!projectId) {
        throw new Error('ID-ul proiectului este necesar');
      }

      const config = await getAuthHeader();
      
      if (!config.headers.Authorization || config.headers.Authorization === 'Bearer ') {
        throw new Error('Token de autentificare lipsă! Te rog reconectează-te.');
      }

      console.log('🌐 Trimit cerere GET către:', `${API_URL}/projects/${projectId}`);
      console.log('🔐 Headers:', JSON.stringify(config.headers, null, 2));

      const response = await axios.get(`${API_URL}/projects/${projectId}`, config);
      
      console.log('✅ Răspuns primit de la server:', JSON.stringify(response.data, null, 2));
      
      if (!response.data) {
        throw new Error('Nu s-au primit date de la server');
      }

      return response.data;
    } catch (error: any) {
      console.error('❌ ===== EROARE OBȚINERE PROIECT =====');
      console.error('❌ Error:', error);
      
      if (error.response) {
        console.error('❌ Status:', error.response.status);
        console.error('❌ Status Text:', error.response.statusText);
        console.error('❌ Response Data:', JSON.stringify(error.response.data, null, 2));
        
        if (error.response.status === 401) {
          throw new Error('Sesiune expirată. Te rog reconectează-te.');
        }
        if (error.response.status === 404) {
          throw new Error('Proiectul nu a fost găsit.');
        }
        
        throw new Error(error.response.data.error || `Eroare ${error.response.status}: ${error.response.statusText}`);
      } else if (error.request) {
        console.error('❌ Request trimis dar fără răspuns');
        console.error('❌ Request:', error.request);
        throw new Error('Nu s-a putut comunica cu serverul. Verifică conexiunea.');
      }
      
      throw error;
    }
  },

  // Actualizează un proiect
  updateProject: async (projectId: string, projectData: Partial<ProjectData>) => {
    try {
      const config = await getAuthHeader();
      const response = await axios.put(
        `${API_URL}/projects/${projectId}`,
        projectData,
        config
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare actualizare proiect:', error);
      throw error.response?.data?.error || 'Eroare la actualizarea proiectului';
    }
  },

  // Șterge un proiect
  deleteProject: async (projectId: string) => {
    try {
      const config = await getAuthHeader();
      const response = await axios.delete(`${API_URL}/projects/${projectId}`, config);
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare ștergere proiect:', error);
      throw error.response?.data?.error || 'Eroare la ștergerea proiectului';
    }
  },

  // Generează documente pentru proiect
  generateDocuments: async (projectId: string) => {
    try {
      const config = await getAuthHeader();
      const response = await axios.post(
        `${API_URL}/projects/${projectId}/documents`,
        {},
        config
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare generare documente:', error);
      throw error.response?.data?.error || 'Eroare la generarea documentelor';
    }
  },

  // Verifică statusul proiectului
  getProjectStatus: async (projectId: string) => {
    try {
      const config = await getAuthHeader();
      const response = await axios.get(
        `${API_URL}/projects/${projectId}/status`,
        config
      );
      // Backend returnează proiectul întreg
      const project = response.data.data || response.data;
      return {
        success: true,
        data: {
          progress: project.progress || 0,
          photos: project.photos || [],
          status: project.status || 'active'
        }
      };
    } catch (error: any) {
      console.error('❌ Eroare verificare status:', error);
      throw error.response?.data?.error || 'Eroare la verificarea statusului';
    }
  },

  // Obține documentele proiectului
  getProjectDocuments: async (projectId: string) => {
    try {
      const config = await getAuthHeader();
      const response = await axios.get(
        `${API_URL}/projects/${projectId}/documents`,
        config
      );
      // Backend returnează proiectul întreg
      const project = response.data.data || response.data;
      return {
        success: true,
        data: project.documents || []
      };
    } catch (error: any) {
      console.error('❌ Eroare obținere documente:', error);
      throw error.response?.data?.error || 'Eroare la obținerea documentelor';
    }
  },

  // Upload document pentru proiect
  uploadDocument: async (projectId: string, formData: FormData) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/projects/${projectId}/documents/upload`,
        formData,
        {
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'multipart/form-data',
          }
        }
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare upload document:', error);
      throw error.response?.data?.error || 'Eroare la upload-ul documentului';
    }
  },

  // Obține ofertele (bids) pentru proiect
  getProjectBids: async (projectId: string) => {
    try {
      const config = await getAuthHeader();
      const response = await axios.get(
        `${API_URL}/projects/${projectId}/bids`,
        config
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare obținere oferte:', error);
      throw error.response?.data?.error || 'Eroare la obținerea ofertelor';
    }
  },

  // Postează proiect pe marketplace
  postToMarketplace: async (projectId: string) => {
    try {
      const config = await getAuthHeader();
      const response = await axios.post(
        `${API_URL}/projects/${projectId}/marketplace`,
        {},
        config
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare postare marketplace:', error);
      throw error.response?.data?.error || 'Eroare la postarea pe marketplace';
    }
  },

  // Actualizează progresul proiectului
  updateProgress: async (projectId: string, progressData: any) => {
    try {
      const config = await getAuthHeader();
      const response = await axios.put(
        `${API_URL}/projects/${projectId}/progress`,
        progressData,
        config
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare actualizare progres:', error);
      throw error.response?.data?.error || 'Eroare la actualizarea progresului';
    }
  },

  // Monitorizare execuție
  uploadDailyPhoto: async (projectId: string, photo: FormData, metadata: any) => {
    try {
      const response = await axios.post(
        `${API_URL}/projects/${projectId}/photos/daily`,
        photo,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          params: { metadata }
        }
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la upload foto:', error);
      throw error.response?.data?.error || 'Eroare la upload-ul fotografiei';
    }
  },

  updateMilestone: async (projectId: string, milestoneId: string, status: string, evidence: any) => {
    try {
      const response = await axios.put(
        `${API_URL}/projects/${projectId}/milestones/${milestoneId}`,
        { status, evidence }
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la actualizare milestone:', error);
      throw error.response?.data?.error || 'Eroare la actualizarea milestone-ului';
    }
  },

  trackPayments: async (projectId: string) => {
    try {
      const response = await axios.get(`${API_URL}/projects/${projectId}/payments`);
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la verificare plăți:', error);
      throw error.response?.data?.error || 'Eroare la verificarea plăților';
    }
  },

  // Integrare ANCPI
  checkCadastralStatus: async (projectId: string) => {
    try {
      const response = await axios.get(`${API_URL}/projects/${projectId}/cadastral`);
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la verificare cadastru:', error);
      throw error.response?.data?.error || 'Eroare la verificarea cadastrului';
    }
  },

  submitCadastralDocuments: async (projectId: string, documents: FormData) => {
    try {
      const response = await axios.post(
        `${API_URL}/projects/${projectId}/cadastral/documents`,
        documents,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la trimitere documente cadastru:', error);
      throw error.response?.data?.error || 'Eroare la trimiterea documentelor cadastrale';
    }
  },

  // Integrare eGuv
  checkPermitStatus: async (projectId: string, permitId: string) => {
    try {
      const response = await axios.get(
        `${API_URL}/projects/${projectId}/permits/${permitId}`
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la verificare permis:', error);
      throw error.response?.data?.error || 'Eroare la verificarea permisului';
    }
  },

  submitPermitRequest: async (projectId: string, permitData: any) => {
    try {
      const response = await axios.post(
        `${API_URL}/projects/${projectId}/permits`,
        permitData
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la cerere permis:', error);
      throw error.response?.data?.error || 'Eroare la cererea permisului';
    }
  },

  // Documente avansate
  generateDTAC: async (projectId: string) => {
    try {
      const response = await axios.post(
        `${API_URL}/projects/${projectId}/documents/dtac`
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la generare DTAC:', error);
      throw error.response?.data?.error || 'Eroare la generarea DTAC';
    }
  },

  generateAvizRequest: async (projectId: string, avizType: string) => {
    try {
      const response = await axios.post(
        `${API_URL}/projects/${projectId}/documents/aviz`,
        { type: avizType }
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la generare cerere aviz:', error);
      throw error.response?.data?.error || 'Eroare la generarea cererii de aviz';
    }
  },

  validateDocument: async (projectId: string, documentId: string) => {
    try {
      const response = await axios.post(
        `${API_URL}/projects/${projectId}/documents/${documentId}/validate`
      );
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la validare document:', error);
      throw error.response?.data?.error || 'Eroare la validarea documentului';
    }
  },

  getDocumentTemplates: async () => {
    try {
      const response = await axios.get(`${API_URL}/projects/document-templates`);
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la obținere șabloane:', error);
      throw error.response?.data?.error || 'Eroare la obținerea șabloanelor';
    }
  }
};

export default projectService;
