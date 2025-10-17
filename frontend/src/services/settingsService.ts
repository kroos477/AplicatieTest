import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AppSettings {
  // Display
  darkMode: boolean;
  language: 'ro' | 'en';
  
  // Notifications
  notifications: {
    enabled: boolean;
    projectUpdates: boolean;
    bidsReceived: boolean;
    materialsPrices: boolean;
    messages: boolean;
    marketing: boolean;
  };
  
  // Preferences
  autoSaveProjects: boolean;
  showOnboarding: boolean;
  hapticFeedback: boolean;
  
  // Privacy
  analytics: boolean;
  crashReports: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  darkMode: false,
  language: 'ro',
  notifications: {
    enabled: true,
    projectUpdates: true,
    bidsReceived: true,
    materialsPrices: true,
    messages: true,
    marketing: false,
  },
  autoSaveProjects: true,
  showOnboarding: true,
  hapticFeedback: true,
  analytics: true,
  crashReports: true,
};

class SettingsService {
  private settings: AppSettings = DEFAULT_SETTINGS;
  private listeners: Array<(settings: AppSettings) => void> = [];

  // Initialize settings
  async initialize(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('appSettings');
      if (stored) {
        this.settings = { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
        console.log('✅ Settings loaded:', this.settings);
      } else {
        await this.save();
        console.log('✅ Default settings initialized');
      }
    } catch (error) {
      console.error('❌ Error loading settings:', error);
      this.settings = DEFAULT_SETTINGS;
    }
  }

  // Get all settings
  getAll(): AppSettings {
    return { ...this.settings };
  }

  // Get specific setting
  get<K extends keyof AppSettings>(key: K): AppSettings[K] {
    return this.settings[key];
  }

  // Update settings
  async update(updates: Partial<AppSettings>): Promise<void> {
    this.settings = { ...this.settings, ...updates };
    await this.save();
    this.notifyListeners();
  }

  // Update nested notification setting
  async updateNotification(key: keyof AppSettings['notifications'], value: boolean): Promise<void> {
    this.settings.notifications[key] = value;
    await this.save();
    this.notifyListeners();
  }

  // Save to storage
  private async save(): Promise<void> {
    try {
      await AsyncStorage.setItem('appSettings', JSON.stringify(this.settings));
      console.log('✅ Settings saved');
    } catch (error) {
      console.error('❌ Error saving settings:', error);
    }
  }

  // Reset to defaults
  async reset(): Promise<void> {
    this.settings = { ...DEFAULT_SETTINGS };
    await this.save();
    this.notifyListeners();
    console.log('✅ Settings reset to defaults');
  }

  // Subscribe to changes
  subscribe(listener: (settings: AppSettings) => void): () => void {
    this.listeners.push(listener);
    
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // Notify all listeners
  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.settings));
  }

  // Check if onboarding should be shown
  shouldShowOnboarding(): boolean {
    return this.settings.showOnboarding;
  }

  // Mark onboarding as completed
  async completeOnboarding(): Promise<void> {
    await this.update({ showOnboarding: false });
  }

  // Toggle dark mode
  async toggleDarkMode(): Promise<void> {
    await this.update({ darkMode: !this.settings.darkMode });
  }

  // Toggle haptic feedback
  async toggleHapticFeedback(): Promise<void> {
    await this.update({ hapticFeedback: !this.settings.hapticFeedback });
  }
}

export const settingsService = new SettingsService();
export default settingsService;
