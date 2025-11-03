import React, { useState } from 'react'
import agentAPI from '../api/agents'

export default function ProjectValidator() {
  const [formData, setFormData] = useState({
    project_name: '',
    problem_statement: '',
    target_industry: 'technology',
    solution_description: '',
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    setResult(null)

    try {
      const response = await agentAPI.validateProject(formData)
      
      console.log('Validation response:', response)
      
      // Map API response to frontend format
      let mappedResult = null
      
      if (response?.data) {
        // Response format: { data: { validation_score, risk_level, ... }}
        const data = response.data
        mappedResult = {
          score: data.validation_score || data.score || 0,
          risk_level: data.risk_level || 'MEDIUM',
          strengths: data.strengths || [],
          weaknesses: data.weaknesses || [],
          recommendations: data.recommended_agents 
            ? data.recommended_agents.map(id => `Recommended: Agent #${id}`)
            : (data.recommendations || []),
          risk_factors: data.risk_factors || [],
          analysis_method: data.analysis_method || 'AI-powered',
          overall_assessment: data.overall_assessment || ''
        }
      } else if (response) {
        // Direct response format
        mappedResult = {
          score: response.validation_score || response.score || 0,
          risk_level: response.risk_level || 'MEDIUM',
          strengths: response.strengths || [],
          weaknesses: response.weaknesses || [],
          recommendations: response.recommended_agents 
            ? response.recommended_agents.map(id => `Recommended: Agent #${id}`)
            : (response.recommendations || []),
          risk_factors: response.risk_factors || [],
          analysis_method: response.analysis_method || 'AI-powered',
          overall_assessment: response.overall_assessment || ''
        }
      }
      
      if (mappedResult && mappedResult.score !== undefined) {
        setResult(mappedResult)
      } else {
        throw new Error('Invalid response format from validation service')
      }
      
    } catch (err) {
      console.error('Validation error:', err)
      setError(err.message || 'Validation failed. Please check your connection and try again.')
    }
    
    setLoading(false)
  }

  const handleReset = () => {
    setFormData({
      project_name: '',
      problem_statement: '',
      target_industry: 'technology',
      solution_description: '',
    })
    setResult(null)
    setError('')
  }

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981'
    if (score >= 60) return '#3b82f6'
    if (score >= 40) return '#f59e0b'
    return '#ef4444'
  }

  const getRiskColor = (risk) => {
    const riskLevel = risk?.toUpperCase() || 'MEDIUM'
    if (riskLevel === 'LOW') return { bg: '#d1fae5', color: '#10b981' }
    if (riskLevel === 'MEDIUM') return { bg: '#fef3c7', color: '#f59e0b' }
    return { bg: '#fee2e2', color: '#ef4444' }
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Project Validator - Agent #1</h2>
        <p style={styles.subtitle}>AI-powered project validation with risk assessment</p>
      </div>

      <div style={styles.content}>
        {!result ? (
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Project Name *</label>
              <input
                type="text"
                value={formData.project_name}
                onChange={(e) => setFormData({...formData, project_name: e.target.value})}
                style={styles.input}
                placeholder="Enter your project name"
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Problem Statement *</label>
              <textarea
                value={formData.problem_statement}
                onChange={(e) => setFormData({...formData, problem_statement: e.target.value})}
                style={{...styles.input, minHeight: '100px', resize: 'vertical'}}
                placeholder="Describe the problem your project solves"
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Target Industry *</label>
              <select
                value={formData.target_industry}
                onChange={(e) => setFormData({...formData, target_industry: e.target.value})}
                style={styles.input}
                required
              >
                <option value="technology">Technology</option>
                <option value="healthcare">Healthcare</option>
                <option value="finance">Finance</option>
                <option value="education">Education</option>
                <option value="ecommerce">E-commerce</option>
                <option value="manufacturing">Manufacturing</option>
                <option value="real_estate">Real Estate</option>
                <option value="entertainment">Entertainment</option>
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Solution Description</label>
              <textarea
                value={formData.solution_description}
                onChange={(e) => setFormData({...formData, solution_description: e.target.value})}
                style={{...styles.input, minHeight: '100px', resize: 'vertical'}}
                placeholder="Describe your proposed solution"
              />
            </div>

            {error && (
              <div style={styles.errorBox}>
                <div style={styles.errorText}>
                  <strong>Validation Error:</strong> {error}
                </div>
                <button type="button" onClick={handleSubmit} style={styles.retryButton}>
                  Retry Validation
                </button>
              </div>
            )}

            <button type="submit" style={styles.button} disabled={loading}>
              {loading ? 'Validating Project...' : 'Validate Project'}
            </button>
          </form>
        ) : (
          <div style={styles.result}>
            <div style={styles.resultHeader}>
              <h3 style={styles.resultTitle}>Validation Results</h3>
              <button onClick={handleReset} style={styles.resetButton}>
                Validate Another Project
              </button>
            </div>
            
            <div style={styles.scoreSection}>
              <div style={styles.scoreCard}>
                <div style={styles.scoreLabel}>Overall Score</div>
                <div style={{...styles.scoreValue, color: getScoreColor(result.score || 0)}}>
                  {result.score || 0}/100
                </div>
                <div style={styles.scoreDescription}>
                  {result.score >= 80 ? 'Excellent Project Potential' :
                   result.score >= 60 ? 'Good Project Foundation' :
                   result.score >= 40 ? 'Needs Improvement' :
                   'Significant Work Required'}
                </div>
                {result.analysis_method && (
                  <div style={styles.analysisMethod}>
                    Analysis: {result.analysis_method}
                  </div>
                )}
              </div>

              <div style={styles.riskCard}>
                <div style={styles.riskLabel}>Risk Level</div>
                <div style={{
                  ...styles.riskBadge,
                  ...getRiskColor(result.risk_level)
                }}>
                  {(result.risk_level || 'MEDIUM').toUpperCase()}
                </div>
              </div>
            </div>

            {result.overall_assessment && (
              <div style={styles.assessmentCard}>
                <h4 style={styles.assessmentTitle}>Overall Assessment</h4>
                <p style={styles.assessmentText}>{result.overall_assessment}</p>
              </div>
            )}

            <div style={styles.detailsGrid}>
              {result.strengths && result.strengths.length > 0 && (
                <div style={styles.detailCard}>
                  <h4 style={{...styles.detailTitle, color: '#10b981'}}>Strengths</h4>
                  <ul style={styles.detailList}>
                    {result.strengths.map((item, idx) => (
                      <li key={idx} style={styles.detailItem}>
                        <span style={styles.checkmark}>✓</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.weaknesses && result.weaknesses.length > 0 && (
                <div style={styles.detailCard}>
                  <h4 style={{...styles.detailTitle, color: '#ef4444'}}>Weaknesses</h4>
                  <ul style={styles.detailList}>
                    {result.weaknesses.map((item, idx) => (
                      <li key={idx} style={styles.detailItem}>
                        <span style={styles.xmark}>✗</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {result.risk_factors && result.risk_factors.length > 0 && (
              <div style={styles.riskFactorsCard}>
                <h4 style={styles.riskFactorsTitle}>Risk Factors</h4>
                <ul style={styles.riskFactorsList}>
                  {result.risk_factors.map((item, idx) => (
                    <li key={idx} style={styles.riskFactorItem}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.recommendations && result.recommendations.length > 0 && (
              <div style={styles.recommendationsCard}>
                <h4 style={styles.recommendationsTitle}>Recommendations</h4>
                <ul style={styles.recommendationsList}>
                  {result.recommendations.map((item, idx) => (
                    <li key={idx} style={styles.recommendationItem}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            <div style={styles.projectInfo}>
              <h4 style={styles.infoTitle}>Project Details</h4>
              <div style={styles.infoGrid}>
                <div style={styles.infoItem}>
                  <span style={styles.infoLabel}>Project Name:</span>
                  <span style={styles.infoValue}>{formData.project_name}</span>
                </div>
                <div style={styles.infoItem}>
                  <span style={styles.infoLabel}>Industry:</span>
                  <span style={styles.infoValue}>{formData.target_industry}</span>
                </div>
              </div>
            </div>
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
    background: '#f9fafb',
  },
  header: {
    maxWidth: '900px',
    margin: '0 auto 30px',
  },
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '16px',
    color: '#6b7280',
  },
  content: {
    maxWidth: '900px',
    margin: '0 auto',
  },
  form: {
    background: 'white',
    borderRadius: '12px',
    padding: '32px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  formGroup: {
    marginBottom: '24px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151',
    marginBottom: '8px',
  },
  input: {
    width: '100%',
    padding: '12px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '16px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  errorBox: {
    background: '#fee2e2',
    border: '2px solid #ef4444',
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '20px',
  },
  errorText: {
    color: '#991b1b',
    marginBottom: '12px',
    fontSize: '14px',
  },
  retryButton: {
    padding: '8px 16px',
    background: '#ef4444',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
  },
  button: {
    width: '100%',
    padding: '14px',
    background: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
  result: {
    background: 'white',
    borderRadius: '12px',
    padding: '32px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  resultHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    flexWrap: 'wrap',
    gap: '16px',
  },
  resultTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#1f2937',
  },
  resetButton: {
    padding: '10px 20px',
    background: '#6b7280',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  scoreSection: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginBottom: '30px',
  },
  scoreCard: {
    background: 'linear-gradient(135deg, #f9fafb 0%, #ffffff 100%)',
    padding: '24px',
    borderRadius: '12px',
    border: '2px solid #e5e7eb',
    textAlign: 'center',
  },
  scoreLabel: {
    fontSize: '14px',
    color: '#6b7280',
    marginBottom: '12px',
    fontWeight: '600',
  },
  scoreValue: {
    fontSize: '48px',
    fontWeight: 'bold',
    marginBottom: '8px',
  },
  scoreDescription: {
    fontSize: '14px',
    color: '#6b7280',
    marginBottom: '8px',
  },
  analysisMethod: {
    fontSize: '12px',
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  riskCard: {
    background: 'linear-gradient(135deg, #f9fafb 0%, #ffffff 100%)',
    padding: '24px',
    borderRadius: '12px',
    border: '2px solid #e5e7eb',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  riskLabel: {
    fontSize: '14px',
    color: '#6b7280',
    marginBottom: '12px',
    fontWeight: '600',
  },
  riskBadge: {
    padding: '12px 24px',
    borderRadius: '8px',
    fontSize: '20px',
    fontWeight: 'bold',
    display: 'inline-block',
  },
  assessmentCard: {
    background: '#f0f9ff',
    padding: '20px',
    borderRadius: '12px',
    marginBottom: '30px',
    border: '1px solid #bae6fd',
  },
  assessmentTitle: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#0c4a6e',
    marginBottom: '12px',
  },
  assessmentText: {
    fontSize: '15px',
    color: '#374151',
    lineHeight: '1.6',
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '20px',
    marginBottom: '30px',
  },
  detailCard: {
    background: '#f9fafb',
    padding: '24px',
    borderRadius: '12px',
  },
  detailTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '16px',
  },
  detailList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  detailItem: {
    padding: '10px 0',
    color: '#374151',
    fontSize: '14px',
    lineHeight: '1.6',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
  },
  checkmark: {
    color: '#10b981',
    fontWeight: 'bold',
    fontSize: '16px',
  },
  xmark: {
    color: '#ef4444',
    fontWeight: 'bold',
    fontSize: '16px',
  },
  riskFactorsCard: {
    background: '#fef3c7',
    padding: '24px',
    borderRadius: '12px',
    marginBottom: '30px',
    border: '1px solid #fcd34d',
  },
  riskFactorsTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#92400e',
    marginBottom: '16px',
  },
  riskFactorsList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  riskFactorItem: {
    padding: '8px 0',
    paddingLeft: '20px',
    position: 'relative',
    color: '#78350f',
    fontSize: '14px',
    lineHeight: '1.6',
  },
  recommendationsCard: {
    background: 'linear-gradient(135deg, #dbeafe 0%, #e0e7ff 100%)',
    padding: '24px',
    borderRadius: '12px',
    marginBottom: '30px',
  },
  recommendationsTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: '16px',
  },
  recommendationsList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  recommendationItem: {
    padding: '12px 0',
    paddingLeft: '28px',
    position: 'relative',
    color: '#374151',
    fontSize: '15px',
    lineHeight: '1.6',
    borderLeft: '3px solid #3b82f6',
    marginBottom: '8px',
  },
  projectInfo: {
    background: '#f9fafb',
    padding: '24px',
    borderRadius: '12px',
  },
  infoTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: '16px',
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  infoLabel: {
    fontSize: '14px',
    color: '#6b7280',
    fontWeight: '600',
  },
  infoValue: {
    fontSize: '16px',
    color: '#1f2937',
    fontWeight: '500',
  },
}
