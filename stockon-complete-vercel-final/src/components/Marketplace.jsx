import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import agentAPI from '../api/agents'

export default function Marketplace() {
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadAgents()
  }, [filter])

  const loadAgents = async () => {
    setLoading(true)
    try {
      // Try API first, fallback to direct database query
      try {
        const result = await agentAPI.browseAgents({ category: filter !== 'all' ? filter : null })
        setAgents(result.data || [])
      } catch (apiError) {
        // Fallback: direct database query
        const { data, error } = await supabase
          .from('marketplace_agents')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(12)
        
        if (!error) setAgents(data || [])
      }
    } catch (error) {
      console.error('Error loading agents:', error)
    }
    setLoading(false)
  }

  if (loading) {
    return <div style={styles.loading}>Loading marketplace...</div>
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Agent Marketplace</h2>
        <p style={styles.subtitle}>Discover and deploy AI agents for your business</p>
      </div>

      <div style={styles.filters}>
        {['all', 'financial', 'business', 'technical', 'marketing'].map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            style={{
              ...styles.filterButton,
              ...(filter === cat ? styles.filterButtonActive : {}),
            }}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      <div style={styles.grid}>
        {agents.map(agent => (
          <div key={agent.id} style={styles.card}>
            <h3 style={styles.cardTitle}>{agent.name}</h3>
            <p style={styles.cardDescription}>{agent.description}</p>
            <div style={styles.cardFooter}>
              <span style={styles.category}>{agent.category}</span>
              <span style={styles.price}>${agent.pricing_monthly}/mo</span>
            </div>
          </div>
        ))}
      </div>

      {agents.length === 0 && (
        <div style={styles.empty}>
          <p>No agents found in this category</p>
        </div>
      )}
    </div>
  )
}

const styles = {
  container: { padding: '40px 20px', maxWidth: '1200px', margin: '0 auto' },
  header: { marginBottom: '30px' },
  title: { fontSize: '32px', fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' },
  subtitle: { fontSize: '16px', color: '#6b7280' },
  filters: { display: 'flex', gap: '10px', marginBottom: '30px', flexWrap: 'wrap' },
  filterButton: {
    padding: '8px 16px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    background: 'white',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    color: '#6b7280',
    transition: 'all 0.2s',
  },
  filterButtonActive: {
    background: '#667eea',
    color: 'white',
    borderColor: '#667eea',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
  },
  card: {
    background: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
  },
  cardTitle: { fontSize: '20px', fontWeight: 'bold', color: '#1f2937', marginBottom: '12px' },
  cardDescription: { fontSize: '14px', color: '#6b7280', marginBottom: '16px', minHeight: '60px' },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  category: {
    padding: '4px 12px',
    background: '#f3f4f6',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
    color: '#667eea',
    textTransform: 'uppercase',
  },
  price: { fontSize: '18px', fontWeight: 'bold', color: '#10b981' },
  loading: { textAlign: 'center', padding: '60px', fontSize: '18px', color: '#6b7280' },
  empty: {
    textAlign: 'center',
    padding: '60px',
    background: 'white',
    borderRadius: '12px',
    color: '#6b7280',
  },
}
