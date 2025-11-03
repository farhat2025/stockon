// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import jsPDF from 'jspdf';

interface IdeaValidation {
  validation_id: string;
  agent_idea_id: string;
  viability_score: number;
  validation_status: string;
  market_research_data: any;
  risk_assessment: any;
  roi_projection: any;
  validated_at: string;
}

interface AgentIdea {
  id: string;
  name: string;
  category: string;
  description: string;
  target_market: string;
  pricing_model: any;
}

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6'];

const AIIdeaValidator: React.FC = () => {
  const [ideas, setIdeas] = useState<AgentIdea[]>([]);
  const [selectedIdea, setSelectedIdea] = useState<string>('');
  const [validation, setValidation] = useState<IdeaValidation | null>(null);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'market' | 'risk' | 'roi'>('overview');

  // New idea submission form
  const [newIdea, setNewIdea] = useState({
    name: '',
    category: 'Productivity',
    description: '',
    target_market: '',
    pricing_model: { price: 29, type: 'subscription' }
  });

  useEffect(() => {
    fetchIdeas();
  }, []);

  const fetchIdeas = async () => {
    try {
      const { data, error } = await supabase
        .from('agent_ideas')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setIdeas(data || []);
    } catch (error) {
      console.error('Error fetching ideas:', error);
    }
  };

  const submitNewIdea = async () => {
    if (!newIdea.name || !newIdea.description) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('agent_ideas')
        .insert([newIdea])
        .select();

      if (error) throw error;

      alert('Idea submitted successfully!');
      setNewIdea({
        name: '',
        category: 'Productivity',
        description: '',
        target_market: '',
        pricing_model: { price: 29, type: 'subscription' }
      });
      await fetchIdeas();
    } catch (error) {
      console.error('Error submitting idea:', error);
      alert('Failed to submit idea');
    }
    setLoading(false);
  };

  const validateIdea = async () => {
    if (!selectedIdea) {
      alert('Please select an idea to validate');
      return;
    }

    setValidating(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-idea-validator', {
        body: {
          action: 'validate_idea',
          agentIdeaId: selectedIdea
        }
      });

      if (error) throw error;

      // Fetch the validation record
      const { data: validationData, error: validationError } = await supabase
        .from('idea_validations')
        .select('*')
        .eq('agent_idea_id', selectedIdea)
        .order('validated_at', { ascending: false })
        .limit(1)
        .single();

      if (validationError) throw validationError;
      setValidation(validationData);
    } catch (error) {
      console.error('Error validating idea:', error);
      alert('Validation failed. Please try again.');
    }
    setValidating(false);
  };

  const loadExistingValidation = async (ideaId: string) => {
    try {
      const { data, error } = await supabase
        .from('idea_validations')
        .select('*')
        .eq('agent_idea_id', ideaId)
        .order('validated_at', { ascending: false })
        .limit(1)
        .single();

      if (error) {
        setValidation(null);
        return;
      }
      setValidation(data);
    } catch (error) {
      console.error('Error loading validation:', error);
      setValidation(null);
    }
  };

  const handleIdeaSelect = (ideaId: string) => {
    setSelectedIdea(ideaId);
    loadExistingValidation(ideaId);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-blue-100';
    if (score >= 40) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getRiskColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const exportValidationReport = () => {
    if (!validation) return;

    const idea = ideas.find(i => i.id === validation.agent_idea_id);
    if (!idea) return;

    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    let currentY = 20;

    // Helper function to add text with word wrapping
    const addText = (text: string, x: number, y: number, maxWidth: number, fontSize = 12, isBold = false) => {
      pdf.setFontSize(fontSize);
      if (isBold) pdf.setFont('helvetica', 'bold');
      else pdf.setFont('helvetica', 'normal');
      
      const lines = pdf.splitTextToSize(text, maxWidth);
      lines.forEach((line: string, index: number) => {
        pdf.text(line, x, y + (index * fontSize * 0.3));
      });
      return y + (lines.length * fontSize * 0.3);
    };

    // Header
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('AI Agent Validation Report', pageWidth / 2, currentY, { align: 'center' });
    currentY += 20;

    // Divider
    pdf.setLineWidth(0.5);
    pdf.line(20, currentY, pageWidth - 20, currentY);
    currentY += 15;

    // Basic Information
    currentY = addText('VALIDATION SUMMARY', 20, currentY, pageWidth - 40, 16, true);
    currentY += 10;

    currentY = addText(`Validation ID: ${validation.validation_id}`, 20, currentY, pageWidth - 40);
    currentY += 8;
    currentY = addText(`Agent Idea: ${idea.name}`, 20, currentY, pageWidth - 40);
    currentY += 8;
    currentY = addText(`Category: ${idea.category}`, 20, currentY, pageWidth - 40);
    currentY += 8;
    currentY = addText(`Viability Score: ${validation.viability_score}/100`, 20, currentY, pageWidth - 40);
    currentY += 8;
    currentY = addText(`Status: ${validation.validation_status}`, 20, currentY, pageWidth - 40);
    currentY += 8;
    currentY = addText(`Validated: ${new Date(validation.validated_at).toLocaleString()}`, 20, currentY, pageWidth - 40);
    currentY += 20;

    // Market Research Section
    currentY = addText('MARKET RESEARCH', 20, currentY, pageWidth - 40, 16, true);
    currentY += 10;

    const marketData = validation.market_research_data;
    if (marketData) {
      currentY = addText(`Market Size: ${marketData.market_size || 'Not analyzed'}`, 20, currentY, pageWidth - 40);
      currentY += 8;
      currentY = addText(`Competition Level: ${marketData.competition_level || 'Not analyzed'}`, 20, currentY, pageWidth - 40);
      currentY += 8;
      currentY = addText(`Market Demand: ${marketData.market_demand || 'Not analyzed'}`, 20, currentY, pageWidth - 40);
      currentY += 8;
      if (marketData.competitor_analysis) {
        currentY = addText(`Key Competitors: ${marketData.competitor_analysis.join(', ')}`, 20, currentY, pageWidth - 40);
      }
      currentY += 20;
    }

    // Risk Assessment Section
    currentY = addText('RISK ASSESSMENT', 20, currentY, pageWidth - 40, 16, true);
    currentY += 10;

    const riskData = validation.risk_assessment;
    if (riskData) {
      if (riskData.technical_risk) {
        currentY = addText(`Technical Risk: ${riskData.technical_risk.level || 'Not assessed'} (Score: ${riskData.technical_risk.score || 0})`, 20, currentY, pageWidth - 40);
        currentY += 8;
      }
      if (riskData.market_risk) {
        currentY = addText(`Market Risk: ${riskData.market_risk.level || 'Not assessed'} (Score: ${riskData.market_risk.score || 0})`, 20, currentY, pageWidth - 40);
        currentY += 8;
      }
      if (riskData.competition_risk) {
        currentY = addText(`Competition Risk: ${riskData.competition_risk.level || 'Not assessed'} (Score: ${riskData.competition_risk.score || 0})`, 20, currentY, pageWidth - 40);
        currentY += 8;
      }
      currentY += 10;
    }

    // ROI Projection Section
    currentY = addText('ROI PROJECTION', 20, currentY, pageWidth - 40, 16, true);
    currentY += 10;

    const roiData = validation.roi_projection;
    if (roiData) {
      if (roiData.revenue_potential) {
        currentY = addText(`Monthly Revenue Potential: ${roiData.revenue_potential.monthly || 'Not calculated'}`, 20, currentY, pageWidth - 40);
        currentY += 8;
        currentY = addText(`Yearly Revenue Potential: ${roiData.revenue_potential.yearly || 'Not calculated'}`, 20, currentY, pageWidth - 40);
        currentY += 8;
      }
      
      if (roiData.roi_metrics) {
        currentY = addText(`ROI Percentage: ${roiData.roi_metrics.roi_percentage || 'Not calculated'}`, 20, currentY, pageWidth - 40);
        currentY += 8;
        currentY = addText(`Payback Period: ${roiData.roi_metrics.payback_period || 'Not calculated'}`, 20, currentY, pageWidth - 40);
        currentY += 8;
      }

      if (roiData.timeline) {
        currentY = addText(`MVP Timeline: ${roiData.timeline.mvp || 'Not specified'}`, 20, currentY, pageWidth - 40);
        currentY += 8;
        currentY = addText(`Launch Timeline: ${roiData.timeline.launch || 'Not specified'}`, 20, currentY, pageWidth - 40);
        currentY += 8;
        currentY = addText(`Profitability Timeline: ${roiData.timeline.profitability || 'Not specified'}`, 20, currentY, pageWidth - 40);
        currentY += 8;
      }
      currentY += 15;
    }

    // Recommendations
    currentY = addText('RECOMMENDATIONS', 20, currentY, pageWidth - 40, 16, true);
    currentY += 10;

    let recommendation = '';
    if (validation.viability_score >= 80) {
      recommendation = 'High Viability: Proceed with immediate development. This agent idea has strong market potential.';
    } else if (validation.viability_score >= 60) {
      recommendation = 'Medium Viability: Consider development with modifications to address identified risks.';
    } else if (validation.viability_score >= 40) {
      recommendation = 'Low Viability: Significant improvements needed before proceeding. Consider pivot or major revisions.';
    } else {
      recommendation = 'Very Low Viability: Not recommended for development. Consider alternative approaches.';
    }

    currentY = addText(recommendation, 20, currentY, pageWidth - 40, 12);
    currentY += 20;

    // Footer
    pdf.setFontSize(10);
    pdf.setTextColor(100);
    pdf.text(`Generated on: ${new Date().toLocaleString()}`, 20, pageHeight - 15);
    pdf.text('STOCKON AI Agent Platform', pageWidth - 20, pageHeight - 15, { align: 'right' });

    // Save PDF
    pdf.save(`validation-report-${validation.validation_id}.pdf`);
  };

  // Prepare chart data
  const prepareRiskRadarData = () => {
    if (!validation?.risk_assessment) return [];
    
    return [
      {
        category: 'Technical',
        score: validation.risk_assessment.technical_risk?.score || 0
      },
      {
        category: 'Market',
        score: validation.risk_assessment.market_risk?.score || 0
      },
      {
        category: 'Competition',
        score: validation.risk_assessment.competition_risk?.score || 0
      }
    ];
  };

  const prepareROITimelineData = () => {
    if (!validation?.roi_projection) return [];

    const revenue = validation.roi_projection.revenue_potential;
    return [
      { period: 'Month 1', revenue: parseFloat(revenue?.monthly?.replace(/[^0-9.]/g, '') || '0') / 12 },
      { period: 'Year 1', revenue: parseFloat(revenue?.yearly?.replace(/[^0-9.]/g, '') || '0') },
      { period: 'Year 3', revenue: parseFloat(revenue?.year_3?.replace(/[^0-9.]/g, '') || '0') }
    ];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 rounded-lg shadow text-white">
        <h2 className="text-2xl font-bold mb-2">🤖 AI-Powered Idea Validator</h2>
        <p className="text-purple-100">
          Comprehensive validation with market research, risk assessment, and ROI projections
        </p>
      </div>

      {/* Idea Submission Form */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">💡 Submit New Idea</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Idea Name *</label>
            <input
              type="text"
              value={newIdea.name}
              onChange={(e) => setNewIdea({ ...newIdea, name: e.target.value })}
              className="w-full p-2 border rounded"
              placeholder="e.g., AI Email Assistant"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select
              value={newIdea.category}
              onChange={(e) => setNewIdea({ ...newIdea, category: e.target.value })}
              className="w-full p-2 border rounded"
            >
              <option>Productivity</option>
              <option>Marketing</option>
              <option>Sales</option>
              <option>Customer Support</option>
              <option>Data Analysis</option>
              <option>Content Creation</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">Description *</label>
            <textarea
              value={newIdea.description}
              onChange={(e) => setNewIdea({ ...newIdea, description: e.target.value })}
              className="w-full p-2 border rounded"
              rows={3}
              placeholder="Describe your AI agent idea and its value proposition..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Target Market</label>
            <input
              type="text"
              value={newIdea.target_market}
              onChange={(e) => setNewIdea({ ...newIdea, target_market: e.target.value })}
              className="w-full p-2 border rounded"
              placeholder="e.g., Small businesses"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Monthly Price ($)</label>
            <input
              type="number"
              value={newIdea.pricing_model.price}
              onChange={(e) => setNewIdea({
                ...newIdea,
                pricing_model: { ...newIdea.pricing_model, price: parseFloat(e.target.value) }
              })}
              className="w-full p-2 border rounded"
            />
          </div>
        </div>
        <button
          onClick={submitNewIdea}
          disabled={loading}
          className="mt-4 bg-purple-600 text-white px-6 py-2 rounded hover:bg-purple-700 disabled:opacity-50"
        >
          {loading ? 'Submitting...' : 'Submit Idea'}
        </button>
      </div>

      {/* Validation Section */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">🔍 Validate Idea</h3>
        <div className="flex space-x-4 mb-4">
          <select
            value={selectedIdea}
            onChange={(e) => handleIdeaSelect(e.target.value)}
            className="flex-1 p-2 border rounded"
          >
            <option value="">Select an idea to validate...</option>
            {ideas.map((idea) => (
              <option key={idea.id} value={idea.id}>
                {idea.name} - {idea.category}
              </option>
            ))}
          </select>
          <button
            onClick={validateIdea}
            disabled={validating || !selectedIdea}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {validating ? 'Validating...' : 'Run Validation'}
          </button>
        </div>

        {validating && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Running comprehensive validation...</p>
            <p className="text-sm text-gray-500">Market research • Risk assessment • ROI projection</p>
          </div>
        )}
      </div>

      {/* Validation Results */}
      {validation && !validating && (
        <>
          {/* Score Overview */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">📊 Validation Results</h3>
              <button
                onClick={exportValidationReport}
                className="text-sm bg-blue-100 px-4 py-2 rounded hover:bg-blue-200 font-medium"
              >
                📄 Export PDF Report
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className={`p-6 rounded-lg ${getScoreBgColor(validation.viability_score)}`}>
                <p className="text-sm font-medium text-gray-600">Viability Score</p>
                <p className={`text-4xl font-bold ${getScoreColor(validation.viability_score)}`}>
                  {validation.viability_score.toFixed(0)}/100
                </p>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      validation.viability_score >= 80 ? 'bg-green-600' :
                      validation.viability_score >= 60 ? 'bg-blue-600' :
                      validation.viability_score >= 40 ? 'bg-yellow-600' : 'bg-red-600'
                    }`}
                    style={{ width: `${validation.viability_score}%` }}
                  />
                </div>
              </div>

              <div className="p-6 rounded-lg bg-blue-50">
                <p className="text-sm font-medium text-gray-600">Market Size</p>
                <p className="text-3xl font-bold text-blue-600">
                  {validation.market_research_data?.market_size || 'N/A'}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {(validation.market_research_data?.target_audience_size || 0).toLocaleString()} potential customers
                </p>
              </div>

              <div className="p-6 rounded-lg bg-green-50">
                <p className="text-sm font-medium text-gray-600">Projected ROI</p>
                <p className="text-3xl font-bold text-green-600">
                  {validation.roi_projection?.roi_metrics?.roi_percentage || 'N/A'}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Payback: {validation.roi_projection?.roi_metrics?.payback_period || 'N/A'}
                </p>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b mb-4">
              <div className="flex space-x-4">
                {['overview', 'market', 'risk', 'roi'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`px-4 py-2 font-medium capitalize ${
                      activeTab === tab
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="border rounded p-4">
                    <h4 className="font-semibold mb-2">🎯 Key Highlights</h4>
                    <ul className="space-y-2 text-sm">
                      <li>✅ Market Size: {validation.market_research_data?.market_size}</li>
                      <li>✅ Competition: {validation.market_research_data?.competitors?.length || 0} competitors</li>
                      <li>✅ Overall Risk: {validation.risk_assessment?.overall_risk_score}/100</li>
                      <li>✅ Break-even: {validation.roi_projection?.roi_metrics?.break_even}</li>
                    </ul>
                  </div>
                  <div className="border rounded p-4">
                    <h4 className="font-semibold mb-2">📈 Market Trends</h4>
                    <ul className="space-y-2 text-sm">
                      {(validation.market_research_data?.market_trends || []).map((trend: string, idx: number) => (
                        <li key={idx}>• {trend}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'market' && validation.market_research_data && (
              <div className="space-y-4">
                <div className="border rounded p-4">
                  <h4 className="font-semibold mb-3">🔍 Market Research</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Market Size</p>
                      <p className="text-xl font-bold">{validation.market_research_data.market_size}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Target Audience</p>
                      <p className="text-xl font-bold">
                        {validation.market_research_data.target_audience_size?.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Barriers to Entry</p>
                      <p className="text-xl font-bold capitalize">
                        {validation.market_research_data.barriers_to_entry}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Market Maturity</p>
                      <p className="text-xl font-bold capitalize">
                        {validation.market_research_data.market_maturity}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border rounded p-4">
                  <h4 className="font-semibold mb-3">💰 Pricing Research</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Avg Competitor Price</p>
                      <p className="text-2xl font-bold text-gray-700">
                        ${validation.market_research_data.pricing_research?.avg_competitor_price}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Recommended Price</p>
                      <p className="text-2xl font-bold text-green-600">
                        ${validation.market_research_data.pricing_research?.recommended_price}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Strategy</p>
                      <p className="text-sm font-medium">
                        {validation.market_research_data.pricing_research?.pricing_strategy}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border rounded p-4">
                  <h4 className="font-semibold mb-3">🏢 Competitors</h4>
                  <div className="space-y-2">
                    {(validation.market_research_data.competitors || []).map((competitor: string, idx: number) => (
                      <div key={idx} className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
                        <span className="text-2xl">🎯</span>
                        <span>{competitor}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 p-3 bg-blue-50 rounded">
                    <p className="text-sm font-medium text-blue-900">Competitive Advantage:</p>
                    <p className="text-sm text-blue-700">{validation.market_research_data.competitive_advantage}</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'risk' && validation.risk_assessment && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  {['technical_risk', 'market_risk', 'competition_risk'].map((riskType) => {
                    const risk = validation.risk_assessment[riskType];
                    if (!risk) return null;
                    
                    return (
                      <div key={riskType} className="border rounded p-4">
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-semibold capitalize">{riskType.replace('_', ' ')}</h4>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getRiskColor(risk.level)}`}>
                            {risk.level}
                          </span>
                        </div>
                        <div className="mb-3">
                          <div className="text-3xl font-bold text-gray-700">{risk.score}/100</div>
                          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                risk.score >= 75 ? 'bg-green-500' :
                                risk.score >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${risk.score}%` }}
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-gray-600">Risk Factors:</p>
                          {(risk.factors || []).map((factor: string, idx: number) => (
                            <p key={idx} className="text-xs text-gray-700">• {factor}</p>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border rounded p-4">
                  <h4 className="font-semibold mb-4">Risk Assessment Radar</h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={prepareRiskRadarData()}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="category" />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} />
                      <Radar name="Risk Score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="border rounded p-4 bg-yellow-50">
                  <h4 className="font-semibold mb-2">🛡️ Mitigation Strategies</h4>
                  <ul className="space-y-2">
                    {(validation.risk_assessment.mitigation_strategies || []).map((strategy: string, idx: number) => (
                      <li key={idx} className="text-sm">✓ {strategy}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'roi' && validation.roi_projection && (
              <div className="space-y-4">
                <div className="border rounded p-4">
                  <h4 className="font-semibold mb-4">💵 Revenue Projections</h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={prepareROITimelineData()}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="period" />
                      <YAxis />
                      <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                      <Bar dataKey="revenue" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="border rounded p-4">
                    <h4 className="font-semibold mb-3">💰 Revenue Potential</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Monthly:</span>
                        <span className="font-bold">{validation.roi_projection.revenue_potential?.monthly}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Yearly:</span>
                        <span className="font-bold">{validation.roi_projection.revenue_potential?.yearly}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Year 3:</span>
                        <span className="font-bold text-green-600">{validation.roi_projection.revenue_potential?.year_3}</span>
                      </div>
                    </div>
                  </div>

                  <div className="border rounded p-4">
                    <h4 className="font-semibold mb-3">💸 Cost Estimates</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Development:</span>
                        <span className="font-bold">{validation.roi_projection.cost_estimates?.development}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Monthly Ops:</span>
                        <span className="font-bold">{validation.roi_projection.cost_estimates?.monthly_ops}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Marketing:</span>
                        <span className="font-bold">{validation.roi_projection.cost_estimates?.marketing}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border rounded p-4 bg-green-50">
                  <h4 className="font-semibold mb-3">📊 ROI Metrics</h4>
                  <div className="grid grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">ROI</p>
                      <p className="text-2xl font-bold text-green-600">
                        {validation.roi_projection.roi_metrics?.roi_percentage}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Payback Period</p>
                      <p className="text-xl font-bold">
                        {validation.roi_projection.roi_metrics?.payback_period}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Break-even</p>
                      <p className="text-xl font-bold">
                        {validation.roi_projection.roi_metrics?.break_even}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">LTV:CAC</p>
                      <p className="text-xl font-bold">
                        {validation.roi_projection.roi_metrics?.ltv_cac_ratio}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border rounded p-4">
                  <h4 className="font-semibold mb-3">⏱️ Timeline</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-3 bg-blue-50 rounded">
                      <p className="text-sm text-gray-600">MVP</p>
                      <p className="text-xl font-bold">{validation.roi_projection.timeline?.mvp}</p>
                    </div>
                    <div className="text-center p-3 bg-blue-50 rounded">
                      <p className="text-sm text-gray-600">Launch</p>
                      <p className="text-xl font-bold">{validation.roi_projection.timeline?.launch}</p>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded">
                      <p className="text-sm text-gray-600">Profitability</p>
                      <p className="text-xl font-bold">{validation.roi_projection.timeline?.profitability}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default AIIdeaValidator;
