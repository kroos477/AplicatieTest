import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  _id: string;
  email: string;
  profile: {
    firstName: string;
    lastName: string;
    avatar?: string;
    companyName?: string;
  };
  userType: 'individual' | 'company';
  onboarding: {
    completed: boolean;
    currentStep: number;
  };
  subscription: {
    type: string;
    credits: number;
  };
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isGuest: boolean; // NOU
  
  setUser: (user: User, token: string) => Promise<void>;
  setGuestMode: () => void; // NOU
  logout: () => Promise<void>;
  loadAuth: () => Promise<void>;
  updateUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
  isGuest: false,
  
  setUser: async (user, token) => {
    await AsyncStorage.setItem('token', token);
    await AsyncStorage.setItem('user', JSON.stringify(user));
    set({ user, token, isAuthenticated: true, isGuest: false });
  },
  
  setGuestMode: () => {
    set({ 
      isGuest: true, 
      isAuthenticated: false, 
      isLoading: false,
      user: null,
      token: null 
    });
  },
  
  logout: async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    await AsyncStorage.removeItem('guestMode');
    set({ user: null, token: null, isAuthenticated: false, isGuest: false });
  },
  
  loadAuth: async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      const guestMode = await AsyncStorage.getItem('guestMode');
      
      if (token && userStr) {
        const user = JSON.parse(userStr);
        set({ user, token, isAuthenticated: true, isLoading: false });
      } else if (guestMode === 'true') {
        set({ isGuest: true, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Load auth error:', error);
      set({ isLoading: false });
    }
  },
  
  updateUser: (user) => {
    AsyncStorage.setItem('user', JSON.stringify(user));
    set({ user });
  },
}));