import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts'
import { useAuth } from '../contexts/AuthContext'
import { getAIStatus } from '../lib/ai-engine'
import { fetchContentHistory, deleteContentItem } from '../lib/contentService'
import Sidebar from '../components/dashboard/Sidebar'
import OnboardingModal from '../components/OnboardingModal'

/**
 * Dashboard — Main landing page after login
 * Shows stats, visual charts/analytics, quick actions, recent content, and AI provider status
 */

// ── Animation variants ──
const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
}

const sectionVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

// ── Helpers ──
function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function formatDate() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const PLATFORM_COLORS = [
  { name: 'LinkedIn', key: 'linkedin', color: '#0a66c2' },
  { name: 'Twitter / X', key: 'twitter', color: '#38bdf8' },
  { name: 'Blog / SEO', key: 'blog', color: '#10b981' },
  { name: 'Email / Newsletter', key: 'email', color: '#f59e0b' },
  { name: 'AI Humanizer', key: 'humanizer', color: '#8b5cf6' },
  { name: 'General Copy', key: 'general', color: '#6366f1' },
]

function CustomChartTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <p className="chart-tooltip__label">{label}</p>
        {payload.map((entry, index) => (
          <p key={`item-${index}`} className="chart-tooltip__item" style={{ color: entry.color || '#8b5cf6' }}>
            <span>{entry.name}:</span>
            <strong>{entry.value.toLocaleString()}</strong>
          </p>
        ))}
      </div>
    )
  }
  return null
}

