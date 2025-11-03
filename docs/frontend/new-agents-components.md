# Frontend Component API References

## Overview

This document provides comprehensive API references for frontend components that interact with the STOCKON AI Platform agents. These components are built using React, TypeScript, and modern frontend practices.

## Component Architecture

All frontend components follow these patterns:
- **TypeScript**: Strict typing for all props and state
- **React Hooks**: Modern functional components with hooks
- **Error Boundaries**: Comprehensive error handling
- **Loading States**: User-friendly loading indicators
- **Accessibility**: WCAG 2.1 AA compliance
- **Responsive Design**: Mobile-first approach

## Core Hooks

### 1. useAgent

```typescript
import { useAgent } from '@/hooks/useAgent';

interface UseAgentOptions {
    agentId: string;
    initialData?: any;
    autoFetch?: boolean;
}

interface AgentResponse<T = any> {
    data: T | null;
    loading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
    callAgent: (data: any) => Promise<T>;
}

// Usage
const { data, loading, error, refetch, callAgent } = useAgent({
    agentId: 'agent-13-risk-score',
    autoFetch: true
});
```

**Component Implementation**:
```typescript
function useAgent<T = any>({
    agentId,
    initialData,
    autoFetch = true
}: UseAgentOptions): AgentResponse<T> {
    const [data, setData] = useState<T | null>(initialData || null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const callAgent = async (requestData: any): Promise<T> => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`/functions/v1/${agentId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getAuthToken()}`
                },
                body: JSON.stringify(requestData)
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const result = await response.json();
            
            if (result.error) {
                throw new Error(result.error.message);
            }

            setData(result.data);
            return result.data;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown error';
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const refetch = async () => {
        if (autoFetch) {
            await callAgent({});
        }
    };

    useEffect(() => {
        if (autoFetch) {
            refetch();
        }
    }, [agentId]);

    return { data, loading, error, refetch, callAgent };
}
```

### 2. useAgentList

```typescript
import { useAgentList } from '@/hooks/useAgentList';

interface UseAgentListOptions {
    category?: string;
    status?: 'active' | 'inactive' | 'maintenance';
    search?: string;
    page?: number;
    limit?: number;
}

interface AgentListResponse {
    agents: Agent[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
    loading: boolean;
    error: string | null;
}

// Usage
const { agents, pagination, loading, error } = useAgentList({
    category: 'financial',
    status: 'active'
});
```

### 3. useAgentPortfolio

```typescript
import { useAgentPortfolio } from '@/hooks/useAgentPortfolio';

interface PortfolioData {
    totalValue: number;
    holdings: AgentHolding[];
    performance: PerformanceMetrics;
    recommendations: InvestmentRecommendation[];
}

interface UseAgentPortfolioOptions {
    userId?: string;
    autoRefresh?: boolean;
    refreshInterval?: number;
}

// Usage
const { portfolio, loading, error, refresh } = useAgentPortfolio({
    refreshInterval: 30000 // Refresh every 30 seconds
});
```

## Agent Components

### AgentCard

```typescript
import { AgentCard } from '@/components/agents/AgentCard';

interface AgentCardProps {
    agent: Agent;
    onClick?: (agent: Agent) => void;
    onInvest?: (agent: Agent) => void;
    showMetrics?: boolean;
    compact?: boolean;
}

// Usage
<AgentCard 
    agent={selectedAgent}
    onClick={(agent) => setSelectedAgent(agent)}
    onInvest={(agent) => handleInvestment(agent)}
    showMetrics={true}
    compact={false}
/>
```

