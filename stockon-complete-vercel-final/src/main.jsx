import React, { useState, useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from './lib/supabase'

// Components
import FinancialAnalyzer from './components/FinancialAnalyzer'
import Marketplace from './components/Marketplace'
import ProjectValidator from './components/ProjectValidator'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return <div style={styles.loadingScreen}>Loading STOCKON Platform...</div>
  }

  if (!user) {
    return <LoginPage />
  }

  return <MainApp user={user} />
}

function LoginPage() {
  const [email, setEmail] = useState('admin@stockon.com')
  const [password, setPassword] = useState('stockon2024')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    
    if (error) setError(error.message)
    setLoading(false)
  }

  return (
    <div style={styles.loginContainer}>
      <div style={styles.loginCard}>
        <div style={styles.loginHeader}>
          <h1 style={styles.loginTitle}>STOCKON Platform</h1>
          <p style={styles.loginSubtitle}>Complete AI-Powered Investment Platform</p>
          <p style={styles.loginFeatures}>10 Integrated Agents • Portfolio Analytics • DAO Governance</p>
        </div>
        
        <form onSubmit={handleLogin} style={styles.form}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
          />
          {error && <p style={styles.error}>{error}</p>}
          <button type="submit" style={styles.loginButton} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        
        <p style={styles.hint}>Test: admin@stockon.com / stockon2024</p>
      </div>
    </div>
  )
}

function MainApp({ user }) {
  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  return (
    <div style={styles.app}>
      <nav style={styles.nav}>
        <div style={styles.navBrand}>
          <h1 style={styles.navTitle}>STOCKON</h1>
        </div>
        <div style={styles.navLinks}>
          <Link to="/dashboard" style={styles.navLink}>Dashboard</Link>
          <Link to="/financial" style={styles.navLink}>Financial Analyzer</Link>
          <Link to="/marketplace" style={styles.navLink}>Marketplace</Link>
          <Link to="/validate" style={styles.navLink}>Validate Project</Link>
        </div>
        <div style={styles.navUser}>
          <span style={styles.userEmail}>{user.email}</span>
          <button onClick={handleLogout} style={styles.logoutButton}>Logout</button>
        </div>
      </nav>

      <main style={styles.main}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/financial" element={<FinancialAnalyzer />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/validate" element={<ProjectValidator />} />
        </Routes>
      </main>
    </div>
  )
}

function Dashboard() {
  const [stats, setStats] = useState({ investors: 0, agents: 0, portfolio: 0 })

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const { data: investors } = await supabase.from('fin_investors').select('id', { count: 'exact' })
      const { data: agents } = await supabase.from('marketplace_agents').select('id', { count: 'exact' })
      const { data: portfolio } = await supabase.from('fin_investments').select('current_value')
      
      const totalValue = portfolio?.reduce((sum, inv) => sum + inv.current_value, 0) || 0
      
      setStats({
        investors: investors?.length || 0,
        agents: agents?.length || 0,
        portfolio: totalValue,
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    }
  }

  return (
    <div style={styles.dashboard}>
      <h2 style={styles.dashboardTitle}>Platform Dashboard</h2>
      <p style={styles.dashboardSubtitle}>Welcome to STOCKON Complete Platform</p>

      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statLabel}>Total Investors</div>
          <div style={styles.statValue}>{stats.investors}</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statLabel}>Active Agents</div>
          <div style={styles.statValue}>{stats.agents}</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statLabel}>Portfolio Value</div>
          <div style={styles.statValue}>${stats.portfolio.toLocaleString()}</div>
        </div>
      </div>

      <div style={styles.featuresGrid}>
        <Link to="/financial" style={styles.featureCard}>
          <h3 style={styles.featureTitle}>Financial Analyzer</h3>
          <p style={styles.featureDesc}>Portfolio analytics with ROI, CAGR, and Sharpe ratio calculations</p>
        </Link>
        
        <Link to="/marketplace" style={styles.featureCard}>
          <h3 style={styles.featureTitle}>Agent Marketplace</h3>
          <p style={styles.featureDesc}>Browse and discover 10+ AI agents for your business</p>
        </Link>
        
        <Link to="/validate" style={styles.featureCard}>
          <h3 style={styles.featureTitle}>Project Validator</h3>
          <p style={styles.featureDesc}>AI-powered project validation with risk assessment</p>
        </Link>
      </div>
    </div>
  )
}

const styles = {
  loadingScreen: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    color: '#6b7280',
  },
  loginContainer: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '20px',
  },
  loginCard: {
    background: 'white',
    borderRadius: '16px',
    padding: '40px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    maxWidth: '450px',
    width: '100%',
  },
  loginHeader: { marginBottom: '30px', textAlign: 'center' },
  loginTitle: { fontSize: '32px', fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' },
  loginSubtitle: { fontSize: '16px', color: '#6b7280', marginBottom: '4px' },
  loginFeatures: { fontSize: '14px', color: '#9ca3af' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  input: {
    padding: '14px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '16px',
    outline: 'none',
  },
  loginButton: {
    padding: '14px',
    background: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  error: { color: '#ef4444', fontSize: '14px', textAlign: 'center' },
  hint: { marginTop: '20px', fontSize: '14px', color: '#6b7280', textAlign: 'center' },
  app: { minHeight: '100vh', display: 'flex', flexDirection: 'column' },
  nav: {
    background: 'white',
    padding: '16px 40px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '40px',
  },
  navBrand: { flex: '0 0 auto' },
  navTitle: { fontSize: '24px', fontWeight: 'bold', color: '#667eea' },
  navLinks: { flex: 1, display: 'flex', gap: '24px' },
  navLink: {
    color: '#374151',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'color 0.2s',
  },
  navUser: { display: 'flex', alignItems: 'center', gap: '16px' },
  userEmail: { fontSize: '14px', color: '#6b7280' },
  logoutButton: {
    padding: '8px 16px',
    background: '#ef4444',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  main: { flex: 1, background: '#f9fafb' },
  dashboard: { padding: '40px 20px', maxWidth: '1200px', margin: '0 auto' },
  dashboardTitle: { fontSize: '32px', fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' },
  dashboardSubtitle: { fontSize: '16px', color: '#6b7280', marginBottom: '30px' },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginBottom: '40px',
  },
  statCard: {
    background: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  statLabel: { fontSize: '14px', color: '#6b7280', marginBottom: '8px' },
  statValue: { fontSize: '36px', fontWeight: 'bold', color: '#667eea' },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '20px',
  },
  featureCard: {
    background: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    textDecoration: 'none',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
    display: 'block',
  },
  featureTitle: { fontSize: '20px', fontWeight: 'bold', color: '#1f2937', marginBottom: '12px' },
  featureDesc: { fontSize: '14px', color: '#6b7280' },
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
)