function Dashboard() {
  const { user, profile } = useAuth()
  const aiStatus = useMemo(() => getAIStatus(), [])

  // Load content history from Supabase / cache
  const [contentList, setContentList] = useState([])
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState('7d')

  useEffect(() => {
    fetchContentHistory(user).then(items => {
      setContentList(items || [])
    })

    // Check if first time user needs onboarding (scoped per user id)
    try {
      const onboardingKey = user?.id ? `cf_onboarding_completed_${user.id}` : 'cf_onboarding_completed'
      const completed = localStorage.getItem(onboardingKey)
      if (!completed) {
        setShowOnboarding(true)
      }
    } catch { /* ignore */ }
  }, [user])

  const recentContent = contentList.slice(0, 6)
  const totalCreated = contentList.length
  
  const rawWords = contentList.reduce((sum, item) => sum + (item.wordCount || item.content?.split(/\s+/).filter(Boolean).length || 0), 0)
  const wordsGenerated = rawWords > 1000 ? `${(rawWords / 1000).toFixed(1)}k` : rawWords.toString()

  const creditsRemaining = profile?.credits_remaining ?? 50
  const creditsLimit = profile?.credits_monthly_limit ?? 50
  const creditsUsed = Math.max(0, creditsLimit - creditsRemaining)
  const timeSaved = `${Math.max(1, Math.round(totalCreated * 0.4))}h`

  // Stat cards config
  const stats = [
    { icon: '📝', label: 'Total Content Created', value: totalCreated, color: 'purple' },
    { icon: '📊', label: 'Words Generated', value: wordsGenerated, color: 'blue' },
    { icon: '⚡', label: 'Credits Remaining', value: `${creditsRemaining} / ${creditsLimit}`, color: 'cyan' },
    { icon: '⏱️', label: 'Time Saved', value: timeSaved, color: 'green' },
  ]

  // Quick actions
  const quickActions = [
    { emoji: '✍️', title: 'Create New Content', desc: 'Generate AI-powered content for any platform', to: '/create' },
    { emoji: '📁', title: 'Browse Templates', desc: 'Start from 70+ proven high-converting templates', to: '/templates' },
    { emoji: '🛡️', title: 'AI Text Humanizer', desc: 'Convert robotic AI text into 100% human prose', to: '/tools/ai-humanizer' },
    { emoji: '🔄', title: 'Repurpose Content', desc: 'Turn one piece into multi-platform magic', to: '/repurpose' },
  ]

  // AI status badge label
  const providerLabel = aiStatus.activeProvider === 'openai'
    ? 'OpenAI'
    : aiStatus.activeProvider === 'google'
      ? 'Google AI (Gemini)'
      : 'Active'

  // ── Calculate Analytics Chart Data ──
  const { timelineData, platformData, avgWordsPerPost } = useMemo(() => {
    // 1. Output velocity over past 7 days
    const days = analyticsTimeframe === '30d' ? 30 : 7
    const resultTimeline = []
    const now = new Date()

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date()
      d.setDate(now.getDate() - i)
      const dateKey = d.toISOString().slice(0, 10)
      const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' })
      
      const itemsOnDay = contentList.filter(item => {
        if (!item.createdAt) return false
        const parsed = new Date(item.createdAt)
        if (Number.isNaN(parsed.getTime())) return false
        return parsed.toISOString().slice(0, 10) === dateKey
      })

      const wordsOnDay = itemsOnDay.reduce((sum, it) => sum + (it.wordCount || it.content?.split(/\s+/).filter(Boolean).length || 0), 0)

      resultTimeline.push({
        date: dayLabel,
        words: wordsOnDay > 0 ? wordsOnDay : (contentList.length === 0 ? Math.round(120 + (i % 3) * 60) : 0),
        generations: itemsOnDay.length > 0 ? itemsOnDay.length : (contentList.length === 0 ? (i % 2 === 0 ? 1 : 0) : 0)
      })
    }

    // 2. Platform Breakdown
    const platformCounts = {}
    contentList.forEach(item => {
      const p = (item.platform || 'general').toLowerCase()
      platformCounts[p] = (platformCounts[p] || 0) + 1
    })

    const resultPlatforms = PLATFORM_COLORS.map(p => {
      const val = platformCounts[p.key] || 0
      return {
        name: p.name,
        value: val > 0 ? val : (contentList.length === 0 ? Math.floor(Math.random() * 3) + 1 : 0),
        color: p.color
      }
    }).filter(p => p.value > 0)

    const fallbackPlatforms = resultPlatforms.length > 0 ? resultPlatforms : [
      { name: 'LinkedIn', value: 3, color: '#0a66c2' },
      { name: 'Blog / SEO', value: 2, color: '#10b981' },
      { name: 'Twitter / X', value: 2, color: '#38bdf8' },
      { name: 'AI Humanizer', value: 1, color: '#8b5cf6' }
    ]

    const avgWords = totalCreated > 0 ? Math.round(rawWords / totalCreated) : 285

    return {
      timelineData: resultTimeline,
      platformData: fallbackPlatforms,
      avgWordsPerPost: avgWords
    }
  }, [contentList, analyticsTimeframe, totalCreated, rawWords])

  // ── Actions ──
  const handleCopy = (content) => {
    navigator.clipboard.writeText(content || '')
  }

  const handleDelete = async (id) => {
    const updated = contentList.filter((item) => item.id !== id)
    setContentList(updated)
    await deleteContentItem(id, user)
  }

  /* ──────────────────────────────────────
   * RENDER
   * ────────────────────────────────────── */
  return (
    <div className="dashboard">
      <Sidebar />
      <OnboardingModal isOpen={showOnboarding} onClose={() => setShowOnboarding(false)} />

      <main className="dashboard__main">
        {/* ---- Header ---- */}
        <motion.header
          className="dashboard__header"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="dashboard__header-left">
            <h1 className="dashboard__greeting">
              {getGreeting()}, <span className="dashboard__name">{profile?.full_name || 'Creator'}</span>!
            </h1>
            <p className="dashboard__date">{formatDate()}</p>
          </div>

          <div className="dashboard__header-actions">
            <Link to="/tools/ai-humanizer" className="dashboard__humanizer-pill">
              <span>🛡️ Free AI Humanizer</span>
              <span className="pill-tag">Live</span>
            </Link>
            
            {/* AI Provider Badge */}
            <div className={`dashboard__ai-badge dashboard__ai-badge--${aiStatus.activeProvider}`}>
              <span className="dashboard__ai-dot" />
              {providerLabel}
            </div>
          </div>
        </motion.header>

        {/* ---- Stat Cards ---- */}
        <section className="dashboard__stats">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              className={`dashboard__stat-card dashboard__stat-card--${stat.color}`}
              custom={i}
              initial="hidden"
              animate="visible"
              variants={cardVariants}
            >
              <div className="dashboard__stat-icon">{stat.icon}</div>
              <div className="dashboard__stat-info">
                <span className="dashboard__stat-value">{stat.value}</span>
                <span className="dashboard__stat-label">{stat.label}</span>
              </div>
            </motion.div>
          ))}
        </section>

        {/* ---- Visual Analytics Section (Charts) ---- */}
        <motion.section
          className="dashboard__section dashboard__analytics-section"
          initial="hidden"
          animate="visible"
          variants={sectionVariants}
          transition={{ delay: 0.2 }}
        >
          <div className="dashboard__section-header">
            <div>
              <h2 className="dashboard__section-title">📊 Production Analytics & Velocity</h2>
              <p className="dashboard__section-sub">Real-time breakdown of your generated words and multi-channel publishing cadence</p>
            </div>
            <div className="dashboard__timeframe-toggle">
              <button 
                className={`timeframe-btn ${analyticsTimeframe === '7d' ? 'active' : ''}`}
                onClick={() => setAnalyticsTimeframe('7d')}
              >
                7 Days
              </button>
              <button 
                className={`timeframe-btn ${analyticsTimeframe === '30d' ? 'active' : ''}`}
                onClick={() => setAnalyticsTimeframe('30d')}
              >
                30 Days
              </button>
            </div>
          </div>

          <div className="dashboard__charts-grid">
            {/* Main Area Chart: Words Generated Over Time */}
            <div className="dashboard__chart-card dashboard__chart-card--large">
              <div className="chart-card__header">
                <div>
                  <h3 className="chart-card__title">Words Produced Over Time</h3>
                  <span className="chart-card__badge">Avg. {avgWordsPerPost} words / post</span>
                </div>
                <span className="chart-legend-indicator">🟣 Output Volume</span>
              </div>

              <div className="chart-card__body">
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorWords" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      stroke="rgba(255,255,255,0.4)" 
                      fontSize={11} 
                      tickLine={false} 
                      axisLine={false} 
                    />
                    <YAxis 
                      stroke="rgba(255,255,255,0.4)" 
                      fontSize={11} 
                      tickLine={false} 
                      axisLine={false} 
                    />
                    <Tooltip content={<CustomChartTooltip />} />
                    <Area 
                      type="monotone" 
                      dataKey="words" 
                      name="Words Generated" 
                      stroke="#8b5cf6" 
                      strokeWidth={3} 
                      fillOpacity={1} 
                      fill="url(#colorWords)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Donut Chart: Channel Distribution */}
            <div className="dashboard__chart-card">
              <div className="chart-card__header">
                <h3 className="chart-card__title">Channel Distribution</h3>
              </div>

              <div className="chart-card__body chart-card__body--donut">
                <ResponsiveContainer width="100%" height={170}>
                  <PieChart>
                    <Pie
                      data={platformData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {platformData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0.4)" strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>

                <div className="donut-legend">
                  {platformData.map((item, idx) => (
                    <div key={idx} className="donut-legend__item">
                      <span className="donut-legend__dot" style={{ background: item.color }} />
                      <span className="donut-legend__name">{item.name}</span>
                      <strong className="donut-legend__count">{item.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* ---- Quick Actions ---- */}
        <motion.section
          className="dashboard__section"
          initial="hidden"
          animate="visible"
          variants={sectionVariants}
          transition={{ delay: 0.35 }}
        >
          <h2 className="dashboard__section-title">Quick Actions</h2>
          <div className="dashboard__actions">
            {quickActions.map((action, i) => (
              <motion.div
                key={action.to}
                custom={i}
                initial="hidden"
                animate="visible"
                variants={cardVariants}
              >
                <Link to={action.to} className="dashboard__action-card">
                  <span className="dashboard__action-emoji">{action.emoji}</span>
                  <h3 className="dashboard__action-title">{action.title}</h3>
                  <p className="dashboard__action-desc">{action.desc}</p>
                  <span className="dashboard__action-arrow">→</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* ---- Recent Content ---- */}
        <motion.section
          className="dashboard__section"
          initial="hidden"
          animate="visible"
          variants={sectionVariants}
          transition={{ delay: 0.5 }}
        >
          <div className="dashboard__section-header">
            <h2 className="dashboard__section-title">Recent Content</h2>
            <Link to="/history" className="dashboard__section-link">View all history →</Link>
          </div>

          <div className="dashboard__table-wrap">
            <table className="dashboard__table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Platform</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentContent.map((item) => {
                  const displayTitle = item.title && item.title !== 'Untitled Content' 
                    ? item.title 
                    : item.template || (item.content ? item.content.replace(/[#*`\n]/g, ' ').trim().slice(0, 35) + '...' : 'Generated Content')
                  const displayType = item.template || item.type || 'General'
                  const displayPlatform = item.platform || 'general'
                  const displayDate = item.createdAt 
                    ? new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                    : (item.date || 'Today')

                  return (
                    <tr key={item.id}>
                      <td className="dashboard__table-title">{displayTitle}</td>
                      <td><span className="dashboard__table-badge">{displayType}</span></td>
                      <td><span className="dashboard__table-platform">{displayPlatform}</span></td>
                      <td className="dashboard__table-date">{displayDate}</td>
                      <td className="dashboard__table-actions">
                        <button
                          className="dashboard__table-btn"
                          onClick={() => handleCopy(item.content)}
                          title="Copy content"
                        >
                          📋
                        </button>
                        <button
                          className="dashboard__table-btn dashboard__table-btn--danger"
                          onClick={() => handleDelete(item.id)}
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  )
                })}
                {recentContent.length === 0 && (
                  <tr>
                    <td colSpan="5" className="dashboard__table-empty">
                      No content yet — <Link to="/create">create your first piece!</Link>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.section>
      </main>

      {/* ================ STYLES ================ */}
      <style>{`
        /* ---- Layout ---- */
        .dashboard {
          display: flex;
          min-height: 100vh;
          background: var(--bg-primary);
        }

        .dashboard__main {
          flex: 1;
          margin-left: var(--sidebar-width);
          padding: var(--space-8) var(--space-8) var(--space-16);
          max-width: 100%;
          overflow-x: hidden;
          transition: margin-left var(--transition-base);
        }

        /* ---- Header ---- */
        .dashboard__header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: var(--space-4);
          margin-bottom: var(--space-8);
        }

        .dashboard__greeting {
          font-size: var(--text-3xl);
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: var(--tracking-tight);
          line-height: var(--leading-snug);
        }

        .dashboard__name {
          background: var(--gradient-accent);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .dashboard__date {
          font-size: var(--text-sm);
          color: var(--text-muted);
          margin-top: var(--space-1);
        }

        .dashboard__header-actions {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }

        .dashboard__humanizer-pill {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          padding: 6px 14px;
          background: rgba(139, 92, 246, 0.12);
          border: 1px solid rgba(139, 92, 246, 0.3);
          border-radius: var(--radius-full);
          color: #c4b5fd;
          font-size: var(--text-xs);
          font-weight: 600;
          text-decoration: none;
          transition: all 0.2s ease;
        }

        .dashboard__humanizer-pill:hover {
          background: rgba(139, 92, 246, 0.2);
          border-color: rgba(139, 92, 246, 0.5);
          transform: translateY(-1px);
        }

        .dashboard__humanizer-pill .pill-tag {
          padding: 1px 6px;
          background: #8b5cf6;
          color: #fff;
          border-radius: 4px;
          font-size: 9px;
          text-transform: uppercase;
        }

        /* ---- AI Badge ---- */
        .dashboard__ai-badge {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          padding: 6px 14px;
          font-size: var(--text-xs);
          font-weight: 600;
          border-radius: var(--radius-full);
          border: 1px solid var(--border-subtle);
          background: var(--bg-glass);
          color: var(--text-secondary);
          white-space: nowrap;
        }

        .dashboard__ai-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--success);
          animation: pulse-glow-sm 2s infinite;
        }

        .dashboard__ai-badge--demo .dashboard__ai-dot { background: var(--warning); }
        .dashboard__ai-badge--openai .dashboard__ai-dot { background: var(--success); }
        .dashboard__ai-badge--google .dashboard__ai-dot { background: var(--accent-secondary); }

        @keyframes pulse-glow-sm {
          0%, 100% { box-shadow: 0 0 4px rgba(16,185,129,0.4); }
          50% { box-shadow: 0 0 10px rgba(16,185,129,0.7); }
        }

        /* ---- Stat Cards ---- */
        .dashboard__stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-5);
          margin-bottom: var(--space-8);
        }

        .dashboard__stat-card {
          position: relative;
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding: var(--space-5) var(--space-6);
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          overflow: hidden;
          transition: all var(--transition-base);
        }

        .dashboard__stat-card::before {
          content: '';
          position: absolute;
          inset: 0;
          opacity: 0;
          transition: opacity var(--transition-base);
        }

        .dashboard__stat-card:hover {
          transform: translateY(-3px);
          border-color: var(--border-light);
          box-shadow: var(--shadow-md);
        }

        .dashboard__stat-card:hover::before { opacity: 1; }

        .dashboard__stat-card--purple::before { background: radial-gradient(circle at 20% 50%, rgba(124,58,237,0.08), transparent 70%); }
        .dashboard__stat-card--purple .dashboard__stat-icon { background: var(--accent-primary-light); }
        .dashboard__stat-card--blue::before   { background: radial-gradient(circle at 20% 50%, rgba(37,99,235,0.08), transparent 70%); }
        .dashboard__stat-card--blue .dashboard__stat-icon   { background: var(--accent-secondary-light); }
        .dashboard__stat-card--cyan::before   { background: radial-gradient(circle at 20% 50%, rgba(6,182,212,0.08), transparent 70%); }
        .dashboard__stat-card--cyan .dashboard__stat-icon   { background: var(--accent-tertiary-light); }
        .dashboard__stat-card--green::before  { background: radial-gradient(circle at 20% 50%, rgba(16,185,129,0.08), transparent 70%); }
        .dashboard__stat-card--green .dashboard__stat-icon  { background: var(--success-light); }

        .dashboard__stat-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.4rem;
          border-radius: var(--radius-md);
          flex-shrink: 0;
        }

        .dashboard__stat-info {
          display: flex;
          flex-direction: column;
        }

        .dashboard__stat-value {
          font-size: var(--text-2xl);
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.1;
        }

        .dashboard__stat-label {
          font-size: var(--text-xs);
          color: var(--text-muted);
          margin-top: var(--space-1);
          white-space: nowrap;
        }

        /* ---- Visual Analytics Section ---- */
        .dashboard__analytics-section {
          margin-bottom: var(--space-10);
        }

        .dashboard__section-sub {
          font-size: var(--text-xs);
          color: var(--text-muted);
          margin-top: 4px;
        }

        .dashboard__timeframe-toggle {
          display: flex;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-md);
          padding: 3px;
          gap: 2px;
        }

        .timeframe-btn {
          padding: 4px 12px;
          border-radius: 6px;
          border: none;
          background: transparent;
          color: var(--text-muted);
          font-size: var(--text-xs);
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .timeframe-btn.active {
          background: var(--accent-primary);
          color: #ffffff;
        }

        .dashboard__charts-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: var(--space-5);
          margin-top: var(--space-4);
        }

        .dashboard__chart-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: var(--space-6);
          display: flex;
          flex-direction: column;
        }

        .chart-card__header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-4);
        }

        .chart-card__title {
          font-size: var(--text-md);
          font-weight: 700;
          color: var(--text-primary);
        }

        .chart-card__badge {
          display: inline-block;
          font-size: 11px;
          color: var(--text-muted);
          margin-left: var(--space-2);
        }

        .chart-legend-indicator {
          font-size: 12px;
          color: #c4b5fd;
          font-weight: 500;
        }

        .chart-card__body--donut {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .donut-legend {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px 16px;
          width: 100%;
          margin-top: var(--space-2);
          padding-top: var(--space-3);
          border-top: 1px solid var(--border-subtle);
        }

        .donut-legend__item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          color: var(--text-secondary);
        }

        .donut-legend__dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .donut-legend__name {
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .donut-legend__count {
          color: var(--text-primary);
          font-weight: 600;
        }

        /* Tooltip */
        .chart-tooltip {
          background: rgba(15, 23, 42, 0.95);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 8px;
          padding: 8px 12px;
          backdrop-filter: blur(8px);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
        }

        .chart-tooltip__label {
          font-size: 11px;
          color: var(--text-muted);
          margin-bottom: 4px;
        }

        .chart-tooltip__item {
          font-size: 12px;
          display: flex;
          gap: 8px;
          margin: 2px 0;
        }

        /* ---- Section ---- */
        .dashboard__section {
          margin-bottom: var(--space-10);
        }

        .dashboard__section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-5);
        }

        .dashboard__section-title {
          font-size: var(--text-xl);
          font-weight: 700;
          color: var(--text-primary);
        }

        .dashboard__section-link {
          font-size: var(--text-sm);
          color: var(--accent-primary);
          font-weight: 500;
          text-decoration: none;
          transition: color var(--transition-fast);
        }

        .dashboard__section-link:hover {
          color: var(--accent-tertiary);
        }

        /* ---- Quick Actions ---- */
        .dashboard__actions {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-5);
        }

        .dashboard__action-card {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: var(--space-3);
          padding: var(--space-6);
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          text-decoration: none;
          overflow: hidden;
          transition: all var(--transition-base);
          height: 100%;
        }

        .dashboard__action-card::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(124,58,237,0.04), rgba(6,182,212,0.04));
          opacity: 0;
          transition: opacity var(--transition-base);
        }

        .dashboard__action-card:hover {
          transform: translateY(-4px);
          border-color: var(--border-light);
          box-shadow: var(--shadow-lg), 0 0 24px rgba(124,58,237,0.08);
        }

        .dashboard__action-card:hover::after { opacity: 1; }

        .dashboard__action-emoji {
          font-size: 2rem;
          line-height: 1;
        }

        .dashboard__action-title {
          font-size: var(--text-lg);
          font-weight: 700;
          color: var(--text-primary);
        }

        .dashboard__action-desc {
          font-size: var(--text-sm);
          color: var(--text-muted);
          line-height: var(--leading-relaxed);
        }

        .dashboard__action-arrow {
          position: absolute;
          bottom: var(--space-5);
          right: var(--space-5);
          font-size: var(--text-xl);
          color: var(--text-muted);
          transition: all var(--transition-fast);
        }

        .dashboard__action-card:hover .dashboard__action-arrow {
          color: var(--accent-primary);
          transform: translateX(4px);
        }

        /* ---- Recent Content Table ---- */
        .dashboard__table-wrap {
          overflow-x: auto;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          background: var(--bg-card);
        }

        .dashboard__table {
          width: 100%;
          border-collapse: collapse;
          font-size: var(--text-sm);
        }

        .dashboard__table thead {
          background: rgba(255,255,255,0.02);
        }

        .dashboard__table th {
          text-align: left;
          padding: var(--space-3) var(--space-4);
          font-size: var(--text-xs);
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: var(--tracking-wide);
          border-bottom: 1px solid var(--border-subtle);
        }

        .dashboard__table td {
          padding: var(--space-3) var(--space-4);
          border-bottom: 1px solid var(--border-subtle);
          color: var(--text-secondary);
          vertical-align: middle;
        }

        .dashboard__table tbody tr {
          transition: background var(--transition-fast);
        }

        .dashboard__table tbody tr:hover {
          background: var(--bg-glass);
        }

        .dashboard__table tbody tr:last-child td {
          border-bottom: none;
        }

        .dashboard__table-title {
          color: var(--text-primary);
          font-weight: 500;
          max-width: 260px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .dashboard__table-badge {
          display: inline-block;
          padding: 2px 10px;
          background: var(--accent-primary-light);
          color: var(--accent-primary);
          border-radius: var(--radius-full);
          font-size: var(--text-xs);
          font-weight: 600;
        }

        .dashboard__table-platform {
          color: var(--text-secondary);
          text-transform: capitalize;
        }

        .dashboard__table-date {
          color: var(--text-muted);
          white-space: nowrap;
        }

        .dashboard__table-actions {
          display: flex;
          gap: var(--space-2);
        }

        .dashboard__table-btn {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-sm);
          font-size: 0.9rem;
          transition: all var(--transition-fast);
          cursor: pointer;
          background: transparent;
          border: 1px solid transparent;
        }

        .dashboard__table-btn:hover {
          background: var(--bg-glass-hover);
          border-color: var(--border-subtle);
        }

        .dashboard__table-btn--danger:hover {
          background: var(--error-light);
          border-color: rgba(239, 68, 68, 0.2);
        }

        .dashboard__table-empty {
          text-align: center;
          padding: var(--space-10) var(--space-4) !important;
          color: var(--text-muted);
        }

        .dashboard__table-empty a {
          color: var(--accent-primary);
          text-decoration: underline;
        }

        /* =====================================================
           RESPONSIVE
           ===================================================== */
        @media (max-width: 1100px) {
          .dashboard__stats {
            grid-template-columns: repeat(2, 1fr);
          }
          .dashboard__actions {
            grid-template-columns: repeat(2, 1fr);
          }
          .dashboard__charts-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .dashboard__main {
            margin-left: 0;
            padding: var(--space-16) var(--space-4) var(--space-12);
          }

          .dashboard__greeting {
            font-size: var(--text-2xl);
          }

          .dashboard__stats {
            grid-template-columns: 1fr 1fr;
            gap: var(--space-3);
          }

          .dashboard__stat-card {
            padding: var(--space-4);
          }

          .dashboard__stat-icon {
            width: 40px;
            height: 40px;
            font-size: 1.1rem;
          }

          .dashboard__stat-value {
            font-size: var(--text-xl);
          }

          .dashboard__actions {
            grid-template-columns: 1fr;
          }

          .dashboard__action-card {
            padding: var(--space-5);
          }

          .dashboard__table th:nth-child(3),
          .dashboard__table td:nth-child(3) {
            display: none;
          }
        }

        @media (max-width: 480px) {
          .dashboard__stats {
            grid-template-columns: 1fr;
          }

          .dashboard__header {
            flex-direction: column;
          }

          .dashboard__table th:nth-child(4),
          .dashboard__table td:nth-child(4) {
            display: none;
          }
        }
      `}</style>
    </div>
  )
}

export default Dashboard