**Component Implementation**:
```typescript
import React from 'react';
import { Agent } from '@/types/agent';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MetricCard } from '@/components/agents/MetricCard';

interface AgentCardProps {
    agent: Agent;
    onClick?: (agent: Agent) => void;
    onInvest?: (agent: Agent) => void;
    showMetrics?: boolean;
    compact?: boolean;
}

export const AgentCard: React.FC<AgentCardProps> = ({
    agent,
    onClick,
    onInvest,
    showMetrics = true,
    compact = false
}) => {
    const handleClick = () => {
        onClick?.(agent);
    };

    const handleInvest = (e: React.MouseEvent) => {
        e.stopPropagation();
        onInvest?.(agent);
    };

    return (
        <Card 
            className={`cursor-pointer transition-all hover:shadow-lg ${
                compact ? 'p-4' : 'p-6'
            }`}
            onClick={handleClick}
        >
            <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-sm">
                                {agent.agent_name.charAt(0)}
                            </span>
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg">{agent.agent_name}</h3>
                            <p className="text-sm text-gray-600">{agent.category}</p>
                        </div>
                    </div>
                    <Badge variant={agent.status === 'active' ? 'default' : 'secondary'}>
                        {agent.status}
                    </Badge>
                </div>
            </CardHeader>

            <CardContent>
                <p className="text-gray-700 mb-4">{agent.description}</p>
                
                {showMetrics && (
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <MetricCard
                            label="Performance"
                            value={`${agent.performance_metrics?.score || 0}%`}
                            trend={agent.performance_metrics?.trend}
                        />
                        <MetricCard
                            label="Users"
                            value={agent.performance_metrics?.users || 0}
                            format="number"
                        />
                    </div>
                )}

                <div className="flex space-x-2">
                    <Button variant="outline" size="sm" onClick={handleClick}>
                        View Details
                    </Button>
                    <Button size="sm" onClick={handleInvest}>
                        Invest
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};
```

### AgentDetail

```typescript
import { AgentDetail } from '@/components/agents/AgentDetail';

interface AgentDetailProps {
    agentId: string;
    onBack?: () => void;
    onInvest?: (agent: Agent) => void;
}

// Usage
<AgentDetail 
    agentId="agent-13-risk-score"
    onBack={() => navigate(-1)}
    onInvest={(agent) => handleInvestment(agent)}
/>
```

**Component Implementation**:
```typescript
import React from 'react';
import { useAgent } from '@/hooks/useAgent';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, ArrowLeft, TrendingUp, Users, DollarSign } from 'lucide-react';

interface AgentDetailProps {
    agentId: string;
    onBack?: () => void;
    onInvest?: (agent: any) => void;
}

export const AgentDetail: React.FC<AgentDetailProps> = ({
    agentId,
    onBack,
    onInvest
}) => {
    const { data: agent, loading, error, callAgent } = useAgent({
        agentId,
        autoFetch: true
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-96">
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="ml-2">Loading agent details...</span>
            </div>
        );
    }

    if (error) {
        return (
            <Alert variant="destructive">
                <AlertDescription>Error loading agent: {error}</AlertDescription>
            </Alert>
        );
    }

    if (!agent) {
        return (
            <Alert>
                <AlertDescription>Agent not found</AlertDescription>
            </Alert>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center space-x-4">
                <Button variant="outline" size="sm" onClick={onBack}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                </Button>
                <h1 className="text-3xl font-bold">{agent.agent_name}</h1>
                <Badge variant={agent.status === 'active' ? 'default' : 'secondary'}>
                    {agent.status}
                </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Performance Score</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {agent.performance_metrics?.score || 0}%
                        </div>
                        <p className="text-xs text-muted-foreground">
                            +2.5% from last month
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {agent.performance_metrics?.users || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            +12% from last month
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            ${agent.performance_metrics?.revenue || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Monthly recurring
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="performance">Performance</TabsTrigger>
                    <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
                    <TabsTrigger value="invest">Invest</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Description</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-gray-700">{agent.description}</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Configuration</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto">
                                {JSON.stringify(agent.configuration, null, 2)}
                            </pre>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="performance" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Performance Metrics</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <h4 className="font-semibold">Success Rate</h4>
                                    <p className="text-2xl">{agent.performance_metrics?.success_rate || 0}%</p>
                                </div>
                                <div>
                                    <h4 className="font-semibold">Response Time</h4>
                                    <p className="text-2xl">{agent.performance_metrics?.response_time || 0}ms</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="invest" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Investment Opportunity</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <h4 className="font-semibold">Current Valuation</h4>
                                <p className="text-2xl">${agent.investment?.valuation || 0}</p>
                            </div>
                            <div>
                                <h4 className="font-semibold">Token Price</h4>
                                <p className="text-2xl">{agent.investment?.token_price || 0} STOCK</p>
                            </div>
                            <Button 
                                className="w-full" 
                                size="lg"
                                onClick={() => onInvest?.(agent)}
                            >
                                Invest Now
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};
```

### RiskAssessmentComponent

