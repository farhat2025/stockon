import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function FinancialAnalyzer() {
  const [investors, setInvestors] = useState([])
  const [selectedInvestorId, setSelectedInvestorId] = useState('')
  const [investments, setInvestments] = useState([])
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [componentMounted, setComponentMounted] = useState(false)

  useEffect(() => {
    console.log('FinancialAnalyzer: Component mounted')
    setComponentMounted(true)
    loadInvestors()
  }, [])

  useEffect(() => {
    if (selectedInvestorId) {
      console.log('FinancialAnalyzer: Loading data for investor:', selectedInvestorId)
      loadInvestorData(selectedInvestorId)
    }
  }, [selectedInvestorId])

  const loadInvestors = async () => {
    try {
      console.log('FinancialAnalyzer: Starting to load investors')
      setError(null)
      setLoading(true)
      
      const { data, error: fetchError } = await supabase
        .from('fin_investors')
        .select('*')
        .order('name')
      
      console.log('FinancialAnalyzer: Query result:', { data, error: fetchError })
      
      if (fetchError) {
        console.error('FinancialAnalyzer: Error loading investors:', fetchError)
        setError(`Failed to load investors: ${fetchError.message}`)
        setLoading(false)
        return
      }

      if (data && data.length > 0) {
        console.log(`FinancialAnalyzer: Found ${data.length} investors`)
        setInvestors(data)
        setSelectedInvestorId(data[0].id)
      } else {
        console.log('FinancialAnalyzer: No investors found')
        setError('No investors found in database.')
      }
      setLoading(false)
    } catch (err) {
      console.error('FinancialAnalyzer: Exception loading investors:', err)
      setError(`Failed to connect to database: ${err.message}`)
      setLoading(false)
    }
  }

  const loadInvestorData = async (investorId) => {
    try {
      console.log('FinancialAnalyzer: Loading investor data for ID:', investorId)
      setLoading(true)
      setError(null)
      
      const { data, error: fetchError } = await supabase
        .from('fin_investments')
        .select('*')
        .eq('investor_id', investorId)
        .order('purchase_date', { ascending: false })
      
      console.log('FinancialAnalyzer: Investment query result:', { data, error: fetchError })
      
      if (fetchError) {
        console.error('FinancialAnalyzer: Error loading investments:', fetchError)
        setError(`Failed to load investment data: ${fetchError.message}`)
        setLoading(false)
        return
      }

      if (!data || data.length === 0) {
        console.log('FinancialAnalyzer: No investments found for this investor')
        setInvestments([])
        setMetrics(null)
        setLoading(false)
        return
      }

      console.log(`FinancialAnalyzer: Processing ${data.length} investments`)
      const processed = data.map(inv => ({
        ...inv,
        roi: ((inv.current_value - inv.initial_investment) / inv.initial_investment) * 100
      }))
      
      setInvestments(processed)
      
      const totalInvested = processed.reduce((sum, inv) => sum + inv.initial_investment, 0)
      const totalValue = processed.reduce((sum, inv) => sum + inv.current_value, 0)
      const totalROI = ((totalValue - totalInvested) / totalInvested) * 100
      
      const assetTypes = new Set(processed.map(inv => inv.asset_type))
      const diversificationScore = Math.min((assetTypes.size / 4) * 100, 100)
      
      const returns = processed.map(inv => inv.roi)
      const avgReturn = returns.reduce((a, b) => a + b, 0) / returns.length
      const stdDev = Math.sqrt(returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length)
      const sharpeRatio = stdDev > 0 ? (avgReturn - 2) / stdDev : 0
      
      const sorted = [...processed].sort((a, b) => b.roi - a.roi)
      
      const calculatedMetrics = {
        total_roi: totalROI,
        total_value: totalValue,
        total_invested: totalInvested,
        diversification_score: diversificationScore,
        sharpe_ratio: sharpeRatio,
        best_performer: sorted[0],
        worst_performer: sorted[sorted.length - 1],
      }
      
      console.log('FinancialAnalyzer: Calculated metrics:', calculatedMetrics)
      setMetrics(calculatedMetrics)
      setLoading(false)
    } catch (err) {
      console.error('FinancialAnalyzer: Exception loading investor data:', err)
      setError(`Failed to process investment data: ${err.message}`)
      setLoading(false)
    }
  }

  const getHealthStatus = (roi) => {
    if (roi >= 15) return { label: 'Excellent', color: '#10b981', bg: '#d1fae5' }
    if (roi >= 10) return { label: 'Good', color: '#3b82f6', bg: '#dbeafe' }
    if (roi >= 5) return { label: 'Fair', color: '#f59e0b', bg: '#fef3c7' }
    return { label: 'Poor', color: '#ef4444', bg: '#fee2e2' }
  }

  console.log('FinancialAnalyzer: Rendering with state:', {
    componentMounted,
    loading,
    error,
    investorsCount: investors.length,
    hasMetrics: !!metrics
  })

  // Always render something - never return nothing
  if (!componentMounted) {
    return (
      <div style={styles.container}>
        <div style={styles.content}>
          <h2 style={styles.mainTitle}>Financial Analyzer - Agent #72</h2>
          <p style={styles.subtitle}>Initializing component...</p>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <h2 style={styles.mainTitle}>Financial Analyzer - Agent #72</h2>
        <p style={styles.subtitle}>Portfolio Analytics & Performance Metrics</p>

        {error && (
          <div style={styles.errorBox}>
            <p style={styles.errorText}>{error}</p>
            <button onClick={loadInvestors} style={styles.retryButton}>
              Retry Loading
            </button>
            <div style={{marginTop: '10px', fontSize: '12px', color: '#6b7280'}}>
              Debug: Component mounted, error displayed
            </div>
          </div>
        )}

        {!error && investors.length > 0 && (
          <div style={styles.selectContainer}>
            <label style={styles.label}>Select Investor:</label>
            <select
              value={selectedInvestorId}
              onChange={(e) => setSelectedInvestorId(e.target.value)}
              style={styles.select}
            >
              {investors.map(inv => (
                <option key={inv.id} value={inv.id}>
                  {inv.name} - ${inv.total_portfolio_value?.toLocaleString() || '0'}
                </option>
              ))}
            </select>
          </div>
        )}

        {loading && !error ? (
          <div style={styles.loading}>
            Loading portfolio data...
            <div style={{marginTop: '10px', fontSize: '12px', color: '#9ca3af'}}>
              Debug: Loading state active
            </div>
          </div>
        ) : metrics && !error ? (
          <>
            <div style={styles.metricsGrid}>
              <div style={styles.metricCard}>
                <div style={styles.metricLabel}>Total ROI</div>
                <div style={{...styles.metricValue, color: metrics.total_roi >= 0 ? '#10b981' : '#ef4444'}}>
                  {metrics.total_roi >= 0 ? '+' : ''}{metrics.total_roi.toFixed(2)}%
                </div>
              </div>
              
              <div style={styles.metricCard}>
                <div style={styles.metricLabel}>Portfolio Value</div>
                <div style={{...styles.metricValue, color: '#3b82f6'}}>
                  ${metrics.total_value.toLocaleString()}
                </div>
                <div style={styles.metricSubtext}>
                  Invested: ${metrics.total_invested.toLocaleString()}
                </div>
              </div>
              
              <div style={styles.metricCard}>
                <div style={styles.metricLabel}>Diversification</div>
                <div style={{...styles.metricValue, color: '#8b5cf6'}}>
                  {metrics.diversification_score.toFixed(0)}%
                </div>
              </div>
              
              <div style={styles.metricCard}>
                <div style={styles.metricLabel}>Sharpe Ratio</div>
                <div style={{...styles.metricValue, color: '#f59e0b'}}>
                  {metrics.sharpe_ratio.toFixed(2)}
                </div>
              </div>
            </div>

            <div style={styles.healthCard}>
              <h3 style={styles.healthTitle}>Portfolio Health</h3>
              <div style={{
                ...styles.healthBadge,
                background: getHealthStatus(metrics.total_roi).bg,
                color: getHealthStatus(metrics.total_roi).color,
              }}>
                {getHealthStatus(metrics.total_roi).label}
              </div>
            </div>

            {investments.length > 0 && (
              <div style={styles.tableContainer}>
                <h3 style={styles.tableTitle}>Investment Details ({investments.length} assets)</h3>
                <div style={styles.tableWrapper}>
                  <table style={styles.table}>
                    <thead>
                      <tr style={styles.tableHeader}>
                        <th style={styles.th}>Asset</th>
                        <th style={styles.th}>Type</th>
                        <th style={styles.th}>Initial</th>
                        <th style={styles.th}>Current</th>
                        <th style={styles.th}>ROI</th>
                      </tr>
                    </thead>
                    <tbody>
                      {investments.map((inv, idx) => (
                        <tr key={inv.id} style={idx % 2 === 0 ? styles.tableRowEven : styles.tableRowOdd}>
                          <td style={styles.td}>{inv.asset_name}</td>
                          <td style={styles.td}>{inv.asset_type}</td>
                          <td style={styles.td}>${inv.initial_investment.toLocaleString()}</td>
                          <td style={styles.td}>${inv.current_value.toLocaleString()}</td>
                          <td style={{...styles.td, color: inv.roi >= 0 ? '#10b981' : '#ef4444', fontWeight: 'bold'}}>
                            {inv.roi >= 0 ? '+' : ''}{inv.roi.toFixed(2)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {metrics.best_performer && metrics.worst_performer && (
              <div style={styles.performersGrid}>
                <div style={{...styles.performerCard, background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)'}}>
                  <h4 style={styles.performerTitle}>Best Performer</h4>
                  <p style={styles.performerName}>{metrics.best_performer.asset_name}</p>
                  <p style={{...styles.performerROI, color: '#10b981'}}>
                    +{metrics.best_performer.roi.toFixed(2)}%
                  </p>
                </div>
                
                <div style={{...styles.performerCard, background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)'}}>
                  <h4 style={styles.performerTitle}>Needs Attention</h4>
                  <p style={styles.performerName}>{metrics.worst_performer.asset_name}</p>
                  <p style={{...styles.performerROI, color: '#ef4444'}}>
                    {metrics.worst_performer.roi.toFixed(2)}%
                  </p>
                </div>
              </div>
            )}
          </>
        ) : !error && selectedInvestorId && investments.length === 0 && !loading ? (
          <div style={styles.emptyState}>
            <p>No investments found for this investor.</p>
            <div style={{marginTop: '10px', fontSize: '12px', color: '#9ca3af'}}>
              Debug: Empty state - no investments
            </div>
          </div>
        ) : !error && !selectedInvestorId && !loading ? (
          <div style={styles.emptyState}>
            <p>Select an investor to view portfolio analytics</p>
            <div style={{marginTop: '10px', fontSize: '12px', color: '#9ca3af'}}>
              Debug: Waiting for investor selection
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

const styles = {
  container: {
    padding: '40px 20px',
    minHeight: 'calc(100vh - 80px)',
    background: '#f9fafb',
  },
  content: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  mainTitle: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '16px',
    color: '#6b7280',
    marginBottom: '30px',
  },
  errorBox: {
    background: '#fee2e2',
    border: '2px solid #ef4444',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '20px',
  },
  errorText: {
    color: '#991b1b',
    marginBottom: '12px',
    fontSize: '16px',
    fontWeight: '600',
  },
  retryButton: {
    padding: '10px 20px',
    background: '#ef4444',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
  },
  selectContainer: {
    background: 'white',
    padding: '24px',
    borderRadius: '12px',
    marginBottom: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151',
    marginBottom: '8px',
  },
  select: {
    width: '100%',
    padding: '12px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '16px',
    outline: 'none',
    backgroundColor: 'white',
  },
  loading: {
    textAlign: 'center',
    padding: '60px',
    fontSize: '18px',
    color: '#6b7280',
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '20px',
    marginBottom: '24px',
  },
  metricCard: {
    background: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  metricLabel: {
    fontSize: '14px',
    color: '#6b7280',
    marginBottom: '8px',
  },
  metricValue: {
    fontSize: '32px',
    fontWeight: 'bold',
    marginBottom: '4px',
  },
  metricSubtext: {
    fontSize: '14px',
    color: '#9ca3af',
  },
  healthCard: {
    background: 'white',
    padding: '24px',
    borderRadius: '12px',
    marginBottom: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  healthTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '16px',
  },
  healthBadge: {
    display: 'inline-block',
    padding: '12px 24px',
    borderRadius: '8px',
    fontSize: '18px',
    fontWeight: 'bold',
  },
  tableContainer: {
    background: 'white',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  tableTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '16px',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    minWidth: '600px',
  },
  tableHeader: {
    background: '#f9fafb',
  },
  th: {
    padding: '12px',
    textAlign: 'left',
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151',
    borderBottom: '2px solid #e5e7eb',
  },
  tableRowEven: {
    background: 'white',
  },
  tableRowOdd: {
    background: '#f9fafb',
  },
  td: {
    padding: '12px',
    fontSize: '14px',
    color: '#1f2937',
    borderBottom: '1px solid #e5e7eb',
  },
  performersGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '20px',
  },
  performerCard: {
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  performerTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '12px',
  },
  performerName: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: '8px',
  },
  performerROI: {
    fontSize: '28px',
    fontWeight: 'bold',
  },
  emptyState: {
    background: 'white',
    padding: '60px',
    borderRadius: '12px',
    textAlign: 'center',
    color: '#6b7280',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
}
