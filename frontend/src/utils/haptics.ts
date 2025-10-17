import * as Haptics from 'expo-haptics';
import { settingsService } from '@/src/services/settingsService';

/**
 * Haptic Feedback Utility
 * Provides consistent haptic feedback throughout the app
 */

class HapticService {
  // Check if haptics are enabled in settings
  private async isEnabled(): Promise<boolean> {
    const settings = settingsService.getAll();
    return settings.hapticFeedback;
  }

  // Light impact - for subtle interactions (button taps, switches)
  async light(): Promise<void> {
    if (await this.isEnabled()) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }

  // Medium impact - for standard interactions (list selections)
  async medium(): Promise<void> {
    if (await this.isEnabled()) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }

  // Heavy impact - for important actions (confirmations, deletions)
  async heavy(): Promise<void> {
    if (await this.isEnabled()) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
  }

  // Success feedback - for successful operations
  async success(): Promise<void> {
    if (await this.isEnabled()) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }

  // Warning feedback - for warnings or cautions
  async warning(): Promise<void> {
    if (await this.isEnabled()) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
  }

  // Error feedback - for errors or failures
  async error(): Promise<void> {
    if (await this.isEnabled()) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }

  // Selection feedback - for picker/selector changes
  async selection(): Promise<void> {
    if (await this.isEnabled()) {
      await Haptics.selectionAsync();
    }
  }

  // Custom pattern - for unique interactions
  async pattern(pattern: number[]): Promise<void> {
    if (await this.isEnabled()) {
      for (const duration of pattern) {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        await new Promise(resolve => setTimeout(resolve, duration));
      }
    }
  }
}

export const haptics = new HapticService();

// Convenience exports for common patterns
export const HapticPatterns = {
  // Button tap
  tap: () => haptics.light(),
  
  // Long press
  longPress: () => haptics.medium(),
  
  // Toggle switch
  toggle: () => haptics.selection(),
  
  // Pull to refresh
  refresh: () => haptics.medium(),
  
  // Drag start
  dragStart: () => haptics.medium(),
  
  // Drag end
  dragEnd: () => haptics.light(),
  
  // Modal open
  modalOpen: () => haptics.light(),
  
  // Modal close
  modalClose: () => haptics.light(),
  
  // Navigation
  navigate: () => haptics.light(),
  
  // Form submit success
  submitSuccess: () => haptics.success(),
  
  // Form submit error
  submitError: () => haptics.error(),
  
  // Delete action
  delete: () => haptics.heavy(),
  
  // Undo action
  undo: () => haptics.medium(),
  
  // Notification received
  notification: () => haptics.pattern([50, 100, 50]),
};

export default haptics;