```typescript
import { RiskAssessmentComponent } from '@/components/agents/RiskAssessmentComponent';

interface RiskAssessmentProps {
    ideaText: string;
    targetIndustry: string;
    projectName?: string;
    onComplete?: (result: RiskAssessmentResult) => void;
}

// Usage
<RiskAssessmentComponent
    ideaText={project.idea}
    targetIndustry={project.industry}
    projectName={project.name}
    onComplete={(result) => setRiskAssessment(result)}
/>
```

### PortfolioManager

```typescript
import { PortfolioManager } from '@/components/agents/PortfolioManager';

interface PortfolioManagerProps {
    userId?: string;
    onRebalance?: (recommendations: RebalanceRecommendation[]) => void;
    showAnalytics?: boolean;
}

// Usage
<PortfolioManager
    userId={currentUser.id}
    onRebalance={(recs) => handleRebalance(recs)}
    showAnalytics={true}
/>
```

## Form Components

### AgentConfigurationForm

```typescript
import { AgentConfigurationForm } from '@/components/agents/AgentConfigurationForm';

interface AgentConfigurationFormProps {
    agentId: string;
    initialConfig?: Record<string, any>;
    onSubmit: (config: Record<string, any>) => Promise<void>;
    onCancel?: () => void;
}

// Usage
<AgentConfigurationForm
    agentId="agent-13-risk-score"
    initialConfig={agent.configuration}
    onSubmit={async (config) => {
        await updateAgentConfiguration(agent.id, config);
        toast.success('Configuration updated successfully');
    }}
    onCancel={() => setShowConfig(false)}
/>
```

**Component Implementation**:
```typescript
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

interface ConfigField {
    key: string;
    label: string;
    type: 'text' | 'number' | 'boolean' | 'select' | 'textarea';
    options?: string[];
    required?: boolean;
    description?: string;
}

interface AgentConfigurationFormProps {
    agentId: string;
    initialConfig?: Record<string, any>;
    onSubmit: (config: Record<string, any>) => Promise<void>;
    onCancel?: () => void;
}

const CONFIG_FIELDS: ConfigField[] = [
    {
        key: 'risk_tolerance',
        label: 'Risk Tolerance',
        type: 'select',
        options: ['low', 'medium', 'high'],
        required: true,
        description: 'Maximum risk level for assessments'
    },
    {
        key: 'min_confidence_score',
        label: 'Minimum Confidence Score',
        type: 'number',
        required: true,
        description: 'Minimum confidence level for recommendations'
    },
    {
        key: 'enable_notifications',
        label: 'Enable Notifications',
        type: 'boolean',
        description: 'Send notifications for important updates'
    },
    {
        key: 'custom_instructions',
        label: 'Custom Instructions',
        type: 'textarea',
        description: 'Additional instructions for the agent'
    }
];

export const AgentConfigurationForm: React.FC<AgentConfigurationFormProps> = ({
    agentId,
    initialConfig = {},
    onSubmit,
    onCancel
}) => {
    const [config, setConfig] = useState<Record<string, any>>(initialConfig);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        try {
            // Validate required fields
            const newErrors: Record<string, string> = {};
            for (const field of CONFIG_FIELDS) {
                if (field.required && !config[field.key]) {
                    newErrors[field.key] = `${field.label} is required`;
                }
            }

            if (Object.keys(newErrors).length > 0) {
                setErrors(newErrors);
                return;
            }

            await onSubmit(config);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (key: string, value: any) => {
        setConfig(prev => ({ ...prev, [key]: value }));
        
        // Clear error when user starts typing
        if (errors[key]) {
            setErrors(prev => ({ ...prev, [key]: '' }));
        }
    };

    const renderField = (field: ConfigField) => {
        const value = config[field.key] || '';
        const error = errors[field.key];

        switch (field.type) {
            case 'text':
                return (
                    <div key={field.key} className="space-y-2">
                        <Label htmlFor={field.key}>{field.label}</Label>
                        <Input
                            id={field.key}
                            value={value}
                            onChange={(e) => handleInputChange(field.key, e.target.value)}
                            className={error ? 'border-red-500' : ''}
                        />
                        {error && <p className="text-sm text-red-500">{error}</p>}
                        {field.description && (
                            <p className="text-sm text-gray-600">{field.description}</p>
                        )}
                    </div>
                );

            case 'number':
                return (
                    <div key={field.key} className="space-y-2">
                        <Label htmlFor={field.key}>{field.label}</Label>
                        <Input
                            id={field.key}
                            type="number"
                            value={value}
                            onChange={(e) => handleInputChange(field.key, parseFloat(e.target.value))}
                            className={error ? 'border-red-500' : ''}
                        />
                        {error && <p className="text-sm text-red-500">{error}</p>}
                        {field.description && (
                            <p className="text-sm text-gray-600">{field.description}</p>
                        )}
                    </div>
                );

            case 'boolean':
                return (
                    <div key={field.key} className="space-y-2">
                        <Label htmlFor={field.key}>{field.label}</Label>
                        <input
                            id={field.key}
                            type="checkbox"
                            checked={value}
                            onChange={(e) => handleInputChange(field.key, e.target.checked)}
                            className="rounded"
                        />
                        {error && <p className="text-sm text-red-500">{error}</p>}
                        {field.description && (
                            <p className="text-sm text-gray-600">{field.description}</p>
                        )}
                    </div>
                );

            case 'select':
                return (
                    <div key={field.key} className="space-y-2">
                        <Label htmlFor={field.key}>{field.label}</Label>
                        <Select
                            value={value}
                            onValueChange={(newValue) => handleInputChange(field.key, newValue)}
                        >
                            <SelectTrigger className={error ? 'border-red-500' : ''}>
                                <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
                            </SelectTrigger>
                            <SelectContent>
                                {field.options?.map((option) => (
                                    <SelectItem key={option} value={option}>
                                        {option.charAt(0).toUpperCase() + option.slice(1)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {error && <p className="text-sm text-red-500">{error}</p>}
                        {field.description && (
                            <p className="text-sm text-gray-600">{field.description}</p>
                        )}
                    </div>
                );

            case 'textarea':
                return (
                    <div key={field.key} className="space-y-2">
                        <Label htmlFor={field.key}>{field.label}</Label>
                        <Textarea
                            id={field.key}
                            value={value}
                            onChange={(e) => handleInputChange(field.key, e.target.value)}
                            className={error ? 'border-red-500' : ''}
                            rows={4}
                        />
                        {error && <p className="text-sm text-red-500">{error}</p>}
                        {field.description && (
                            <p className="text-sm text-gray-600">{field.description}</p>
                        )}
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Configure Agent</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    {CONFIG_FIELDS.map(renderField)}

                    <div className="flex space-x-4">
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Configuration
                        </Button>
                        <Button type="button" variant="outline" onClick={onCancel}>
                            Cancel
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
};
```

