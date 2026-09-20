import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { fetchContentHistory, deleteContentItem } from '../lib/contentService'
import Sidebar from '../components/dashboard/Sidebar'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'

export default function ContentHistory() {
  const { user } = useAuth()
  const [history, setHistory] = useState([])
  const [copiedId, setCopiedId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedEntry, setSelectedEntry] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchContentHistory(user).then(items => {
      setHistory(items || [])
      setLoading(false)
    })
  }, [user])

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleDelete = async (id) => {
    const updated = history.filter(item => item.id !== id)
    setHistory(updated)
    await deleteContentItem(id, user)
    
    if (selectedEntry?.id === id) {
      setSelectedEntry(null)
    }
  }

  const filteredHistory = history.filter(item => {
    const content = (item.content || '').toLowerCase()
    const template = (item.template || item.title || '').toLowerCase()
    const term = (searchTerm || '').toLowerCase()
    return content.includes(term) || template.includes(term)
  })

  return (
    <>
      <Sidebar />
      <main className="history-page">
        <header className="history-page__header">
          <div>
            <h1 className="history-page__title">📋 Generation History</h1>
            <p className="history-page__subtitle">Review and manage your previously generated content pieces</p>
          </div>
          <div className="history-page__search-wrap">
            <input 
              type="text" 
              className="input history-page__search" 
              placeholder="Search history..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </header>

        <div className="history-page__layout">
          {/* Left: List of items */}
          <div className="history-page__list-panel">
            <div className="history-page__list">
              {filteredHistory.map((item, i) => (
                <motion.div
                  key={item.id}
                  className={`history-card ${selectedEntry?.id === item.id ? 'history-card--active' : ''}`}
                  onClick={() => setSelectedEntry(item)}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.02 }}
                >
                  <div className="history-card__header">
                    <span className="history-card__type">{item.template}</span>
                    <span className="history-card__date">
                      {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="history-card__preview">
                    {(item.content || '').replace(/[#*`]/g, '').substring(0, 120)}...
                  </p>
                  <div className="history-card__meta">
                    <span>💬 {item.tone}</span>
                    <span>•</span>
                    <span>✏️ {item.wordCount} words</span>
                  </div>
                </motion.div>
              ))}

              {filteredHistory.length === 0 && (
                <div className="history-page__empty">
                  <span>📂</span>
                  <h4>No history found</h4>
                  <p>{searchTerm ? 'Try a different search term' : 'Start generating content in the Creator page!'}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Detailed View */}
          <div className="history-page__detail-panel">
            <AnimatePresence mode="wait">
              {selectedEntry ? (
                <motion.div
                  key={selectedEntry.id}
                  className="history-detail"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="history-detail__header">
                    <div>
                      <h2>{selectedEntry.template}</h2>
                      <p className="history-detail__date">
                        Generated on {new Date(selectedEntry.createdAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
                      </p>
                    </div>
                    <div className="history-detail__actions">
                      <button 
                        className="btn btn--secondary btn--sm"
                        onClick={() => handleCopy(selectedEntry.id, selectedEntry.content)}
                      >
                        {copiedId === selectedEntry.id ? '✅ Copied' : '📋 Copy'}
                      </button>
                      <button 
                        className="btn btn--danger btn--sm btn--icon"
                        onClick={() => handleDelete(selectedEntry.id)}
                        title="Delete entry"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <div className="history-detail__meta">
                    <div className="history-detail__meta-badge">
                      <strong>Tone:</strong> {selectedEntry.tone}
                    </div>
                    <div className="history-detail__meta-badge">
                      <strong>Words:</strong> {selectedEntry.wordCount}
                    </div>
                    <div className="history-detail__meta-badge">
                      <strong>Platform:</strong> {selectedEntry.platform || 'general'}
                    </div>
                  </div>

                  <div className="history-detail__content">
                    <ReactMarkdown>{selectedEntry.content}</ReactMarkdown>
                  </div>
                </motion.div>
              ) : (
                <div className="history-page__detail-empty">
                  <span>📄</span>
                  <h4>Select an entry</h4>
                  <p>Click any content piece from the list to view its full details</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <style>{`
        .history-page {
          flex: 1;
          margin-left: var(--sidebar-width);
          padding: var(--space-8);
          position: relative;
          z-index: 1;
          min-height: 100vh;
        }

        .history-page__header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-8);
          flex-wrap: wrap;
          gap: var(--space-4);
        }

        .history-page__title {
          font-size: var(--text-3xl);
          margin-bottom: var(--space-2);
        }

        .history-page__subtitle {
          color: var(--text-muted);
          font-size: var(--text-sm);
        }

        .history-page__search-wrap {
          width: 320px;
          max-width: 100%;
        }

        .history-page__layout {
          display: grid;
          grid-template-columns: 360px 1fr;
          gap: var(--space-6);
          align-items: start;
        }

        .history-page__list-panel {
          height: calc(100vh - 200px);
          overflow-y: auto;
          padding-right: var(--space-2);
        }

        .history-page__list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        .history-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-md);
          padding: var(--space-4);
          cursor: pointer;
          transition: all var(--transition-fast);
          text-align: left;
        }

        .history-card:hover {
          background: var(--bg-card-hover);
          border-color: var(--border-light);
        }

        .history-card--active {
          border-color: var(--accent-primary);
          background: var(--accent-primary-light);
        }

        .history-card__header {
          display: flex;
          justify-content: space-between;
          margin-bottom: var(--space-2);
        }

        .history-card__type {
          font-weight: 600;
          font-size: var(--text-sm);
          color: var(--text-primary);
        }

        .history-card__date {
          font-size: var(--text-xs);
          color: var(--text-muted);
        }

        .history-card__preview {
          font-size: var(--text-sm);
          color: var(--text-secondary);
          margin-bottom: var(--space-3);
          line-height: var(--leading-normal);
        }

        .history-card__meta {
          display: flex;
          gap: var(--space-2);
          font-size: var(--text-xs);
          color: var(--text-muted);
        }

        .history-page__detail-panel {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: var(--space-6);
          min-height: calc(100vh - 200px);
        }

        .history-detail__header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-4);
          padding-bottom: var(--space-4);
          border-bottom: 1px solid var(--border-subtle);
        }

        .history-detail__date {
          color: var(--text-muted);
          font-size: var(--text-xs);
          margin-top: var(--space-1);
        }

        .history-detail__actions {
          display: flex;
          gap: var(--space-2);
        }

        .history-detail__meta {
          display: flex;
          gap: var(--space-3);
          margin-bottom: var(--space-6);
          flex-wrap: wrap;
        }

        .history-detail__meta-badge {
          background: var(--bg-glass);
          border: 1px solid var(--border-subtle);
          padding: var(--space-2) var(--space-4);
          border-radius: var(--radius-sm);
          font-size: var(--text-xs);
          color: var(--text-secondary);
        }

        .history-detail__content {
          white-space: pre-wrap;
          font-size: var(--text-sm);
          line-height: var(--leading-relaxed);
          color: var(--text-primary);
        }

        .history-page__empty,
        .history-page__detail-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: var(--space-12) 0;
          gap: var(--space-3);
          height: 100%;
        }

        .history-page__empty span,
        .history-page__detail-empty span {
          font-size: 3rem;
        }

        .history-page__empty h4,
        .history-page__detail-empty h4 {
          color: var(--text-secondary);
        }

        .history-page__empty p,
        .history-page__detail-empty p {
          color: var(--text-muted);
          font-size: var(--text-sm);
        }

        @media (max-width: 1024px) {
          .history-page {
            margin-left: 0;
            padding: var(--space-12) var(--space-4) var(--space-8);
          }
          .history-page__layout {
            grid-template-columns: 1fr;
          }
          .history-page__list-panel {
            height: auto;
          }
          .history-page__detail-panel {
            min-height: auto;
          }
        }
      `}</style>
    </>
  )
}
