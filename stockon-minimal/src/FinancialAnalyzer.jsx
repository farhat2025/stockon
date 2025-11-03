import React, { useState, useEffect } from 'react'
import { supabase } from './supabase'

export default function FinancialAnalyzer() {
  const [investors, setInvestors] = useState([])
  const [selectedInvestorId, setSelectedInvestorId] = useState('')
  const [investments, setInvestments] = useState([])
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadInvestors()
  }, [])

  useEffect(() => {
    if (selectedInvestorId) {
      loadInvestorData(selectedInvestorId)
    }
  }, [selectedInvestorId])

  const loadInvestors = async () => {
    const { data, error } = await supabase
      .from('fin_investors')
      .select('*')
      .order('name')
    
    if (!error && data) {
      setInvestors(data)
      if (data.length > 0) {
        setSelectedInvestorId(data[0].id)
      }
    }
  }

  const loadInvestorData = async (investorId) => {
    setLoading(true)
    
    const { data, error } = await supabase
      .from('fin_investments')
      .select('*')
      .eq('investor_id', investorId)
      .order('purchase_date', { ascending: false })
    
    if (!error && data) {
      const processed = data.map(inv => ({
        ...inv,
        roi: ((inv.current_value - inv.initial_investment) / inv.initial_investment) * 100
      }))
      
      setInvestments(processed)
      
      if (processed.length > 0) {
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
        
        setMetrics({
          total_roi: totalROI,
          total_value: totalValue,
          total_invested: totalInvested,
          diversification_score: diversificationScore,
          sharpe_ratio: sharpeRatio,
          best_performer: sorted[0],
          worst_performer: sorted[sorted.length - 1],
        })
      }
    }
    
    setLoading(false)
  }

  const getHealthStatus = (roi) => {
    if (roi >= 15) return { label: 'Excellent', color: '#10b981', bg: '#d1fae5' }
    if (roi >= 10) return { label: 'Good', color: '#3b82f6', bg: '#dbeafe' }
    if (roi >= 5) return { label: 'Fair', color: '#f59e0b', bg: '#fef3c7' }
    return { label: 'Poor', color: '#ef4444', bg: '#fee2e2' }
  }

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <h2 style={styles.mainTitle}>Financial Analyzer - Agent #72</h2>
        <p style={styles.subtitle}>Portfolio Analytics & Performance Metrics</p>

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

        {loading ? (
          <div style={styles.loading}>Loading portfolio data...</div>
        ) : metrics ? (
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

            <div style={styles.tableContainer}>
              <h3 style={styles.tableTitle}>Investment Details</h3>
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
        ) : (
          <div style={styles.emptyState}>
            <p>Select an investor to view portfolio analytics</p>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  container: {
    padding: '40px 20px',
    minHeight: 'calc(100vh - 80px)',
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
  selectContainer: {
    background: 'white',
    padding: '20px',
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
  },
  loading: {
    textAlign: 'center',
    padding: '60px',
    fontSize: '18px',
    color: '#6b7280',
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
    overflowX: 'auto',
  },
  tableTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '16px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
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
