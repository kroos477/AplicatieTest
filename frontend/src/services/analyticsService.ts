import { settingsService } from './settingsService';

/**
 * Analytics Service
 * Tracks user events and behaviors for product improvement
 * Can be extended with Firebase Analytics, Mixpanel, etc.
 */

interface AnalyticsEvent {
  name: string;
  properties?: Record<string, any>;
  timestamp: Date;
}

class AnalyticsService {
  private events: AnalyticsEvent[] = [];
  private sessionStart: Date = new Date();

  // Check if analytics are enabled
  private async isEnabled(): Promise<boolean> {
    const settings = settingsService.getAll();
    return settings.analytics;
  }

  // Track event
  async trackEvent(name: string, properties?: Record<string, any>): Promise<void> {
    if (!(await this.isEnabled())) {
      return;
    }

    const event: AnalyticsEvent = {
      name,
      properties: {
        ...properties,
        sessionDuration: Date.now() - this.sessionStart.getTime(),
      },
      timestamp: new Date(),
    };

    this.events.push(event);
    console.log('📊 Analytics Event:', event);

    // TODO: Send to analytics service (Firebase, Mixpanel, etc.)
  }

  // Screen view tracking
  async trackScreen(screenName: string, properties?: Record<string, any>): Promise<void> {
    await this.trackEvent('screen_view', {
      screen_name: screenName,
      ...properties,
    });
  }

  // User action tracking
  async trackAction(action: string, category: string, properties?: Record<string, any>): Promise<void> {
    await this.trackEvent('user_action', {
      action,
      category,
      ...properties,
    });
  }

  // Error tracking
  async trackError(error: Error, context?: string): Promise<void> {
    if (!(await this.isEnabled())) {
      return;
    }

    await this.trackEvent('error', {
      error_message: error.message,
      error_stack: error.stack,
      context,
    });

    console.error('📊 Analytics Error:', error);
  }

  // Timing tracking
  async trackTiming(category: string, variable: string, time: number): Promise<void> {
    await this.trackEvent('timing', {
      category,
      variable,
      time_ms: time,
    });
  }

  // User properties
  async setUserProperties(properties: Record<string, any>): Promise<void> {
    if (!(await this.isEnabled())) {
      return;
    }

    console.log('📊 User Properties:', properties);
    // TODO: Set user properties in analytics service
  }

  // Get all events (for debugging)
  getEvents(): AnalyticsEvent[] {
    return [...this.events];
  }

  // Clear events
  clearEvents(): void {
    this.events = [];
  }
}

export const analytics = new AnalyticsService();

// Convenience tracking functions
export const trackScreenView = (screenName: string, props?: Record<string, any>) => 
  analytics.trackScreen(screenName, props);

export const trackButtonClick = (buttonName: string, props?: Record<string, any>) =>
  analytics.trackAction('button_click', 'interaction', { button_name: buttonName, ...props });

export const trackProjectCreated = (projectType: string, props?: Record<string, any>) =>
  analytics.trackEvent('project_created', { project_type: projectType, ...props });

export const trackChatMessage = (messageType: 'user' | 'ai', props?: Record<string, any>) =>
  analytics.trackEvent('chat_message', { message_type: messageType, ...props });

export const trackMaterialsRequest = (requestType: string, props?: Record<string, any>) =>
  analytics.trackEvent('materials_request', { request_type: requestType, ...props });

export const trackBidReceived = (projectId: string, props?: Record<string, any>) =>
  analytics.trackEvent('bid_received', { project_id: projectId, ...props });

export const trackError = (error: Error, context?: string) =>
  analytics.trackError(error, context);

export default analytics;