## Analytics Components

### AgentPerformanceChart

```typescript
import { AgentPerformanceChart } from '@/components/agents/AgentPerformanceChart';

interface AgentPerformanceChartProps {
    agentId: string;
    timeRange: 'day' | 'week' | 'month' | 'year';
    metrics: ('performance' | 'users' | 'revenue' | 'error_rate')[];
}

// Usage
<AgentPerformanceChart
    agentId="agent-13-risk-score"
    timeRange="month"
    metrics={['performance', 'users', 'revenue']}
/>
```

### PortfolioAnalytics

```typescript
import { PortfolioAnalytics } from '@/components/agents/PortfolioAnalytics';

interface PortfolioAnalyticsProps {
    portfolioId: string;
    showComparison?: boolean;
    timeframe?: '1M' | '3M' | '6M' | '1Y' | 'ALL';
}

// Usage
<PortfolioAnalytics
    portfolioId={userPortfolio.id}
    showComparison={true}
    timeframe="6M"
/>
```

## Utility Components

### LoadingSpinner

```typescript
import { LoadingSpinner } from '@/components/ui/loading-spinner';

// Usage
<LoadingSpinner size="lg" message="Processing your request..." />
```

### ErrorBoundary

```typescript
import { ErrorBoundary } from '@/components/ui/error-boundary';

// Usage
<ErrorBoundary
    fallback={<div>Something went wrong. Please try again.</div>}
    onError={(error) => logError(error)}
>
    <YourComponent />
</ErrorBoundary>
```

### AgentStatusBadge

```typescript
import { AgentStatusBadge } from '@/components/agents/AgentStatusBadge';

// Usage
<AgentStatusBadge status={agent.status} />
```

