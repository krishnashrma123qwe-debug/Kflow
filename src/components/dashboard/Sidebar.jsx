import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

/**
 * Sidebar — Collapsible dashboard navigation
 * Features: logo, nav links, active state, credits bar, user profile, mobile drawer
 */
function Sidebar() {
  const { profile, signOut } = useAuth()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const touchStartX = useRef(null)

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e) => {
    if (touchStartX.current !== null && e.changedTouches[0].clientX < touchStartX.current - 80) {
      setMobileOpen(false)
    }
    touchStartX.current = null
  }

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  // Close mobile drawer on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) setMobileOpen(false)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Navigation items
  const navItems = [
    { emoji: '📊', label: 'Dashboard', path: '/dashboard' },
    { emoji: '✍️', label: 'Create Content', path: '/create' },
    { emoji: '📄', label: 'AI Document Editor', path: '/editor', badge: 'PRO' },
    { emoji: '📁', label: 'Templates', path: '/templates' },
    { emoji: '📋', label: 'History', path: '/history' },
    { emoji: '📅', label: 'Calendar', path: '/calendar' },
    { emoji: '🔄', label: 'Repurpose', path: '/repurpose', badge: 'PRO' },
    { emoji: '⚙️', label: 'Settings', path: '/settings' },
  ]

  // Credits progress
  const creditsUsed = profile?.credits_remaining ?? 0
  const creditsLimit = profile?.credits_monthly_limit ?? 50
  const creditsPct = creditsLimit > 0 ? Math.min(100, Math.max(0, Math.round((creditsUsed / creditsLimit) * 100))) : 0
  const isFreeTier = profile?.plan_tier === 'free'

  // User initials for avatar fallback
  const fullName = profile?.full_name || 'User'
  const initials = fullName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  /* --------------------------------------------------------
   * Render helpers
   * ------------------------------------------------------ */
  const renderNav = () => (
    <nav className="sidebar__nav">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path
        return (
          <Link
            key={item.path}
            to={item.path}
            className={`sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
            title={collapsed ? item.label : undefined}
          >
            <span className="sidebar__link-icon">{item.emoji}</span>
            {!collapsed && (
              <span className="sidebar__link-label">
                {item.label}
                {item.badge && <span className="sidebar__pro-badge">{item.badge}</span>}
              </span>
            )}
            {isActive && <span className="sidebar__link-indicator" />}
          </Link>
        )
      })}
    </nav>
  )

  const renderCredits = () => (
    <div className="sidebar__credits">
      {!collapsed && (
        <>
          <div className="sidebar__credits-header">
            <span className="sidebar__credits-label">Credits</span>
            <span className="sidebar__credits-value">
              {creditsUsed} / {creditsLimit}
            </span>
          </div>
          <div className="sidebar__credits-bar">
            <div
              className="sidebar__credits-fill"
              style={{ width: `${creditsPct}%` }}
            />
          </div>
        </>
      )}
      {collapsed && (
        <div className="sidebar__credits-icon" title={`${creditsUsed}/${creditsLimit} credits`}>
          ⚡
        </div>
      )}
    </div>
  )

  const renderUpgrade = () =>
    isFreeTier &&
    !collapsed && (
      <Link to="/pricing" className="sidebar__upgrade">
        🚀 Upgrade Plan
      </Link>
    )

  const renderUser = () => (
    <div className="sidebar__user">
      <div className="sidebar__avatar">
        {profile?.avatar_url ? (
          <img src={profile.avatar_url} alt={fullName} className="sidebar__avatar-img" />
        ) : (
          initials
        )}
      </div>
      {!collapsed && (
        <div className="sidebar__user-info">
          <span className="sidebar__user-name">{fullName}</span>
          <span className="sidebar__user-plan">{profile?.plan_tier || 'free'} plan</span>
        </div>
      )}
      {!collapsed && (
        <button className="sidebar__logout" onClick={signOut} title="Sign out">
          ↗
        </button>
      )}
    </div>
  )

  /* --------------------------------------------------------
   * JSX
   * ------------------------------------------------------ */
  return (
    <>
      {/* Mobile hamburger button — visible < 768px */}
      <button
        className={`sidebar__hamburger ${mobileOpen ? 'sidebar__hamburger--open' : ''}`}
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
      >
        <span /><span /><span />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="sidebar__overlay" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''} ${mobileOpen ? 'sidebar--mobile-open' : ''}`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Logo */}
        <div className="sidebar__logo">
          <Link to="/dashboard" className="sidebar__logo-link">
            <span className="sidebar__logo-icon">⚡</span>
            {!collapsed && <span className="sidebar__logo-text">Kflow-ai</span>}
          </Link>
          {/* Collapse toggle — desktop only */}
          <button
            className="sidebar__toggle"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? '»' : '«'}
          </button>
          {/* Close button — mobile only */}
          {mobileOpen && (
            <button className="sidebar__close" onClick={() => setMobileOpen(false)} aria-label="Close menu">
              ✕
            </button>
          )}
        </div>

        <div className="sidebar__divider" />

        {/* Navigation links */}
        {renderNav()}

        {/* Bottom section */}
        <div className="sidebar__bottom">
          {renderCredits()}
          {renderUpgrade()}
          <div className="sidebar__divider" />
          {renderUser()}
        </div>
      </aside>

      {/* ---- Styles ---- */}
      <style>{`
        /* =====================================================
           SIDEBAR — Layout & Positioning
           ===================================================== */
        .sidebar {
          position: fixed;
          top: 0;
          left: 0;
          height: 100vh;
          width: var(--sidebar-width);
          background: var(--bg-secondary);
          border-right: 1px solid var(--border-subtle);
          display: flex;
          flex-direction: column;
          z-index: var(--z-sticky);
          transition: width var(--transition-base), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          overflow: hidden;
        }

        .sidebar--collapsed {
          width: var(--sidebar-collapsed);
        }

        /* ---- Logo ---- */
        .sidebar__logo {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-5) var(--space-4);
          min-height: var(--navbar-height);
        }

        .sidebar__logo-link {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          text-decoration: none;
          overflow: hidden;
        }

        .sidebar__logo-icon {
          font-size: 1.5rem;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          background: var(--gradient-primary);
          border-radius: var(--radius-md);
        }

        .sidebar__logo-text {
          font-size: var(--text-lg);
          font-weight: 800;
          background: var(--gradient-accent);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          white-space: nowrap;
          letter-spacing: var(--tracking-tight);
        }

        /* ---- Toggle / Close ---- */
        .sidebar__toggle {
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-sm);
          color: var(--text-muted);
          font-size: var(--text-sm);
          transition: all var(--transition-fast);
          flex-shrink: 0;
        }

        .sidebar__toggle:hover {
          background: var(--bg-glass-hover);
          color: var(--text-primary);
        }

        .sidebar__close {
          display: none;
          width: 28px;
          height: 28px;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-sm);
          color: var(--text-muted);
          font-size: var(--text-base);
          transition: all var(--transition-fast);
        }

        .sidebar__close:hover {
          background: var(--bg-glass-hover);
          color: var(--text-primary);
        }

        .sidebar__divider {
          height: 1px;
          background: var(--border-subtle);
          margin: 0 var(--space-4);
          flex-shrink: 0;
        }

        /* ---- Navigation ---- */
        .sidebar__nav {
          flex: 1;
          overflow-y: auto;
          padding: var(--space-3) var(--space-3);
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }

        .sidebar__link {
          position: relative;
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-3) var(--space-3);
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          text-decoration: none;
          font-size: var(--text-sm);
          font-weight: 500;
          transition: all var(--transition-fast);
          white-space: nowrap;
          overflow: hidden;
        }

        .sidebar__link:hover {
          background: var(--bg-glass-hover);
          color: var(--text-primary);
        }

        .sidebar__link--active {
          background: var(--accent-primary-light);
          color: var(--accent-primary);
        }

        .sidebar__link--active:hover {
          background: var(--accent-primary-light);
          color: var(--accent-primary);
        }

        .sidebar__link-icon {
          font-size: 1.15rem;
          flex-shrink: 0;
          width: 24px;
          text-align: center;
          line-height: 1;
        }

        .sidebar__link-label {
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .sidebar__pro-badge {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: #fff;
          font-size: 0.62rem;
          font-weight: 800;
          padding: 2px 6px;
          border-radius: 4px;
          margin-left: 6px;
          letter-spacing: 0.05em;
          line-height: 1;
        }

        .sidebar__link-indicator {
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 3px;
          height: 60%;
          background: var(--accent-primary);
          border-radius: var(--radius-full);
        }

        /* ---- Bottom Section ---- */
        .sidebar__bottom {
          margin-top: auto;
          padding: var(--space-3) var(--space-3) var(--space-4);
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        /* ---- Credits ---- */
        .sidebar__credits {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }

        .sidebar__credits-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .sidebar__credits-label {
          font-size: var(--text-xs);
          color: var(--text-muted);
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: var(--tracking-wide);
        }

        .sidebar__credits-value {
          font-size: var(--text-xs);
          color: var(--text-secondary);
          font-weight: 600;
        }

        .sidebar__credits-bar {
          width: 100%;
          height: 5px;
          background: var(--bg-glass);
          border-radius: var(--radius-full);
          overflow: hidden;
        }

        .sidebar__credits-fill {
          height: 100%;
          background: var(--gradient-accent);
          border-radius: var(--radius-full);
          transition: width var(--transition-slow);
        }

        .sidebar__credits-icon {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
          border-radius: var(--radius-md);
          background: var(--bg-glass);
          margin: 0 auto;
          cursor: default;
        }

        /* ---- Upgrade ---- */
        .sidebar__upgrade {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-2);
          padding: var(--space-2) var(--space-3);
          background: var(--gradient-primary);
          border-radius: var(--radius-md);
          color: white;
          font-size: var(--text-xs);
          font-weight: 600;
          text-decoration: none;
          transition: all var(--transition-base);
          box-shadow: 0 0 16px rgba(16, 185, 129, 0.2);
        }

        .sidebar__upgrade:hover {
          transform: translateY(-1px);
          box-shadow: var(--shadow-glow);
          color: white;
        }

        /* ---- User ---- */
        .sidebar__user {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-2) var(--space-2);
          border-radius: var(--radius-md);
          transition: background var(--transition-fast);
        }

        .sidebar__user:hover {
          background: var(--bg-glass);
        }

        .sidebar__avatar {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-full);
          background: var(--gradient-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: var(--text-xs);
          color: white;
          flex-shrink: 0;
          overflow: hidden;
        }

        .sidebar__avatar-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .sidebar__user-info {
          display: flex;
          flex-direction: column;
          overflow: hidden;
          flex: 1;
        }

        .sidebar__user-name {
          font-size: var(--text-sm);
          font-weight: 600;
          color: var(--text-primary);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .sidebar__user-plan {
          font-size: var(--text-xs);
          color: var(--text-muted);
          text-transform: capitalize;
        }

        .sidebar__logout {
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-sm);
          color: var(--text-muted);
          font-size: var(--text-sm);
          transition: all var(--transition-fast);
          flex-shrink: 0;
        }

        .sidebar__logout:hover {
          background: var(--error-light);
          color: var(--error);
        }

        /* ---- Hamburger (mobile) ---- */
        .sidebar__hamburger {
          display: none;
          position: fixed;
          top: var(--space-4);
          left: var(--space-4);
          z-index: calc(var(--z-sticky) + 1);
          width: 40px;
          height: 40px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .sidebar__hamburger:hover {
          background: var(--bg-glass-hover);
        }

        .sidebar__hamburger span {
          display: block;
          width: 18px;
          height: 2px;
          background: var(--text-primary);
          border-radius: 2px;
          transition: all 0.3s ease;
        }

        .sidebar__hamburger--open span:nth-child(1) {
          transform: rotate(45deg) translate(5px, 5px);
        }
        
        .sidebar__hamburger--open span:nth-child(2) {
          opacity: 0;
        }
        
        .sidebar__hamburger--open span:nth-child(3) {
          transform: rotate(-45deg) translate(5px, -5px);
        }

        /* ---- Overlay (mobile) ---- */
        .sidebar__overlay {
          display: none;
          position: fixed;
          inset: 0;
          background: var(--bg-overlay);
          backdrop-filter: blur(4px);
          z-index: calc(var(--z-sticky) - 1);
        }

        /* =====================================================
           RESPONSIVE — Mobile < 768px
           ===================================================== */
        @media (max-width: 768px) {
          .sidebar {
            transform: translateX(-100%);
            width: var(--sidebar-width);
            box-shadow: var(--shadow-xl);
          }

          .sidebar--collapsed {
            width: var(--sidebar-width);
          }

          .sidebar--mobile-open {
            transform: translateX(0);
          }

          .sidebar__hamburger {
            display: flex;
          }

          .sidebar__overlay {
            display: block;
          }

          .sidebar__toggle {
            display: none;
          }

          .sidebar__close {
            display: flex;
          }
        }
      `}</style>
    </>
  )
}

export default Sidebar
