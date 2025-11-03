// @ts-nocheck
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface Investor {
  id: number
  name: string
  email: string
  total_investment: string
  current_portfolio_value: string
  overall_roi: string
  diversification_score: string
  sharpe_ratio: string
}

interface Investment {
  id: number
  investor_id: number
  asset_type: string
  asset_name: string
  initial_amount: string
  current_value: string
  purchase_date: string
}

export default function FinancialAnalyzer() {
  const [investors, setInvestors] = useState<Investor[]>([])
  const [selectedInvestorId, setSelectedInvestorId] = useState<number | null>(null)
  const [investments, setInvestments] = useState<Investment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load investors on mount
  useEffect(() => {
    console.log('[FinancialAnalyzer] Component mounted')
    loadInvestors()
  }, [])

  // Load investments when investor is selected
  useEffect(() => {
    if (selectedInvestorId) {
      console.log('[FinancialAnalyzer] Loading investments for investor:', selectedInvestorId)
      loadInvestments(selectedInvestorId)
    }
  }, [selectedInvestorId])

  const loadInvestors = async () => {
    try {
      console.log('[FinancialAnalyzer] Fetching investors from database...')
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('fin_investors')
        .select('*')
        .order('id')

      if (fetchError) {
        console.error('[FinancialAnalyzer] Error fetching investors:', fetchError)
        throw fetchError
      }

      console.log('[FinancialAnalyzer] Investors loaded:', data?.length || 0)
      setInvestors(data || [])

      // Auto-select first investor
      if (data && data.length > 0) {
        setSelectedInvestorId(data[0].id)
      }

      setLoading(false)
    } catch (err: any) {
      console.error('[FinancialAnalyzer] loadInvestors error:', err)
      setError(err.message || 'Failed to load investors')
      setLoading(false)
    }
  }

  const loadInvestments = async (investorId: number) => {
    try {
      console.log('[FinancialAnalyzer] Fetching investments for investor:', investorId)

      const { data, error: fetchError } = await supabase
        .from('fin_investments')
        .select('*')
        .eq('investor_id', investorId)
        .order('purchase_date', { ascending: false })

      if (fetchError) {
        console.error('[FinancialAnalyzer] Error fetching investments:', fetchError)
        throw fetchError
      }

      console.log('[FinancialAnalyzer] Investments loaded:', data?.length || 0)
      setInvestments(data || [])
    } catch (err: any) {
      console.error('[FinancialAnalyzer] loadInvestments error:', err)
      setError(err.message || 'Failed to load investments')
    }
  }

  const selectedInvestor = investors.find(inv => inv.id === selectedInvestorId)

  // Calculate metrics
  const calculateMetrics = () => {
    if (!selectedInvestor || !investments.length) {
      return {
        totalInvested: 0,
        currentValue: 0,
        totalROI: 0,
        roiPercentage: 0,
      }
    }

    const totalInvested = parseFloat(selectedInvestor.total_investment || '0')
    const currentValue = parseFloat(selectedInvestor.current_portfolio_value || '0')
    const totalROI = currentValue - totalInvested
    const roiPercentage = totalInvested > 0 ? (totalROI / totalInvested) * 100 : 0

    return {
      totalInvested,
      currentValue,
      totalROI,
      roiPercentage,
    }
  }

  // Prepare chart data
  const getPieChartData = () => {
    const assetTypeTotals: { [key: string]: number } = {}

    investments.forEach(inv => {
      const value = parseFloat(inv.current_value || '0')
      const type = inv.asset_type || 'unknown'
      assetTypeTotals[type] = (assetTypeTotals[type] || 0) + value
    })

    return Object.entries(assetTypeTotals).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
    }))
  }

  const getBarChartData = () => {
    return investments.slice(0, 10).map(inv => {
      const initial = parseFloat(inv.initial_amount || '0')
      const current = parseFloat(inv.current_value || '0')
      const roi = initial > 0 ? ((current - initial) / initial) * 100 : 0

      return {
        name: inv.asset_name?.slice(0, 15) || 'Unknown',
        ROI: parseFloat(roi.toFixed(2)),
      }
    })
  }

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

  const metrics = calculateMetrics()
  const pieData = getPieChartData()
  const barData = getBarChartData()

  // Loading state
  if (loading) {
    return (
      <div style={{ padding: '48px', textAlign: 'center' }}>
        <div style={{ fontSize: '18px', color: '#6b7280' }}>
          Loading Financial Analyzer...
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div style={{ padding: '48px' }}>
        <div
          style={{
            backgroundColor: '#fee2e2',
            border: '1px solid #fca5a5',
            borderRadius: '8px',
            padding: '24px',
            maxWidth: '600px',
            margin: '0 auto',
          }}
        >
          <h2 style={{ color: '#dc2626', marginBottom: '16px', fontSize: '20px', fontWeight: '600' }}>
            Error Loading Financial Data
          </h2>
          <p style={{ color: '#991b1b', marginBottom: '16px' }}>{error}</p>
          <button
            onClick={loadInvestors}
            style={{
              backgroundColor: '#dc2626',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
            }}
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  // No data state
  if (!investors.length) {
    return (
      <div style={{ padding: '48px', textAlign: 'center' }}>
        <div style={{ fontSize: '18px', color: '#6b7280' }}>
          No investors found
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1
          style={{
            fontSize: '32px',
            fontWeight: '700',
            background: 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '16px',
          }}
        >
          Financial Analyzer
        </h1>

        {/* Investor Selector */}
        <div style={{ marginTop: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#374151' }}>
            Select Investor:
          </label>
          <select
            value={selectedInvestorId || ''}
            onChange={e => setSelectedInvestorId(Number(e.target.value))}
            style={{
              width: '100%',
              maxWidth: '400px',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid #d1d5db',
              fontSize: '14px',
              backgroundColor: 'white',
            }}
          >
            {investors.map(investor => (
              <option key={investor.id} value={investor.id}>
                {investor.name} - {investor.email}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Metrics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
          }}
        >
          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Total Invested</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#111827' }}>
            ${metrics.totalInvested.toLocaleString()}
          </div>
        </div>

        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
          }}
        >
          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Current Value</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#10b981' }}>
            ${metrics.currentValue.toLocaleString()}
          </div>
        </div>

        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
          }}
        >
          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Total ROI</div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: '700',
              color: metrics.totalROI >= 0 ? '#10b981' : '#ef4444',
            }}
          >
            ${metrics.totalROI.toLocaleString()} ({metrics.roiPercentage.toFixed(2)}%)
          </div>
        </div>

        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
          }}
        >
          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Investments</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#3b82f6' }}>
            {investments.length}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        {/* Pie Chart */}
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
          }}
        >
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px', color: '#111827' }}>
            Portfolio Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart */}
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
          }}
        >
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px', color: '#111827' }}>
            Investment ROI (%)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip formatter={(value: number) => `${value}%`} />
              <Legend />
              <Bar dataKey="ROI" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Investments Table */}
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
        }}
      >
        <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px', color: '#111827' }}>
          Investment Details
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>
                  Asset
                </th>
                <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>
                  Type
                </th>
                <th style={{ padding: '12px', textAlign: 'right', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>
                  Initial
                </th>
                <th style={{ padding: '12px', textAlign: 'right', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>
                  Current
                </th>
                <th style={{ padding: '12px', textAlign: 'right', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>
                  ROI
                </th>
                <th style={{ padding: '12px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#6b7280' }}>
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {investments.map(inv => {
                const initial = parseFloat(inv.initial_amount || '0')
                const current = parseFloat(inv.current_value || '0')
                const roi = current - initial
                const roiPercent = initial > 0 ? (roi / initial) * 100 : 0

                return (
                  <tr key={inv.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '12px', fontSize: '14px', color: '#111827' }}>
                      {inv.asset_name}
                    </td>
                    <td style={{ padding: '12px', fontSize: '14px', color: '#6b7280', textTransform: 'capitalize' }}>
                      {inv.asset_type}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right', fontSize: '14px', color: '#111827' }}>
                      ${initial.toLocaleString()}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right', fontSize: '14px', color: '#111827' }}>
                      ${current.toLocaleString()}
                    </td>
                    <td
                      style={{
                        padding: '12px',
                        textAlign: 'right',
                        fontSize: '14px',
                        fontWeight: '600',
                        color: roi >= 0 ? '#10b981' : '#ef4444',
                      }}
                    >
                      ${roi.toLocaleString()} ({roiPercent.toFixed(2)}%)
                    </td>
                    <td style={{ padding: '12px', fontSize: '14px', color: '#6b7280' }}>
                      {new Date(inv.purchase_date).toLocaleDateString()}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