## Type Definitions

### Agent Types

```typescript
// types/agent.ts
export interface Agent {
    id: string;
    agent_name: string;
    agent_type: string;
    status: 'active' | 'inactive' | 'maintenance';
    description: string;
    category: string;
    loop_assignment: string;
    owner_id: string;
    configuration: Record<string, any>;
    metadata: Record<string, any>;
    performance_metrics: AgentPerformanceMetrics;
    deployment_info: Record<string, any>;
    created_at: string;
    updated_at: string;
}

export interface AgentPerformanceMetrics {
    score: number;
    users: number;
    revenue: number;
    success_rate: number;
    response_time: number;
    uptime: number;
    trend?: 'up' | 'down' | 'stable';
}

export interface AgentHolding {
    agent_id: string;
    quantity: number;
    purchase_price: number;
    current_value: number;
    performance: number;
}

export interface RiskAssessmentResult {
    risk_score: number;
    risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
    risk_factors: string[];
    analysis: {
        high_risk_matches: number;
        low_risk_matches: number;
        industry_adjustment: number;
        project_name: string;
    };
}

export interface InvestmentRecommendation {
    id: string;
    type: 'buy' | 'sell' | 'hold' | 'rebalance';
    agent_id: string;
    reasoning: string;
    expected_return: number;
    confidence_score: number;
    risk_level: string;
}
```

## Event Handling

### Agent Event Listeners

```typescript
import { useAgentEvents } from '@/hooks/useAgentEvents';

interface AgentEventHandlers {
    onRiskAssessmentComplete?: (result: RiskAssessmentResult) => void;
    onInvestmentMade?: (investment: InvestmentResult) => void;
    onAgentError?: (error: AgentError) => void;
}

// Usage
useAgentEvents({
    agentId: 'agent-13-risk-score',
    onRiskAssessmentComplete: (result) => {
        toast.success('Risk assessment completed');
        setRiskScore(result.risk_score);
    },
    onAgentError: (error) => {
        toast.error(`Agent error: ${error.message}`);
    }
});
```

## Error Handling Patterns

### Component Error States

```typescript
// components/ui/error-state.tsx
import React from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

interface ErrorStateProps {
    title?: string;
    message: string;
    onRetry?: () => void;
    onContactSupport?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
    title = 'Something went wrong',
    message,
    onRetry,
    onContactSupport
}) => {
    return (
        <Alert variant="destructive" className="max-w-md mx-auto">
            <AlertTriangle className="h-4 w-4" />
            <div className="space-y-2">
                <h3 className="font-semibold">{title}</h3>
                <AlertDescription>{message}</AlertDescription>
                <div className="flex space-x-2">
                    {onRetry && (
                        <Button size="sm" variant="outline" onClick={onRetry}>
                            Try Again
                        </Button>
                    )}
                    {onContactSupport && (
                        <Button size="sm" variant="outline" onClick={onContactSupport}>
                            Contact Support
                        </Button>
                    )}
                </div>
            </div>
        </Alert>
    );
};
```

## Responsive Design

### Breakpoints and Utilities

```typescript
// tailwind.config.js
module.exports = {
    theme: {
        screens: {
            'xs': '475px',
            'sm': '640px',
            'md': '768px',
            'lg': '1024px',
            'xl': '1280px',
            '2xl': '1536px',
        }
    }
}
```

### Responsive Agent Cards

```typescript
// Responsive grid for agent cards
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
    {agents.map(agent => (
        <AgentCard key={agent.id} agent={agent} />
    ))}
</div>
```

## Accessibility

### ARIA Labels and Roles

```typescript
// Accessible agent card with proper ARIA labels
<div 
    role="button"
    tabIndex={0}
    aria-label={`View details for ${agent.agent_name}`}
    aria-describedby={`agent-${agent.id}-description`}
    className="focus:outline-none focus:ring-2 focus:ring-blue-500"
    onClick={() => handleAgentClick(agent)}
    onKeyDown={(e) => e.key === 'Enter' && handleAgentClick(agent)}
>
    <div id={`agent-${agent.id}-description`} className="sr-only">
        {agent.description}
    </div>
    {/* Agent card content */}
</div>
```

---

**Last Updated**: November 3, 2025  
**Version**: 1.0.0  
**Authors**: STOCKON Development Team
