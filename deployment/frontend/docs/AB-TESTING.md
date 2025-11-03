# A/B Testing Configuration

This guide provides a comprehensive A/B testing setup for frontend applications with multiple testing frameworks and analysis capabilities.

## Table of Contents

1. [A/B Testing Framework](#ab-testing-framework)
2. [React A/B Testing Hook](#react-ab-testing-hook)
3. [Feature Flags Integration](#feature-flags-integration)
4. [Experiment Configuration](#experiment-configuration)
5. [Analytics Integration](#analytics-integration)
6. [Statistical Analysis](#statistical-analysis)
7. [Multi-variant Testing](#multi-variant-testing)

## A/B Testing Framework

### 1. Core A/B Testing Manager

```javascript
// src/lib/abTesting.ts
import { v4 as uuidv4 } from 'uuid';

interface ExperimentConfig {
  id: string;
  name: string;
  description: string;
  variants: Variant[];
  trafficAllocation: Record<string, number>;
  startDate?: Date;
  endDate?: Date;
  status: 'draft' | 'running' | 'paused' | 'completed';
  targetAudience?: {
    userTypes?: string[];
    devices?: string[];
    locations?: string[];
  };
}

interface Variant {
  id: string;
  name: string;
  description: string;
  config: Record<string, any>;
}

interface UserAssignment {
  userId: string;
  experimentId: string;
  variantId: string;
  assignedAt: Date;
}

class ABTestingManager {
  private experiments: Map<string, ExperimentConfig> = new Map();
  private assignments: Map<string, UserAssignment> = new Map();
  private analytics: any;

  constructor() {
    this.loadExperiments();
    this.generateUserId();
  }

  private generateUserId(): string {
    let userId = localStorage.getItem('ab_testing_user_id');
    if (!userId) {
      userId = uuidv4();
      localStorage.setItem('ab_testing_user_id', userId);
    }
    return userId;
  }

  public getUserId(): string {
    return this.generateUserId();
  }

  private loadExperiments() {
    // Load experiments from localStorage or API
    const stored = localStorage.getItem('ab_experiments');
    if (stored) {
      const experiments = JSON.parse(stored);
      experiments.forEach((exp: ExperimentConfig) => {
        this.experiments.set(exp.id, exp);
      });
    }
  }

  public registerExperiment(config: ExperimentConfig): void {
    this.experiments.set(config.id, config);
    this.persistExperiments();
  }

  public getVariant(experimentId: string): Variant | null {
    const experiment = this.experiments.get(experimentId);
    if (!experiment || experiment.status !== 'running') {
      return null;
    }

    // Check if user is already assigned
    const userId = this.getUserId();
    const assignmentKey = `${experimentId}_${userId}`;
    const existingAssignment = this.assignments.get(assignmentKey);
    
    if (existingAssignment) {
      return experiment.variants.find(v => v.id === existingAssignment.variantId) || null;
    }

    // Check if within date range
    if (experiment.startDate && new Date() < experiment.startDate) return null;
    if (experiment.endDate && new Date() > experiment.endDate) return null;

    // Check target audience
    if (!this.matchesTargetAudience(experiment)) return null;

    // Assign user to variant
    const variant = this.assignUserToVariant(experiment, userId);
    if (variant) {
      this.trackAssignment(experimentId, variant.id);
    }

    return variant;
  }

  private matchesTargetAudience(experiment: ExperimentConfig): boolean {
    if (!experiment.targetAudience) return true;

    // Check user type
    if (experiment.targetAudience.userTypes) {
      const userType = this.getCurrentUserType();
      if (!experiment.targetAudience.userTypes.includes(userType)) {
        return false;
      }
    }

    // Check device type
    if (experiment.targetAudience.devices) {
      const device = this.getCurrentDevice();
      if (!experiment.targetAudience.devices.includes(device)) {
        return false;
      }
    }

    // Check location
    if (experiment.targetAudience.locations) {
      const location = this.getCurrentLocation();
      if (location && !experiment.targetAudience.locations.includes(location)) {
        return false;
      }
    }

    return true;
  }

  private getCurrentUserType(): string {
    // Determine user type based on your user data
    return 'registered'; // or 'guest', 'premium', etc.
  }

  private getCurrentDevice(): string {
    const ua = navigator.userAgent;
    if (/tablet|ipad|playbook|silk/i.test(ua)) return 'tablet';
    if (/mobile|iphone|ipod|android|blackberry|opera|mini|windows\sce|palm|smartphone|iemobile/i.test(ua)) return 'mobile';
    return 'desktop';
  }

  private getCurrentLocation(): string | null {
    // You could use geolocation API or IP-based location
    return null;
  }

  private assignUserToVariant(experiment: ExperimentConfig, userId: string): Variant | null {
    const hash = this.hashUserId(userId);
    const percentage = (hash % 100) + 1;

    let cumulativePercentage = 0;
    for (const [variantId, allocation] of Object.entries(experiment.trafficAllocation)) {
      cumulativePercentage += allocation;
      if (percentage <= cumulativePercentage) {
        const variant = experiment.variants.find(v => v.id === variantId);
        if (variant) {
          const assignmentKey = `${experimentId}_${userId}`;
          this.assignments.set(assignmentKey, {
            userId,
            experimentId,
            variantId,
            assignedAt: new Date()
          });
          return variant;
        }
      }
    }

    // Default to control if no allocation matches
    return experiment.variants[0] || null;
  }

  private hashUserId(userId: string): number {
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      const char = userId.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  private trackAssignment(experimentId: string, variantId: string): void {
    const event = {
      type: 'experiment_assignment',
      experimentId,
      variantId,
      userId: this.getUserId(),
      timestamp: Date.now()
    };

    // Send to analytics
    if (this.analytics) {
      this.analytics.track('experiment_assignment', event);
    }

    // Store locally for analysis
    this.storeEvent(event);
  }

  public trackConversion(experimentId: string, variantId: string, conversionType: string, value?: number): void {
    const event = {
      type: 'experiment_conversion',
      experimentId,
      variantId,
      conversionType,
      value,
      userId: this.getUserId(),
      timestamp: Date.now()
    };

    // Send to analytics
    if (this.analytics) {
      this.analytics.track('experiment_conversion', event);
    }

    // Store locally for analysis
    this.storeEvent(event);
  }

  private storeEvent(event: any): void {
    const events = JSON.parse(localStorage.getItem('ab_events') || '[]');
    events.push(event);
    
    // Keep only last 1000 events
    if (events.length > 1000) {
      events.splice(0, events.length - 1000);
    }
    
    localStorage.setItem('ab_events', JSON.stringify(events));
  }

  private persistExperiments(): void {
    const experiments = Array.from(this.experiments.values());
    localStorage.setItem('ab_experiments', JSON.stringify(experiments));
  }

  public setAnalytics(analytics: any): void {
    this.analytics = analytics;
  }

  public getExperiments(): ExperimentConfig[] {
    return Array.from(this.experiments.values());
  }

  public getUserAssignments(): UserAssignment[] {
    return Array.from(this.assignments.values());
  }

  public getEvents(): any[] {
    return JSON.parse(localStorage.getItem('ab_events') || '[]');
  }

  public clearData(): void {
    this.assignments.clear();
    localStorage.removeItem('ab_events');
  }
}

export const abTestingManager = new ABTestingManager();
export type { ExperimentConfig, Variant, UserAssignment };
```

## React A/B Testing Hook

### 2. React Hook for A/B Testing

```javascript
// src/hooks/useABTest.ts
import { useState, useEffect } from 'react';
import { abTestingManager, Variant } from '@/lib/abTesting';

interface UseABTestResult {
  variant: Variant | null;
  isControl: boolean;
  trackConversion: (conversionType: string, value?: number) => void;
  isLoading: boolean;
}

export function useABTest(experimentId: string): UseABTestResult {
  const [variant, setVariant] = useState<Variant | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const assignedVariant = abTestingManager.getVariant(experimentId);
    setVariant(assignedVariant);
    setIsLoading(false);
  }, [experimentId]);

  const trackConversion = (conversionType: string, value?: number) => {
    if (variant) {
      abTestingManager.trackConversion(experimentId, variant.id, conversionType, value);
    }
  };

  const isControl = variant === null || variant.id === 'control';

  return {
    variant,
    isControl,
    trackConversion,
    isLoading
  };
}

// Higher-order component for component-level A/B testing
export function withABTest<P extends object>(
  experimentId: string,
  Component: React.ComponentType<P>,
  variants: {
    control: React.ComponentType<P>;
    test?: React.ComponentType<P>;
    [key: string]: React.ComponentType<P> | undefined;
  }
) {
  return function ABTestComponent(props: P) {
    const { variant } = useABTest(experimentId);
    
    if (!variant) {
      const ControlComponent = variants.control;
      return <ControlComponent {...props} />;
    }

    const TestComponent = variants[variant.id] || variants.control;
    return <TestComponent {...props} />;
  };
}
```

### 3. Component Usage Examples

```javascript
// Example 1: Simple A/B test component
function TestComponent() {
  const { variant, trackConversion } = useABTest('homepage-hero-test');

  const handleCTA = () => {
    trackConversion('cta_click', 1);
    // Handle CTA action
  };

  return (
    <div>
      {variant ? (
        <div>
          <h1>{variant.config.heading}</h1>
          <p>{variant.config.subheading}</p>
          <button onClick={handleCTA}>{variant.config.ctaText}</button>
        </div>
      ) : (
        <div>
          <h1>Welcome to Our App</h1>
          <p>Discover amazing features</p>
          <button onClick={handleCTA}>Get Started</button>
        </div>
      )}
    </div>
  );
}

// Example 2: Using HOC for different components
const TestComponent = withABTest(
  'navigation-test',
  OriginalNavigation,
  {
    control: OriginalNavigation,
    sidebar: SidebarNavigation,
    bottom: BottomNavigation,
    minimal: MinimalNavigation
  }
);

// Example 3: Conditional rendering based on variant
function PricingPage() {
  const { variant, trackConversion } = useABTest('pricing-layout-test');

  useEffect(() => {
    // Track page view
    trackConversion('page_view');
  }, []);

  if (variant?.id === 'cards') {
    return <CardLayout onPlanSelect={(plan) => trackConversion('plan_selected', plan.price)} />;
  } else if (variant?.id === 'table') {
    return <TableLayout onPlanSelect={(plan) => trackConversion('plan_selected', plan.price)} />;
  } else {
    return <ListLayout onPlanSelect={(plan) => trackConversion('plan_selected', plan.price)} />;
  }
}
```

## Feature Flags Integration

### 4. Feature Flag System

```javascript
// src/lib/featureFlags.ts
import { abTestingManager } from './abTesting';

interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  variants?: Record<string, any>;
  rolloutPercentage?: number;
  targetAudience?: {
    userTypes?: string[];
    devices?: string[];
  };
}

class FeatureFlagManager {
  private flags: Map<string, FeatureFlag> = new Map();

  constructor() {
    this.loadFlags();
  }

  private loadFlags() {
    const stored = localStorage.getItem('feature_flags');
    if (stored) {
      const flags = JSON.parse(stored);
      flags.forEach((flag: FeatureFlag) => {
        this.flags.set(flag.id, flag);
      });
    }
  }

  public isEnabled(flagId: string): boolean {
    const flag = this.flags.get(flagId);
    if (!flag) return false;

    if (!flag.enabled) return false;

    // Check rollout percentage
    if (flag.rolloutPercentage !== undefined) {
      const userId = abTestingManager.getUserId();
      const hash = this.hashUserId(userId);
      const percentage = (hash % 100) + 1;
      return percentage <= flag.rolloutPercentage;
    }

    return true;
  }

  public getVariant(flagId: string, variantName: string = 'default'): any {
    const flag = this.flags.get(flagId);
    if (!flag || !flag.variants) return null;

    return flag.variants[variantName] || flag.variants['default'] || null;
  }

  public getConfig(flagId: string): any {
    const flag = this.flags.get(flagId);
    if (!flag) return null;

    return flag.variants?.['default'] || null;
  }

  public registerFlag(flag: FeatureFlag): void {
    this.flags.set(flag.id, flag);
    this.persistFlags();
  }

  private hashUserId(userId: string): number {
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      const char = userId.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  private persistFlags(): void {
    const flags = Array.from(this.flags.values());
    localStorage.setItem('feature_flags', JSON.stringify(flags));
  }
}

export const featureFlagManager = new FeatureFlagManager();

// React hook for feature flags
export function useFeatureFlag(flagId: string): boolean {
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    setIsEnabled(featureFlagManager.isEnabled(flagId));
  }, [flagId]);

  return isEnabled;
}

export function useFeatureFlagVariant(flagId: string, variantName: string = 'default'): any {
  const [variant, setVariant] = useState(null);

  useEffect(() => {
    setVariant(featureFlagManager.getVariant(flagId, variantName));
  }, [flagId, variantName]);

  return variant;
}
```

## Experiment Configuration

### 5. Experiment Configurations

```javascript
// src/data/experiments.ts
import { ExperimentConfig } from '@/lib/abTesting';

export const experiments: ExperimentConfig[] = [
  {
    id: 'homepage-hero-test',
    name: 'Homepage Hero Section',
    description: 'Test different hero section layouts and messaging',
    variants: [
      {
        id: 'control',
        name: 'Control',
        description: 'Original hero section',
        config: {
          heading: 'Welcome to Our Platform',
          subheading: 'Build amazing applications with ease',
          ctaText: 'Get Started',
          backgroundColor: '#ffffff'
        }
      },
      {
        id: 'minimal',
        name: 'Minimal',
        description: 'Clean, minimal design',
        config: {
          heading: 'Build Better Apps',
          subheading: 'The simplest way to create applications',
          ctaText: 'Start Building',
          backgroundColor: '#f8f9fa'
        }
      },
      {
        id: 'bold',
        name: 'Bold',
        description: 'Bold, attention-grabbing design',
        config: {
          heading: 'Revolutionize Your Development',
          subheading: 'Powerful tools for modern developers',
          ctaText: 'Try Now',
          backgroundColor: '#1a1a1a',
          textColor: '#ffffff'
        }
      }
    ],
    trafficAllocation: {
      control: 50,
      minimal: 25,
      bold: 25
    },
    status: 'running',
    targetAudience: {
      devices: ['desktop', 'mobile']
    }
  },
  {
    id: 'pricing-page-layout',
    name: 'Pricing Page Layout',
    description: 'Test different pricing page layouts',
    variants: [
      {
        id: 'cards',
        name: 'Cards Layout',
        description: 'Card-based pricing display',
        config: {
          layout: 'cards',
          showPopularBadge: true,
          showAnnualDiscount: true
        }
      },
      {
        id: 'table',
        name: 'Table Layout',
        description: 'Table-based pricing display',
        config: {
          layout: 'table',
          showComparison: true,
          highlightBest: true
        }
      }
    ],
    trafficAllocation: {
      cards: 60,
      table: 40
    },
    status: 'running'
  },
  {
    id: 'checkout-flow',
    name: 'Checkout Flow Optimization',
    description: 'Test different checkout flows',
    variants: [
      {
        id: 'single-page',
        name: 'Single Page',
        description: 'All checkout steps on one page',
        config: {
          flowType: 'single-page',
          showProgress: false
        }
      },
      {
        id: 'multi-step',
        name: 'Multi-step',
        description: 'Traditional multi-step checkout',
        config: {
          flowType: 'multi-step',
          showProgress: true,
          steps: ['cart', 'shipping', 'payment', 'review']
        }
      }
    ],
    trafficAllocation: {
      'single-page': 50,
      'multi-step': 50
    },
    status: 'running',
    targetAudience: {
      userTypes: ['registered']
    }
  }
];
```

## Analytics Integration

### 6. Analytics Integration

```javascript
// src/utils/abAnalytics.ts
import { abTestingManager } from '@/lib/abTesting';

export class ABAnalytics {
  private gtag: any;

  constructor() {
    this.init();
  }

  private init() {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      this.gtag = (window as any).gtag;
    }
  }

  public trackAssignment(experimentId: string, variantId: string): void {
    if (this.gtag) {
      this.gtag('event', 'experiment_assignment', {
        experiment_id: experimentId,
        variant_id: variantId,
        event_category: 'A/B Testing'
      });
    }
  }

  public trackConversion(experimentId: string, variantId: string, conversionType: string, value?: number): void {
    if (this.gtag) {
      this.gtag('event', 'experiment_conversion', {
        experiment_id: experimentId,
        variant_id: variantId,
        conversion_type: conversionType,
        value: value,
        event_category: 'A/B Testing'
      });
    }
  }

  public trackEvent(eventName: string, parameters: any): void {
    if (this.gtag) {
      this.gtag('event', eventName, {
        ...parameters,
        event_category: 'A/B Testing'
      });
    }
  }
}

// Mixpanel integration
export class MixpanelABAnalytics {
  private mixpanel: any;

  constructor() {
    this.init();
  }

  private init() {
    if (typeof window !== 'undefined' && (window as any).mixpanel) {
      this.mixpanel = (window as any).mixpanel;
    }
  }

  public trackAssignment(experimentId: string, variantId: string): void {
    if (this.mixpanel) {
      this.mixpanel.track('Experiment Assignment', {
        experiment_id: experimentId,
        variant_id: variantId
      });
    }
  }

  public trackConversion(experimentId: string, variantId: string, conversionType: string, value?: number): void {
    if (this.mixpanel) {
      this.mixpanel.track('Experiment Conversion', {
        experiment_id: experimentId,
        variant_id: variantId,
        conversion_type: conversionType,
        value: value
      });
    }
  }
}

// Set up analytics
export const abAnalytics = new ABAnalytics();
export const mixpanelABAnalytics = new MixpanelABAnalytics();

// Connect to AB testing manager
abTestingManager.setAnalytics({
  track: (eventName: string, data: any) => {
    abAnalytics.trackEvent(eventName, data);
    mixpanelABAnalytics.trackEvent(eventName, data);
  }
});
```

## Statistical Analysis

### 7. Statistical Significance Calculator

```javascript
// src/utils/statistics.ts
export interface TestResult {
  variantId: string;
  visitors: number;
  conversions: number;
  conversionRate: number;
  confidenceInterval: [number, number];
  isSignificant: boolean;
  pValue: number;
}

export class StatisticalAnalyzer {
  // Calculate conversion rate
  public static calculateConversionRate(conversions: number, visitors: number): number {
    return visitors > 0 ? conversions / visitors : 0;
  }

  // Calculate confidence interval
  public static calculateConfidenceInterval(
    conversionRate: number,
    visitors: number,
    confidenceLevel: number = 0.95
  ): [number, number] {
    const zScore = this.getZScore(confidenceLevel);
    const standardError = Math.sqrt((conversionRate * (1 - conversionRate)) / visitors);
    const marginOfError = zScore * standardError;
    
    return [
      Math.max(0, conversionRate - marginOfError),
      Math.min(1, conversionRate + marginOfError)
    ];
  }

  // Calculate Z-score for given confidence level
  private static getZScore(confidenceLevel: number): number {
    const zScores: Record<number, number> = {
      0.90: 1.645,
      0.95: 1.96,
      0.99: 2.576
    };
    return zScores[confidenceLevel] || 1.96;
  }

  // Perform chi-square test for statistical significance
  public static calculateStatisticalSignificance(
    controlVisitors: number,
    controlConversions: number,
    variantVisitors: number,
    variantConversions: number
  ): { pValue: number; isSignificant: boolean; chiSquare: number } {
    // Create contingency table
    const table = [
      [controlConversions, controlVisitors - controlConversions],
      [variantConversions, variantVisitors - variantConversions]
    ];

    // Calculate chi-square statistic
    const chiSquare = this.calculateChiSquare(table);
    
    // Calculate p-value (approximation)
    const pValue = this.calculatePValue(chiSquare, 1);
    const isSignificant = pValue < 0.05;

    return { pValue, isSignificant, chiSquare };
  }

  private static calculateChiSquare(table: number[][]): number {
    const rowTotals = [table[0][0] + table[0][1], table[1][0] + table[1][1]];
    const colTotals = [table[0][0] + table[1][0], table[0][1] + table[1][1]];
    const total = rowTotals[0] + rowTotals[1];

    let chiSquare = 0;
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const expected = (rowTotals[i] * colTotals[j]) / total;
        if (expected > 0) {
          chiSquare += Math.pow(table[i][j] - expected, 2) / expected;
        }
      }
    }

    return chiSquare;
  }

  private static calculatePValue(chiSquare: number, degreesOfFreedom: number): number {
    // Simplified p-value calculation
    // In practice, you'd use a proper statistical library
    if (chiSquare > 10.828) return 0.001; // p < 0.001
    if (chiSquare > 6.635) return 0.01;   // p < 0.01
    if (chiSquare > 3.841) return 0.05;   // p < 0.05
    return 0.1; // p >= 0.05
  }

  // Calculate minimum sample size needed
  public static calculateMinimumSampleSize(
    baselineConversionRate: number,
    minimumDetectableEffect: number,
    significanceLevel: number = 0.05,
    power: number = 0.8
  ): number {
    const zAlpha = this.getZScore(1 - significanceLevel / 2);
    const zBeta = this.getZScore(power);
    
    const p1 = baselineConversionRate;
    const p2 = baselineConversionRate + minimumDetectableEffect;
    const pooledP = (p1 + p2) / 2;

    const numerator = Math.pow(
      zAlpha * Math.sqrt(2 * pooledP * (1 - pooledP)) +
      zBeta * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2)),
      2
    );

    const denominator = Math.pow(p2 - p1, 2);

    return Math.ceil(numerator / denominator);
  }

  // Analyze experiment results
  public static analyzeExperiment(
    control: { visitors: number; conversions: number },
    variants: Array<{ id: string; visitors: number; conversions: number }>
  ): TestResult[] {
    const results: TestResult[] = [];

    // Analyze control
    const controlRate = this.calculateConversionRate(control.conversions, control.visitors);
    results.push({
      variantId: 'control',
      visitors: control.visitors,
      conversions: control.conversions,
      conversionRate: controlRate,
      confidenceInterval: this.calculateConfidenceInterval(controlRate, control.visitors),
      isSignificant: false,
      pValue: 1
    });

    // Analyze variants
    variants.forEach(variant => {
      const variantRate = this.calculateConversionRate(variant.conversions, variant.visitors);
      const significance = this.calculateStatisticalSignificance(
        control.visitors,
        control.conversions,
        variant.visitors,
        variant.conversions
      );

      results.push({
        variantId: variant.id,
        visitors: variant.visitors,
        conversions: variant.conversions,
        conversionRate: variantRate,
        confidenceInterval: this.calculateConfidenceInterval(variantRate, variant.visitors),
        isSignificant: significance.isSignificant,
        pValue: significance.pValue
      });
    });

    return results;
  }
}
```

This comprehensive A/B testing framework provides everything needed to implement, track, and analyze experiments in your frontend application, with proper statistical validation and analytics integration.