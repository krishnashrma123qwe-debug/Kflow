import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../contexts/AuthContext'
import { getAIStatus } from '../lib/ai-engine'
import Sidebar from '../components/dashboard/Sidebar'

/**
 * Dashboard — Main landing page after login
 * Shows stats, quick actions, recent content, and AI provider status
 */

// ── Animation variants ──
const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] },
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

// ── Mock recent content (falls back when nothing in localStorage) ──
const MOCK_CONTENT = [
  { id: '1', title: 'LinkedIn Growth Strategy Post', type: 'Post', platform: 'LinkedIn', date: '2026-07-08', content: 'I made a mistake that cost me 6 months...' },
  { id: '2', title: 'Product Launch Tweet Thread', type: 'Thread', platform: 'Twitter', date: '2026-07-07', content: 'Excited to announce our new feature...' },
  { id: '3', title: 'Weekly Newsletter #42', type: 'Email', platform: 'Email', date: '2026-07-06', content: 'Hey there, I\'ll keep this short...' },
  { id: '4', title: 'Instagram Reel Script', type: 'Script', platform: 'Instagram', date: '2026-07-05', content: 'Stop scrolling! Here\'s why...' },
  { id: '5', title: 'Blog: Content Marketing in 2026', type: 'Article', platform: 'Blog', date: '2026-07-04', content: 'Content marketing isn\'t dead...' },
]

function Dashboard() {
  const { profile } = useAuth()
  const aiStatus = useMemo(() => getAIStatus(), [])

  // Load content history from localStorage (saved by other pages) or use mock
  const [recentContent, setRecentContent] = useState([])

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('cf_content_history') || '[]')
      setRecentContent(stored.length > 0 ? stored.slice(0, 6) : MOCK_CONTENT)
    } catch {
      setRecentContent(MOCK_CONTENT)
    }
  }, [])

  // Stats derived from localStorage / profile
  const totalCreated = (() => {
    try {
      const stored = JSON.parse(localStorage.getItem('cf_content_history') || '[]')
      return stored.length || 0
    } catch { return 0 }
  })()

  const wordsGenerated = (() => {
    try {
      const stored = JSON.parse(localStorage.getItem('cf_content_history') || '[]')
      if (stored.length === 0) return '0'
      const total = stored.reduce((sum, item) => sum + (item.wordCount || item.content?.split(/\s+/).length || 0), 0)
      return total > 1000 ? `${(total / 1000).toFixed(1)}k` : total.toString()
    } catch { return '0' }
  })()

  const creditsRemaining = profile?.credits_remaining ?? 50
  const timeSaved = `${Math.round(totalCreated * 0.4)}h`

  // Stat cards config
  const stats = [
    { icon: '📝', label: 'Total Content Created', value: totalCreated, color: 'purple' },
    { icon: '📊', label: 'Words Generated', value: wordsGenerated, color: 'blue' },
    { icon: '⚡', label: 'Credits Remaining', value: creditsRemaining, color: 'cyan' },
    { icon: '⏱️', label: 'Time Saved', value: timeSaved, color: 'green' },
  ]

  // Quick actions
  const quickActions = [
    { emoji: '✍️', title: 'Create New Content', desc: 'Generate AI-powered content for any platform', to: '/create' },
    { emoji: '📁', title: 'Browse Templates', desc: 'Start from proven, high-converting templates', to: '/templates' },
    { emoji: '🔄', title: 'Repurpose Content', desc: 'Turn one piece into multi-platform magic', to: '/repurpose' },
  ]

  // AI status badge label
  const providerLabel = aiStatus.activeProvider === 'openai'
    ? 'OpenAI'
    : aiStatus.activeProvider === 'google'
      ? 'Google AI'
      : 'Demo Mode'

  // ── Actions ──
  const handleCopy = (content) => {
    navigator.clipboard.writeText(content || '').then(() => {
      // Could show a toast here
    })
  }

  const handleDelete = (id) => {
    const updated = recentContent.filter((item) => item.id !== id)
    setRecentContent(updated)
    try { localStorage.setItem('cf_content_history', JSON.stringify(updated)) } catch {}
  }

  /* ──────────────────────────────────────
   * RENDER
   * ────────────────────────────────────── */
  return (
    <div className="dashboard">
      <Sidebar />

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

          {/* AI Provider Badge */}
          <div className={`dashboard__ai-badge dashboard__ai-badge--${aiStatus.activeProvider}`}>
            <span className="dashboard__ai-dot" />
            {providerLabel}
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
            <Link to="/history" className="dashboard__section-link">View all →</Link>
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
                {recentContent.map((item) => (
                  <tr key={item.id}>
                    <td className="dashboard__table-title">{item.title}</td>
                    <td><span className="dashboard__table-badge">{item.type}</span></td>
                    <td><span className="dashboard__table-platform">{item.platform}</span></td>
                    <td className="dashboard__table-date">{item.date}</td>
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
                ))}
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

        /* ---- AI Badge ---- */
        .dashboard__ai-badge {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-2) var(--space-4);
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
          margin-bottom: var(--space-10);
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

        /* Color variants */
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
          margin-bottom: var(--space-5);
        }

        .dashboard__section-header .dashboard__section-title {
          margin-bottom: 0;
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
          grid-template-columns: repeat(3, 1fr);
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
        }

        .dashboard__table-btn:hover {
          background: var(--bg-glass-hover);
        }

        .dashboard__table-btn--danger:hover {
          background: var(--error-light);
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
