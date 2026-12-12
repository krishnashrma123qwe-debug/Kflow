import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TEMPLATE_CATEGORIES, TEMPLATES } from '../lib/templates'
import { useAuth } from '../contexts/AuthContext'
import Sidebar from '../components/dashboard/Sidebar'
import UpgradeModal from '../components/UpgradeModal'
import { motion } from 'framer-motion'

export default function TemplatesPage() {
  const { profile } = useAuth()
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)
  const [requiredCredits, setRequiredCredits] = useState(5)
  const [isProLock, setIsProLock] = useState(false)
  const navigate = useNavigate()

  const isFreeTier = profile?.plan_tier === 'free'
  const categories = [{ id: 'all', name: 'All Templates', icon: '⚡' }, ...TEMPLATE_CATEGORIES]

  const filteredTemplates = TEMPLATES.filter(tmpl => {
    const matchesCategory = selectedCategory === 'all' || tmpl.category === selectedCategory
    const matchesSearch = tmpl.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          tmpl.description.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const handleSelectTemplate = (tmpl) => {
    const isPro = tmpl.creditCost >= 5 || tmpl.category === 'marketing' || tmpl.category === 'ecommerce' || tmpl.category === 'ads'
    if (isPro && isFreeTier) {
      setRequiredCredits(tmpl.creditCost)
      setIsProLock(true)
      setShowUpgradeModal(true)
      return
    }
    navigate('/create', { state: { templateId: tmpl.id } })
  }

  return (
    <>
      <Sidebar />
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        requiredCredits={requiredCredits} 
        currentCredits={profile?.credits_remaining ?? 0} 
        isProLock={isProLock}
      />
      <main className="templates-page">
        <header className="templates-page__header">
          <div>
            <h1 className="templates-page__title">📁 Template Library</h1>
            <p className="templates-page__subtitle">Choose from 50+ professionally crafted templates to jumpstart your creation</p>
          </div>
          <div className="templates-page__search-wrap">
            <input 
              type="text" 
              className="input templates-page__search" 
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </header>

        {/* Category Tabs */}
        <div className="templates-page__categories">
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`chip ${selectedCategory === cat.id ? 'chip--active' : ''}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>

        {/* Grid of Templates */}
        <div className="templates-page__grid">
          {filteredTemplates.map((tmpl, i) => {
            const isPro = tmpl.creditCost >= 5 || tmpl.category === 'marketing' || tmpl.category === 'ecommerce' || tmpl.category === 'ads'
            return (
              <motion.div
                key={tmpl.id}
                className="card card--interactive templates-page__card"
                onClick={() => handleSelectTemplate(tmpl)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.02 }}
              >
                <div className="templates-page__card-header">
                  <span className="templates-page__card-icon">
                    {categories.find(c => c.id === tmpl.category)?.icon || '📝'}
                  </span>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    {isPro && (
                      <span className="badge badge--success" style={{ background: '#10b981', color: '#fff', fontWeight: 800, fontSize: '0.65rem' }}>
                        PRO
                      </span>
                    )}
                    <span className="badge badge--primary">{tmpl.creditCost} credits</span>
                  </div>
                </div>
                <h3 className="templates-page__card-title">{tmpl.name}</h3>
                <p className="templates-page__card-desc">{tmpl.description}</p>
                <span className="templates-page__card-action">Use template →</span>
              </motion.div>
            )
          })}

          {filteredTemplates.length === 0 && (
            <div className="templates-page__empty">
              <span>🔍</span>
              <h4>No templates found</h4>
              <p>Try matching with another category or clearing your search filter</p>
            </div>
          )}
        </div>
      </main>

      <style>{`
        .templates-page {
          flex: 1;
          margin-left: var(--sidebar-width);
          padding: var(--space-8);
          position: relative;
          z-index: 1;
          min-height: 100vh;
        }

        .templates-page__header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-8);
          flex-wrap: wrap;
          gap: var(--space-4);
        }

        .templates-page__title {
          font-size: var(--text-3xl);
          margin-bottom: var(--space-2);
        }

        .templates-page__subtitle {
          color: var(--text-muted);
          font-size: var(--text-sm);
        }

        .templates-page__search-wrap {
          width: 320px;
          max-width: 100%;
        }

        .templates-page__search {
          width: 100%;
        }

        .templates-page__categories {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-2);
          margin-bottom: var(--space-8);
          padding-bottom: var(--space-2);
          border-bottom: 1px solid var(--border-subtle);
        }

        .templates-page__grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: var(--space-6);
        }

        .templates-page__card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: var(--space-3);
          position: relative;
        }

        .templates-page__card-header {
          display: flex;
          justify-content: space-between;
          width: 100%;
          align-items: center;
        }

        .templates-page__card-icon {
          font-size: var(--text-2xl);
        }

        .templates-page__card-title {
          font-size: var(--text-base);
          font-weight: 700;
          color: var(--text-primary);
        }

        .templates-page__card-desc {
          font-size: var(--text-sm);
          color: var(--text-muted);
          line-height: var(--leading-relaxed);
          flex-grow: 1;
        }

        .templates-page__card-action {
          font-size: var(--text-xs);
          font-weight: 600;
          color: var(--accent-primary);
          margin-top: var(--space-2);
          transition: color var(--transition-fast);
        }

        .templates-page__card:hover .templates-page__card-action {
          color: var(--accent-tertiary);
        }

        .templates-page__empty {
          grid-column: 1 / -1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: var(--space-16) 0;
          gap: var(--space-3);
        }

        .templates-page__empty span {
          font-size: 3rem;
        }

        .templates-page__empty h4 {
          color: var(--text-secondary);
        }

        .templates-page__empty p {
          color: var(--text-muted);
          font-size: var(--text-sm);
        }

        @media (max-width: 1024px) {
          .templates-page {
            margin-left: 0;
            padding: var(--space-12) var(--space-4) var(--space-8);
          }
        }
      `}</style>
    </>
  )
}
