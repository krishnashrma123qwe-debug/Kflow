import { useState } from 'react'
import Sidebar from '../components/dashboard/Sidebar'
import UpgradeModal from '../components/UpgradeModal'
import ProGate from '../components/ProGate'
import { repurposeContent } from '../lib/ai-engine'
import { PLATFORMS, TONES } from '../lib/templates'
import { saveContentItem } from '../lib/contentService'
import { useAuth } from '../contexts/AuthContext'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'

export default function RepurposePage() {
  const { user, profile, useCredits, hasCredits } = useAuth()
  const [originalContent, setOriginalContent] = useState('')
  const [originalPlatform, setOriginalPlatform] = useState('blog')
  const [targetPlatforms, setTargetPlatforms] = useState([])
  const [selectedTone, setSelectedTone] = useState('professional')
  
  const [repurposedResults, setRepurposedResults] = useState({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')
  const [copiedPlatform, setCopiedPlatform] = useState(null)
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)
  const [requiredCredits, setRequiredCredits] = useState(5)

  const handlePlatformToggle = (platformId) => {
    if (targetPlatforms.includes(platformId)) {
      setTargetPlatforms(targetPlatforms.filter(id => id !== platformId))
    } else {
      setTargetPlatforms([...targetPlatforms, platformId])
    }
  }

  const [isFetchingUrl, setIsFetchingUrl] = useState(false)

  const handleRepurpose = async () => {
    setError('')
    
    if (!originalContent.trim()) {
      setError('Please enter some original content or paste a website URL to repurpose.')
      return
    }

    if (targetPlatforms.length === 0) {
      setError('Please select at least one target platform.')
      return
    }

    const creditCost = targetPlatforms.length * 5
    if (!hasCredits(creditCost)) {
      setRequiredCredits(creditCost)
      setShowUpgradeModal(true)
      setError(`Not enough credits. You need ${creditCost} credits (${targetPlatforms.length} platforms × 5 credits) but have ${profile?.credits_remaining ?? 0}.`)
      return
    }

    setIsGenerating(true)
    setRepurposedResults({})

    let contentToRepurpose = originalContent
    const trimmedInput = originalContent.trim()
    
    if (trimmedInput.startsWith('http://') || trimmedInput.startsWith('https://')) {
      setIsFetchingUrl(true)
      try {
        const response = await fetch(`https://r.jina.ai/${trimmedInput}`)
        if (!response.ok) throw new Error('Webpage fetch rejected.')
        const text = await response.text()
        if (!text || text.trim().length === 0) throw new Error('No content returned.')
        
        // Detect anti-bot / CAPTCHA pages
        const textLower = text.toLowerCase()
        if (textLower.includes('captcha') || textLower.includes('just a moment') || textLower.includes('attention required') || textLower.includes('enable cookies')) {
          throw new Error('This URL is protected by anti-bot verification. Please copy and paste the transcript or article text manually.')
        }

        contentToRepurpose = text.slice(0, 15000) // Cap length to fit AI context window
      } catch (err) {
        setError(`Failed to extract content from URL. Please copy and paste the text manually. (Error: ${err.message})`)
        setIsFetchingUrl(false)
        setIsGenerating(false)
        return
      } finally {
        setIsFetchingUrl(false)
      }
    }

    try {
      let lastMeta = null
      const results = await repurposeContent({
        originalContent: contentToRepurpose,
        originalPlatform,
        targetPlatforms,
        tone: selectedTone,
        brandVoice: profile?.brand_voice,
        onPlatformComplete: (platform, text, meta) => {
          lastMeta = meta
          setRepurposedResults(prev => ({ ...prev, [platform]: text }))
        }
      })
      
      setRepurposedResults(results)
      useCredits(creditCost, lastMeta?.serverDeducted ? lastMeta.creditsRemaining : null)
      
      // Save each repurposed piece to Supabase and cache
      for (const [plat, text] of Object.entries(results)) {
        await saveContentItem({
          title: `Repurpose (${plat.toUpperCase()})`,
          content: text,
          contentType: 'repurpose',
          platform: plat,
          tone: selectedTone,
          user
        })
      }
    } catch (err) {
      if (err?.requiresUpgrade) {
        setRequiredCredits(err.requiredCredits || creditCost)
        setShowUpgradeModal(true)
      }
      setError(err.message || 'Repurposing failed. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleCopy = (platform, text) => {
    navigator.clipboard.writeText(text)
    setCopiedPlatform(platform)
    setTimeout(() => setCopiedPlatform(null), 2000)
  }

  const handleSelectAllPlatforms = () => {
    const available = PLATFORMS.filter(p => p.id !== originalPlatform).map(p => p.id)
    if (targetPlatforms.length === available.length) {
      setTargetPlatforms([])
    } else {
      setTargetPlatforms(available)
    }
  }

  return (
    <>
      <Sidebar />
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        requiredCredits={requiredCredits} 
        currentCredits={profile?.credits_remaining ?? 0} 
      />
      <main className="repurpose-page" style={{ position: 'relative' }}>
        {profile?.plan_tier === 'free' && (
          <ProGate 
            title="Content Repurposer is Locked" 
            featureName="Multi-Platform Content Repurposer" 
            description="Transform YouTube videos, blog articles, and transcripts into multi-platform social posts with 1-click batch conversion." 
          />
        )}
        <header className="repurpose-page__header">
          <div>
            <h1 className="repurpose-page__title">🔄 Content Repurposer</h1>
            <p className="repurpose-page__subtitle">Turn one YouTube video, article, or text into multi-platform social media posts in 1-click</p>
          </div>
        </header>

        <div className="repurpose-page__layout">
          {/* Left: Input parameters */}
          <div className="repurpose-page__input-panel">
            <div className="input-group">
              <label className="input-label">Paste Text, Article URL, or ▶️ YouTube Video URL</label>
              <textarea 
                className="input textarea"
                placeholder="Paste your blog article, transcript, or YouTube URL (e.g. https://www.youtube.com/watch?v=... or https://example.com/blog-post) to auto-extract and repurpose!"
                value={originalContent}
                onChange={(e) => setOriginalContent(e.target.value)}
                style={{ minHeight: '180px' }}
              />
            </div>

            <div className="grid grid-2 gap-4">
              <div className="input-group">
                <label className="input-label">Original Content Source</label>
                <select 
                  className="input select"
                  value={originalPlatform}
                  onChange={(e) => setOriginalPlatform(e.target.value)}
                >
                  <option value="youtube">▶️ YouTube Video / Transcript</option>
                  <option value="blog">📝 Blog / Article URL</option>
                  <option value="newsletter">📧 Email Newsletter</option>
                  <option value="linkedin">💼 LinkedIn Post</option>
                  <option value="general">🌐 Other Text</option>
                </select>
              </div>

              <div className="input-group">
                <label className="input-label">Tone of Voice</label>
                <select
                  className="input select"
                  value={selectedTone}
                  onChange={(e) => setSelectedTone(e.target.value)}
                >
                  {TONES.map(tone => (
                    <option key={tone.id} value={tone.id}>
                      {tone.emoji} {tone.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Target Platforms Picker */}
            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                <label className="input-label" style={{ margin: 0 }}>Target Platforms (5 credits each)</label>
                <button 
                  type="button"
                  className="btn btn--ghost btn--sm" 
                  onClick={handleSelectAllPlatforms}
                  style={{ fontSize: 'var(--text-xs)', padding: '2px 8px' }}
                >
                  {targetPlatforms.length === PLATFORMS.filter(p => p.id !== originalPlatform).length ? '✕ Clear All' : '⚡ Select All'}
                </button>
              </div>
              <div className="repurpose-page__platforms">
                {PLATFORMS.filter(p => p.id !== originalPlatform).map(plat => {
                  const isSelected = targetPlatforms.includes(plat.id)
                  return (
                    <button
                      key={plat.id}
                      className={`repurpose-page__platform-btn ${isSelected ? 'repurpose-page__platform-btn--selected' : ''}`}
                      onClick={() => handlePlatformToggle(plat.id)}
                    >
                      <span className="repurpose-page__platform-icon">{plat.icon}</span>
                      <span>{plat.name}</span>
                      {isSelected && <span className="repurpose-page__platform-check">✓</span>}
                    </button>
                  )
                })}
              </div>
            </div>

            <button 
              className="btn btn--primary btn--lg btn--full"
              onClick={handleRepurpose}
              disabled={isGenerating || isFetchingUrl || !originalContent.trim() || targetPlatforms.length === 0}
            >
              {isFetchingUrl 
                ? '🔗 Fetching URL content...' 
                : isGenerating 
                  ? '⏳ Repurposing...' 
                  : `🔄 Repurpose Content (${targetPlatforms.length * 5} credits)`}
            </button>

            {error && (
              <div className="repurpose-page__error">⚠️ {error}</div>
            )}
          </div>

          {/* Right: Repurposed Outputs */}
          <div className="repurpose-page__output-panel">
            <h3>Repurposed Outputs</h3>
            
            <div className="repurpose-page__results">
              {isGenerating && Object.keys(repurposedResults).length === 0 && (
                <div className="repurpose-page__loading">
                  <div className="generator__loading-dots">
                    <span></span><span></span><span></span>
                  </div>
                  <p>AI is adapting your content for selected platforms...</p>
                </div>
              )}

              {Object.keys(repurposedResults).length > 0 && (
                <div className="repurpose-page__results-list">
                  {Object.entries(repurposedResults).map(([platform, text]) => (
                    <div key={platform} className="repurpose-result">
                      <div className="repurpose-result__header">
                        <span className="repurpose-result__platform">
                          {PLATFORMS.find(p => p.id === platform)?.icon || '🌐'}{' '}
                          {PLATFORMS.find(p => p.id === platform)?.name || platform}
                        </span>
                        <button 
                          className="btn btn--ghost btn--sm"
                          onClick={() => handleCopy(platform, text)}
                        >
                          {copiedPlatform === platform ? '✅ Copied' : '📋 Copy'}
                        </button>
                      </div>
                      <div className="repurpose-result__content">
                        <ReactMarkdown>{text}</ReactMarkdown>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!isGenerating && Object.keys(repurposedResults).length === 0 && (
                <div className="repurpose-page__empty">
                  <span>🔄</span>
                  <h4>Select platforms and click Repurpose</h4>
                  <p>Your platform-specific versions will appear here</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <style>{`
        .repurpose-page {
          flex: 1;
          margin-left: var(--sidebar-width);
          padding: var(--space-8);
          position: relative;
          z-index: 1;
          min-height: 100vh;
        }

        .repurpose-page__title {
          font-size: var(--text-3xl);
          margin-bottom: var(--space-2);
        }

        .repurpose-page__subtitle {
          color: var(--text-muted);
          font-size: var(--text-sm);
        }

        .repurpose-page__layout {
          display: grid;
          grid-template-columns: 1fr 1.2fr;
          gap: var(--space-6);
          align-items: start;
          margin-top: var(--space-6);
        }

        .repurpose-page__input-panel {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .repurpose-page__platforms {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-2);
        }

        .repurpose-page__platform-btn {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3);
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          transition: all var(--transition-fast);
          cursor: pointer;
          text-align: left;
          position: relative;
        }

        .repurpose-page__platform-btn:hover {
          border-color: var(--accent-primary);
          color: var(--text-primary);
        }

        .repurpose-page__platform-btn--selected {
          background: var(--accent-primary-light);
          border-color: var(--accent-primary);
          color: var(--accent-primary);
          font-weight: 600;
        }

        .repurpose-page__platform-icon {
          font-size: 1.2rem;
        }

        .repurpose-page__platform-check {
          position: absolute;
          right: var(--space-3);
          font-weight: bold;
        }

        .repurpose-page__error {
          background: var(--error-light);
          color: var(--error);
          padding: var(--space-3) var(--space-4);
          border-radius: var(--radius-md);
          font-size: var(--text-sm);
        }

        .repurpose-page__output-panel {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: var(--space-6);
          min-height: 500px;
        }

        .repurpose-page__output-panel h3 {
          font-size: var(--text-base);
          margin-bottom: var(--space-4);
          padding-bottom: var(--space-2);
          border-bottom: 1px solid var(--border-subtle);
        }

        .repurpose-page__results {
          display: flex;
          flex-direction: column;
          min-height: 400px;
        }

        .repurpose-page__results-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .repurpose-result {
          background: var(--bg-glass);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-md);
          overflow: hidden;
        }

        .repurpose-result__header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-2) var(--space-4);
          background: rgba(255,255,255,0.02);
          border-bottom: 1px solid var(--border-subtle);
        }

        .repurpose-result__platform {
          font-size: var(--text-sm);
          font-weight: 600;
          color: var(--text-primary);
        }

        .repurpose-result__content {
          padding: var(--space-4);
          font-size: var(--text-sm);
          line-height: var(--leading-relaxed);
          white-space: pre-wrap;
          color: var(--text-secondary);
        }

        .repurpose-page__empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: var(--space-12) 0;
          gap: var(--space-3);
          margin-top: auto;
          margin-bottom: auto;
        }

        .repurpose-page__empty span { font-size: 3rem; }
        .repurpose-page__empty h4 { color: var(--text-secondary); }
        .repurpose-page__empty p { color: var(--text-muted); font-size: var(--text-sm); }

        .repurpose-page__loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: var(--space-4);
          margin-top: auto;
          margin-bottom: auto;
        }
        .repurpose-page__loading p { color: var(--text-muted); font-size: var(--text-sm); }

        @media (max-width: 1024px) {
          .repurpose-page {
            margin-left: 0;
            padding: var(--space-12) var(--space-4) var(--space-8);
          }
          .repurpose-page__layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  )
}
