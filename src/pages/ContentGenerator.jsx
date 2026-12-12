import { useState, useRef, useEffect } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { generateContent } from '../lib/ai-engine'
import { TEMPLATES, TEMPLATE_CATEGORIES, TONES, PLATFORMS, getTemplateById, buildPromptFromTemplate } from '../lib/templates'
import { saveContentItem, fetchContentHistory } from '../lib/contentService'
import { exportAsTxt, exportAsMarkdown, exportAsPdf, shareToTwitter, shareToLinkedIn, shareToEmail } from '../lib/exportUtils'
import Sidebar from '../components/dashboard/Sidebar'
import UpgradeModal from '../components/UpgradeModal'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'

const LANGUAGES = [
  'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese',
  'Dutch', 'Russian', 'Chinese', 'Japanese', 'Korean', 'Arabic', 'Hindi'
]

export default function ContentGenerator() {
  const { user, profile, useCredits, hasCredits } = useAuth()
  const location = useLocation()
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('social')
  const [selectedTone, setSelectedTone] = useState('professional')
  const [selectedLanguage, setSelectedLanguage] = useState('English')
  const [fieldValues, setFieldValues] = useState({})
  const [freeformPrompt, setFreeformPrompt] = useState('')
  const [generatedContent, setGeneratedContent] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [mode, setMode] = useState('template') // 'template' or 'freeform'
  const [contentHistory, setContentHistory] = useState([])
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)
  const [requiredCredits, setRequiredCredits] = useState(5)
  const [isProLock, setIsProLock] = useState(false)
  const [selectedBrandVoice, setSelectedBrandVoice] = useState('')
  const [showExportMenu, setShowExportMenu] = useState(false)
  const outputRef = useRef(null)

  useEffect(() => {
    if (profile?.brand_voice) {
      setSelectedBrandVoice(profile.brand_voice)
    } else {
      try {
        const voices = JSON.parse(localStorage.getItem('cf_brand_voices') || '[]')
        const active = voices.find(v => v.isDefault) || voices[0]
        if (active?.description) setSelectedBrandVoice(active.description)
      } catch { /* ignore */ }
    }
  }, [profile?.brand_voice])

  // Load history from Supabase & local cache
  useEffect(() => {
    fetchContentHistory(user).then(items => {
      if (items) setContentHistory(items)
    })
  }, [user])

  // Auto-select template from router state (when coming from templates catalog)
  useEffect(() => {
    if (location.state?.templateId) {
      const tmpl = getTemplateById(location.state.templateId)
      if (tmpl) {
        setSelectedTemplate(tmpl)
        setSelectedCategory(tmpl.category)
        setMode('template')
      }
    }
  }, [location.state])

  // Save to history and database
  const saveToHistory = async (content, template, platform) => {
    const entryTitle = template?.name ? `${template.name} - ${fieldValues?.topic || fieldValues?.productName || 'Generated'}` : 'Custom Content'
    const saved = await saveContentItem({
      title: entryTitle,
      content,
      contentType: template?.id || 'freeform',
      platform: template?.platform || platform || 'general',
      tone: selectedTone,
      user
    })
    
    if (saved) {
      setContentHistory(prev => [saved, ...prev.filter(item => item.id !== saved.id)].slice(0, 50))
    }
  }

  const handleFieldChange = (fieldId, value) => {
    setFieldValues(prev => ({ ...prev, [fieldId]: value }))
  }

  const handleGenerate = async () => {
    setError('')
    
    const creditCost = selectedTemplate?.creditCost || 5
    if (!hasCredits(creditCost)) {
      setRequiredCredits(creditCost)
      setIsProLock(false)
      setShowUpgradeModal(true)
      setError(`Not enough credits. You need ${creditCost} credits but have ${profile?.credits_remaining ?? 0}.`)
      return
    }

    let prompt
    if (mode === 'template' && selectedTemplate) {
      const textFields = (selectedTemplate.fields || []).filter(f => f.type === 'text' || f.type === 'textarea')
      const hasAnyText = textFields.length === 0 || textFields.some(f => (fieldValues[f.id] || '').trim().length > 0)
      if (!hasAnyText) {
        setError(`Please fill in "${textFields[0].label}" before generating.`)
        return
      }
      prompt = buildPromptFromTemplate(selectedTemplate, fieldValues)
    } else if (mode === 'freeform' && freeformPrompt.trim()) {
      prompt = freeformPrompt
    } else {
      setError('Please select a template or enter a prompt.')
      return
    }

    setIsGenerating(true)
    setGeneratedContent('')

    try {
      await generateContent({
        prompt,
        template: selectedTemplate?.id || 'general',
        tone: selectedTone,
        platform: selectedTemplate?.platform || 'general',
        brandVoice: selectedBrandVoice || profile?.brand_voice,
        language: selectedLanguage,
        creditCost: creditCost,
        onChunk: (chunk, fullText) => {
          setGeneratedContent(fullText)
          if (outputRef.current) {
            outputRef.current.scrollTop = outputRef.current.scrollHeight
          }
        },
        onComplete: (fullText, meta) => {
          setGeneratedContent(fullText)
          useCredits(creditCost, meta?.serverDeducted ? meta.creditsRemaining : null)
          saveToHistory(fullText, selectedTemplate)
          setIsGenerating(false)
        },
        onError: (err) => {
          if (err?.requiresUpgrade) {
            setRequiredCredits(err.requiredCredits || creditCost)
            setIsProLock(false)
            setShowUpgradeModal(true)
          }
          setError(err.message || 'Generation failed. Please try again.')
          setIsGenerating(false)
        }
      })
    } catch (err) {
      setError(err.message || 'Generation failed.')
      setIsGenerating(false)
    }
  }

  const handleRewrite = async (action) => {
    setError('')
    const cost = 2
    if (!hasCredits(cost)) {
      setRequiredCredits(cost)
      setIsProLock(false)
      setShowUpgradeModal(true)
      setError(`You need at least ${cost} credits to use the Co-Writer.`)
      return
    }

    let prompt = ''
    if (action === 'expand') {
      prompt = `Expand and make the following content more detailed, adding useful context, details and structure while keeping the same tone and format:\n\n${generatedContent}`
    } else if (action === 'shorten') {
      prompt = `Condense and shorten the following content. Make it concise, punchy and direct while keeping the key messages:\n\n${generatedContent}`
    } else if (action === 'rewrite') {
      prompt = `Rewrite the following content to improve flow and impact while keeping the same meaning and format:\n\n${generatedContent}`
    }

    setIsGenerating(true)
    try {
      await generateContent({
        prompt,
        template: 'general',
        tone: selectedTone,
        platform: selectedTemplate?.platform || 'general',
        brandVoice: selectedBrandVoice || profile?.brand_voice,
        language: selectedLanguage,
        creditCost: cost,
        onChunk: (chunk, fullText) => {
          setGeneratedContent(fullText)
        },
        onComplete: (fullText, meta) => {
          setGeneratedContent(fullText)
          useCredits(cost, meta?.serverDeducted ? meta.creditsRemaining : null)
          saveToHistory(fullText, selectedTemplate)
          setIsGenerating(false)
        },
        onError: (err) => {
          if (err?.requiresUpgrade) {
            setRequiredCredits(err.requiredCredits || cost)
            setIsProLock(false)
            setShowUpgradeModal(true)
          }
          setError(err.message || 'Rewrite failed.')
          setIsGenerating(false)
        }
      })
    } catch (err) {
      setError(err.message || 'Rewrite failed.')
      setIsGenerating(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedContent)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const filteredTemplates = TEMPLATES.filter(t => t.category === selectedCategory)

  return (
    <>
      <Sidebar />
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => { setShowUpgradeModal(false); setIsProLock(false) }} 
        requiredCredits={requiredCredits} 
        currentCredits={profile?.credits_remaining ?? 0} 
        isProLock={isProLock}
      />
      <main className="generator">
        <div className="generator__header">
          <h1 className="generator__title">
            {mode === 'template' ? '✍️ Create Content' : '💬 Freeform AI'}
          </h1>
          <div className="generator__mode-toggle">
            <button 
              className={`generator__mode-btn ${mode === 'template' ? 'generator__mode-btn--active' : ''}`}
              onClick={() => setMode('template')}
            >
              📋 Templates
            </button>
            <button 
              className={`generator__mode-btn ${mode === 'freeform' ? 'generator__mode-btn--active' : ''}`}
              onClick={() => setMode('freeform')}
            >
              💬 Freeform
            </button>
          </div>
        </div>

        <div className="generator__layout">
          {/* Left: Input Panel */}
          <div className="generator__input-panel">
            {mode === 'template' ? (
              <>
                {/* Category Tabs */}
                <div className="generator__categories">
                  {TEMPLATE_CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      className={`chip ${selectedCategory === cat.id ? 'chip--active' : ''}`}
                      onClick={() => { setSelectedCategory(cat.id); setSelectedTemplate(null); setFieldValues({}) }}
                    >
                      {cat.icon} {cat.name}
                    </button>
                  ))}
                </div>

                {/* Template Grid */}
                {!selectedTemplate ? (
                  <div className="generator__templates-grid">
                    {filteredTemplates.map(tmpl => {
                      const isPro = tmpl.creditCost >= 5 || tmpl.category === 'marketing' || tmpl.category === 'ecommerce' || tmpl.category === 'ads'
                      const isFreeTier = profile?.plan_tier === 'free'

                      return (
                        <motion.button
                          key={tmpl.id}
                          className="generator__template-card"
                          onClick={() => {
                            if (isPro && isFreeTier) {
                              setRequiredCredits(tmpl.creditCost)
                              setIsProLock(true)
                              setShowUpgradeModal(true)
                              return
                            }
                            setSelectedTemplate(tmpl)
                            setFieldValues({})
                          }}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="generator__template-header">
                            <span className="generator__template-name">{tmpl.name}</span>
                            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                              {isPro && (
                                <span className="badge badge--success" style={{ background: '#10b981', color: '#fff', fontWeight: 800, fontSize: '0.65rem' }}>
                                  PRO
                                </span>
                              )}
                              <span className="badge badge--primary">{tmpl.creditCost} credits</span>
                            </div>
                          </div>
                          <p className="generator__template-desc">{tmpl.description}</p>
                        </motion.button>
                      )
                    })}
                  </div>
                ) : (
                  /* Template Fields */
                  <motion.div 
                    className="generator__fields"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <button 
                      className="generator__back-btn"
                      onClick={() => { setSelectedTemplate(null); setFieldValues({}) }}
                    >
                      ← Back to templates
                    </button>

                    <div className="generator__selected-template">
                      <h3>{selectedTemplate.name}</h3>
                      <span className="badge badge--primary">{selectedTemplate.creditCost} credits</span>
                    </div>

                    {selectedTemplate.fields.map(field => (
                      <div key={field.id} className="input-group">
                        <label className="input-label">{field.label}</label>
                        {field.type === 'text' && (
                          <input
                            type="text"
                            className="input"
                            placeholder={field.placeholder || ''}
                            value={fieldValues[field.id] || ''}
                            onChange={(e) => handleFieldChange(field.id, e.target.value)}
                          />
                        )}
                        {field.type === 'textarea' && (
                          <textarea
                            className="input textarea"
                            placeholder={field.placeholder || ''}
                            value={fieldValues[field.id] || ''}
                            onChange={(e) => handleFieldChange(field.id, e.target.value)}
                          />
                        )}
                        {field.type === 'select' && (
                          <select
                            className="input select"
                            value={fieldValues[field.id] || field.options[0]}
                            onChange={(e) => handleFieldChange(field.id, e.target.value)}
                          >
                            {field.options.map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        )}
                      </div>
                    ))}

                    {/* Brand Voice Selector */}
                    {(() => {
                      let voices = []
                      try { voices = JSON.parse(localStorage.getItem('cf_brand_voices') || '[]') } catch {}
                      return (
                        <div className="input-group">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                            <label className="input-label" style={{ marginBottom: 0 }}>Brand Voice</label>
                            <Link to="/settings" style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: 500 }}>
                              Manage Voices ⚙️
                            </Link>
                          </div>
                          {voices.length > 0 ? (
                            <select
                              className="input"
                              value={selectedBrandVoice || voices[0]?.description || ''}
                              onChange={(e) => setSelectedBrandVoice(e.target.value)}
                            >
                              {voices.map(v => (
                                <option key={v.id} value={v.description}>
                                  {v.name}{v.isDefault ? ' (Active)' : ''}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <Link to="/settings" className="input" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', textDecoration: 'none', cursor: 'pointer' }}>
                              <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                                {profile?.brand_voice ? `Active: ${profile.brand_voice.slice(0, 45)}...` : 'Default Neutral Voice'}
                              </span>
                              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-primary)', fontWeight: 500 }}>
                                Configure in Settings →
                              </span>
                            </Link>
                          )}
                        </div>
                      )
                    })()}

                    {/* Tone Selector */}
                    <div className="input-group">
                      <label className="input-label">Tone of Voice</label>
                      <div className="generator__tone-grid">
                        {TONES.map(tone => (
                          <button
                            key={tone.id}
                            className={`generator__tone-btn ${selectedTone === tone.id ? 'generator__tone-btn--active' : ''}`}
                            onClick={() => setSelectedTone(tone.id)}
                            title={tone.description}
                          >
                            {tone.emoji} {tone.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Language Selector */}
                    <div className="input-group" style={{ marginTop: 'var(--space-4)' }}>
                      <label className="input-label">Output Language</label>
                      <select 
                        className="input" 
                        value={selectedLanguage} 
                        onChange={(e) => setSelectedLanguage(e.target.value)}
                      >
                        {LANGUAGES.map(lang => (
                          <option key={lang} value={lang}>{lang}</option>
                        ))}
                      </select>
                    </div>

                    <button
                      className="btn btn--primary btn--lg btn--full"
                      onClick={handleGenerate}
                      disabled={isGenerating}
                      style={{ marginTop: 'var(--space-6)' }}
                    >
                      {isGenerating ? '⏳ Generating...' : `✨ Generate (${selectedTemplate.creditCost} credits)`}
                    </button>
                  </motion.div>
                )}
              </>
            ) : (
              /* Freeform Mode */
              <div className="generator__freeform">
                <div className="input-group">
                  <label className="input-label">What do you want to create?</label>
                  <textarea
                    className="input textarea"
                    placeholder="e.g., Write a LinkedIn post about how AI is changing the marketing industry. Make it engaging with a personal story angle..."
                    value={freeformPrompt}
                    onChange={(e) => setFreeformPrompt(e.target.value)}
                    style={{ minHeight: '160px' }}
                  />
                </div>

                {/* Brand Voice Selector */}
                {(() => {
                  let voices = []
                  try { voices = JSON.parse(localStorage.getItem('cf_brand_voices') || '[]') } catch {}
                  return (
                    <div className="input-group">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                        <label className="input-label" style={{ marginBottom: 0 }}>Brand Voice</label>
                        <Link to="/settings" style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: 500 }}>
                          Manage Voices ⚙️
                        </Link>
                      </div>
                      {voices.length > 0 ? (
                        <select
                          className="input"
                          value={selectedBrandVoice || voices[0]?.description || ''}
                          onChange={(e) => setSelectedBrandVoice(e.target.value)}
                        >
                          {voices.map(v => (
                            <option key={v.id} value={v.description}>
                              {v.name}{v.isDefault ? ' (Active)' : ''}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <Link to="/settings" className="input" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', textDecoration: 'none', cursor: 'pointer' }}>
                          <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                            {profile?.brand_voice ? `Active: ${profile.brand_voice.slice(0, 45)}...` : 'Default Neutral Voice'}
                          </span>
                          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-primary)', fontWeight: 500 }}>
                            Configure in Settings →
                          </span>
                        </Link>
                      )}
                    </div>
                  )
                })()}

                <div className="input-group">
                  <label className="input-label">Tone of Voice</label>
                  <div className="generator__tone-grid">
                    {TONES.map(tone => (
                      <button
                        key={tone.id}
                        className={`generator__tone-btn ${selectedTone === tone.id ? 'generator__tone-btn--active' : ''}`}
                        onClick={() => setSelectedTone(tone.id)}
                      >
                        {tone.emoji} {tone.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Language Selector */}
                <div className="input-group" style={{ marginTop: 'var(--space-4)' }}>
                  <label className="input-label">Output Language</label>
                  <select 
                    className="input" 
                    value={selectedLanguage} 
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                  >
                    {LANGUAGES.map(lang => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>

                <button
                  className="btn btn--primary btn--lg btn--full"
                  onClick={handleGenerate}
                  disabled={isGenerating || !freeformPrompt.trim()}
                  style={{ marginTop: 'var(--space-6)' }}
                >
                  {isGenerating ? '⏳ Generating...' : '✨ Generate (5 credits)'}
                </button>
              </div>
            )}

            {error && (
              <div className="generator__error">⚠️ {error}</div>
            )}
          </div>

          {/* Right: Output Panel */}
          <div className="generator__output-panel">
            <div className="generator__output-header">
              <h3>Generated Content</h3>
              <div className="generator__output-actions">
                {generatedContent && (
                  <>
                    <button className="btn btn--ghost btn--sm" onClick={handleCopy}>
                      {copied ? '✅ Copied!' : '📋 Copy'}
                    </button>
                    
                    {/* 1-Click Social Sharing */}
                    <button 
                      className="btn btn--ghost btn--sm" 
                      onClick={() => shareToTwitter(generatedContent)}
                      title="1-Click Share to Twitter/X"
                    >
                      𝕏 Share
                    </button>
                    <button 
                      className="btn btn--ghost btn--sm" 
                      onClick={() => shareToLinkedIn(generatedContent)}
                      title="Copy & Open LinkedIn Composer"
                    >
                      💼 LinkedIn
                    </button>

                    <div className="export-dropdown-wrap" style={{ position: 'relative' }}>
                      <button className="btn btn--ghost btn--sm" onClick={() => setShowExportMenu(!showExportMenu)}>
                        📥 Export ▾
                      </button>
                      {showExportMenu && (
                        <div className="export-dropdown-menu" onClick={() => setShowExportMenu(false)}>
                          <button onClick={() => exportAsTxt(generatedContent, selectedTemplate?.name || 'content')}>
                            📄 Download .txt
                          </button>
                          <button onClick={() => exportAsMarkdown(generatedContent, selectedTemplate?.name || 'content')}>
                            📝 Download .md
                          </button>
                          <button onClick={() => exportAsPdf(generatedContent, selectedTemplate?.name || 'Generated Content')}>
                            🖨️ Save as PDF
                          </button>
                          <button onClick={() => shareToEmail(generatedContent, selectedTemplate?.name || 'Generated Content')}>
                            ✉️ Share via Email
                          </button>
                        </div>
                      )}
                    </div>
                    <button className="btn btn--ghost btn--sm" onClick={() => setGeneratedContent('')}>
                      🗑️ Clear
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="generator__output-content" ref={outputRef}>
              {isGenerating && !generatedContent && (
                <div className="generator__loading">
                  <div className="generator__loading-dots">
                    <span></span><span></span><span></span>
                  </div>
                  <p>AI is writing your content...</p>
                </div>
              )}
              
              {generatedContent ? (
                <div className="generator__output-text">
                  <ReactMarkdown>{generatedContent}</ReactMarkdown>
                  {isGenerating && <span className="generator__cursor">|</span>}
                </div>
              ) : !isGenerating ? (
                <div className="generator__empty">
                  <span className="generator__empty-icon">✨</span>
                  <h4>Your AI content will appear here</h4>
                  <p>Pick a template and click Generate to get started</p>
                </div>
              ) : null}
            </div>

            {generatedContent && !isGenerating && (
              <>
                <div className="generator__cowriter" style={{
                  margin: 'var(--space-4) 0',
                  padding: 'var(--space-4)',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-2)'
                }}>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', fontWeight: 600 }}>
                    🤖 AI Co-Writer Actions (Cost: 2 credits)
                  </span>
                  <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                    <button className="btn btn--secondary btn--sm" onClick={() => handleRewrite('expand')} disabled={isGenerating}>
                      📝 Make Longer (Expand)
                    </button>
                    <button className="btn btn--secondary btn--sm" onClick={() => handleRewrite('shorten')} disabled={isGenerating}>
                      ✂️ Make Shorter
                    </button>
                    <button className="btn btn--secondary btn--sm" onClick={() => handleRewrite('rewrite')} disabled={isGenerating}>
                      🔄 Rewrite (Improve flow)
                    </button>
                  </div>
                </div>

                <div className="generator__output-meta">
                  <span>{generatedContent.split(/\s+/).length} words</span>
                  <span>•</span>
                  <span>{generatedContent.length} characters</span>
                  <span>•</span>
                  <span>Credits remaining: {profile.credits_remaining}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      <style>{`
        .generator {
          flex: 1;
          margin-left: var(--sidebar-width);
          padding: var(--space-8);
          position: relative;
          z-index: 1;
          min-height: 100vh;
        }
        .generator__header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-6);
          flex-wrap: wrap;
          gap: var(--space-4);
        }
        .generator__title {
          font-size: var(--text-3xl);
        }
        .generator__mode-toggle {
          display: flex;
          gap: var(--space-2);
          background: var(--bg-card);
          border-radius: var(--radius-md);
          padding: var(--space-1);
          border: 1px solid var(--border-subtle);
        }
        .generator__mode-btn {
          padding: var(--space-2) var(--space-4);
          border-radius: var(--radius-sm);
          font-size: var(--text-sm);
          font-weight: 500;
          color: var(--text-muted);
          transition: all var(--transition-fast);
        }
        .generator__mode-btn--active {
          background: var(--accent-primary);
          color: white;
        }
        .generator__layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-6);
          align-items: start;
        }
        .generator__input-panel {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .generator__categories {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-2);
        }
        .generator__templates-grid {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        .generator__template-card {
          text-align: left;
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-md);
          padding: var(--space-4);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        .generator__template-card:hover {
          background: var(--bg-card-hover);
          border-color: var(--accent-primary);
        }
        .generator__template-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-2);
        }
        .generator__template-name {
          font-weight: 600;
          font-size: var(--text-sm);
          color: var(--text-primary);
        }
        .generator__template-desc {
          font-size: var(--text-xs);
          color: var(--text-muted);
          margin: 0;
        }
        .generator__fields {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .generator__back-btn {
          color: var(--text-secondary);
          font-size: var(--text-sm);
          padding: var(--space-2) 0;
          text-align: left;
          transition: color var(--transition-fast);
        }
        .generator__back-btn:hover { color: var(--accent-primary); }
        .generator__selected-template {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-4);
          background: var(--bg-card);
          border-radius: var(--radius-md);
          border: 1px solid var(--border-subtle);
        }
        .generator__selected-template h3 {
          font-size: var(--text-lg);
        }
        .generator__tone-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-2);
        }
        .generator__tone-btn {
          padding: var(--space-2);
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-sm);
          font-size: var(--text-xs);
          color: var(--text-secondary);
          transition: all var(--transition-fast);
          cursor: pointer;
        }
        .generator__tone-btn:hover { border-color: var(--accent-primary); color: var(--text-primary); }
        .generator__tone-btn--active {
          background: var(--accent-primary-light);
          border-color: var(--accent-primary);
          color: var(--accent-primary);
        }
        .generator__freeform {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .generator__error {
          background: var(--error-light);
          color: var(--error);
          padding: var(--space-3) var(--space-4);
          border-radius: var(--radius-md);
          font-size: var(--text-sm);
        }
        .generator__output-panel {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          display: flex;
          flex-direction: column;
          min-height: 500px;
          position: sticky;
          top: var(--space-8);
        }
        .generator__output-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-4) var(--space-5);
          border-bottom: 1px solid var(--border-subtle);
        }
        .generator__output-header h3 {
          font-size: var(--text-base);
          font-weight: 600;
        }
        .generator__output-actions {
          display: flex;
          align-items: center;
          gap: var(--space-2);
        }
        .generator__output-content {
          flex: 1;
          padding: var(--space-5);
          overflow-y: auto;
          max-height: 600px;
        }
        .generator__output-text {
          white-space: pre-wrap;
          line-height: var(--leading-relaxed);
          color: var(--text-primary);
          font-size: var(--text-sm);
        }
        .generator__cursor {
          animation: blink 1s infinite;
          color: var(--accent-primary);
          font-weight: bold;
        }
        .generator__empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          height: 300px;
          gap: var(--space-3);
        }
        .generator__empty-icon { font-size: 3rem; }
        .generator__empty h4 { color: var(--text-secondary); font-weight: 600; }
        .generator__empty p { color: var(--text-muted); font-size: var(--text-sm); }
        .generator__loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 200px;
          gap: var(--space-4);
        }
        .generator__loading p { color: var(--text-muted); font-size: var(--text-sm); }
        .generator__loading-dots {
          display: flex;
          gap: 6px;
        }
        .generator__loading-dots span {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: var(--accent-primary);
          animation: loadingBounce 1.4s infinite ease-in-out both;
        }
        .generator__loading-dots span:nth-child(1) { animation-delay: -0.32s; }
        .generator__loading-dots span:nth-child(2) { animation-delay: -0.16s; }
        @keyframes loadingBounce {
          0%, 80%, 100% { transform: scale(0); opacity: 0.5; }
          40% { transform: scale(1); opacity: 1; }
        }
        .generator__output-meta {
          padding: var(--space-3) var(--space-5);
          border-top: 1px solid var(--border-subtle);
          display: flex;
          gap: var(--space-3);
          font-size: var(--text-xs);
          color: var(--text-muted);
        }
        .export-dropdown-wrap {
          position: relative;
          display: inline-block;
        }
        .export-dropdown-menu {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 4px;
          background: rgba(15, 23, 42, 0.98);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 10px;
          padding: 6px;
          min-width: 180px;
          z-index: 100;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6);
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .export-dropdown-menu button {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          padding: 8px 12px;
          border: none;
          background: transparent;
          color: var(--text-secondary);
          font-size: 0.85rem;
          border-radius: 6px;
          cursor: pointer;
          transition: background 0.15s;
          text-align: left;
        }
        .export-dropdown-menu button:hover {
          background: rgba(16, 185, 129, 0.15);
          color: #fff;
        }
        @media (max-width: 1024px) {
          .generator { margin-left: 0; padding: var(--space-4); }
          .generator__layout { grid-template-columns: 1fr; }
          .generator__tone-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 480px) {
          .generator__tone-grid { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </>
  )
}
