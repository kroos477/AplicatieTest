import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
  saveUserId: async (userId: string): Promise<void> => {
    try {
      await AsyncStorage.setItem('userId', userId);
    } catch (error) {
      console.error('Eroare salvare userId:', error);
    }
  },

  getUserId: async (): Promise<string> => {
    try {
      let userId = await AsyncStorage.getItem('userId');
      
      if (!userId) {
        userId = 'user-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
        await AsyncStorage.setItem('userId', userId);
        console.log('✅ UserId nou creat:', userId);
      } else {
        console.log('✅ UserId existent:', userId);
      }
      
      return userId;
    } catch (error) {
      console.error('Eroare obținere userId:', error);
      return 'user-default';
    }
  },

  clearUserId: async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem('userId');
      console.log('✅ UserId șters');
    } catch (error) {
      console.error('Eroare ștergere userId:', error);
    }
  },

  // Generic storage methods for persistence
  getItem: async (key: string): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.error(`Eroare citire ${key}:`, error);
      return null;
    }
  },

  setItem: async (key: string, value: string): Promise<void> => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      console.error(`Eroare salvare ${key}:`, error);
    }
  },

  removeItem: async (key: string): Promise<void> => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`Eroare ștergere ${key}:`, error);
    }
  }
};
