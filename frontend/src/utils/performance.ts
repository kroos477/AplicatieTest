/**
 * Performance Monitoring Utilities
 * Tracks app performance metrics and user experience
 */

interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  category: 'render' | 'network' | 'interaction' | 'memory' | 'custom';
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private observers: PerformanceObserver[] = [];
  private renderStartTime: number = 0;

  constructor() {
    this.initializeObservers();
  }

  private initializeObservers() {
    // Web Vitals-like performance monitoring
    if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
      try {
        // Monitor Largest Contentful Paint (LCP)
        const lcpObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            this.recordMetric('lcp', (entry as any).startTime, 'render');
          }
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        this.observers.push(lcpObserver);

        // Monitor First Input Delay (FID)
        const fidObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            this.recordMetric('fid', (entry as any).processingStart - entry.startTime, 'interaction');
          }
        });
        fidObserver.observe({ entryTypes: ['first-input'] });
        this.observers.push(fidObserver);

        // Monitor Cumulative Layout Shift (CLS)
        const clsObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!(entry as any).hadRecentInput) {
              this.recordMetric('cls', (entry as any).value, 'render');
            }
          }
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
        this.observers.push(clsObserver);

      } catch (error) {
        console.warn('Performance monitoring not fully available:', error);
      }
    }
  }

  /**
   * Record custom performance metric
   */
  recordMetric(name: string, value: number, category: PerformanceMetric['category'] = 'custom') {
    const metric: PerformanceMetric = {
      name,
      value,
      timestamp: Date.now(),
      category,
    };

    this.metrics.push(metric);
    console.log(`📊 Performance: ${name} = ${value}ms (${category})`);

    // Keep only last 100 metrics
    if (this.metrics.length > 100) {
      this.metrics = this.metrics.slice(-100);
    }
  }

  /**
   * Start render timing
   */
  startRenderTiming(): void {
    this.renderStartTime = performance.now();
  }

  /**
   * End render timing
   */
  endRenderTiming(componentName: string): void {
    if (this.renderStartTime > 0) {
      const renderTime = performance.now() - this.renderStartTime;
      this.recordMetric(`render_${componentName}`, renderTime, 'render');
      this.renderStartTime = 0;
    }
  }

  /**
   * Time async operation
   */
  async timeAsync<T>(
    name: string,
    operation: () => Promise<T>,
    category: PerformanceMetric['category'] = 'custom'
  ): Promise<T> {
    const startTime = performance.now();
    try {
      const result = await operation();
      const duration = performance.now() - startTime;
      this.recordMetric(`${name}_success`, duration, category);
      return result;
    } catch (error) {
      const duration = performance.now() - startTime;
      this.recordMetric(`${name}_error`, duration, category);
      throw error;
    }
  }

  /**
   * Get performance summary
   */
  getSummary() {
    const summary = {
      totalMetrics: this.metrics.length,
      categories: {} as Record<string, { count: number; avg: number; min: number; max: number }>,
      recentMetrics: this.metrics.slice(-10),
    };

    // Group by category
    this.metrics.forEach(metric => {
      if (!summary.categories[metric.category]) {
        summary.categories[metric.category] = { count: 0, avg: 0, min: Infinity, max: 0 };
      }

      const cat = summary.categories[metric.category];
      cat.count++;
      cat.avg += metric.value;
      cat.min = Math.min(cat.min, metric.value);
      cat.max = Math.max(cat.max, metric.value);
    });

    // Calculate averages
    Object.keys(summary.categories).forEach(category => {
      const cat = summary.categories[category];
      cat.avg = cat.avg / cat.count;
    });

    return summary;
  }

  /**
   * Get metrics by category
   */
  getMetricsByCategory(category: PerformanceMetric['category']): PerformanceMetric[] {
    return this.metrics.filter(m => m.category === category);
  }

  /**
   * Clear all metrics
   */
  clearMetrics(): void {
    this.metrics = [];
  }

  /**
   * Export metrics for debugging
   */
  exportMetrics(): any {
    return {
      metrics: this.metrics,
      summary: this.getSummary(),
      timestamp: new Date().toISOString(),
    };
  }
}

export const performanceMonitor = new PerformanceMonitor();

// Convenience functions
export const startRenderTiming = () => performanceMonitor.startRenderTiming();
export const endRenderTiming = (component: string) => performanceMonitor.endRenderTiming(component);

export const timeAsync = <T>(name: string, operation: () => Promise<T>, category?: PerformanceMetric['category']) =>
  performanceMonitor.timeAsync(name, operation, category);

export const recordMetric = (name: string, value: number, category?: PerformanceMetric['category']) =>
  performanceMonitor.recordMetric(name, value, category);

export const getPerformanceSummary = () => performanceMonitor.getSummary();

export default performanceMonitor;
