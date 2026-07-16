import { useState, useEffect } from 'react'
import Sidebar from '../components/dashboard/Sidebar'
import { useAuth } from '../contexts/AuthContext'
import { getAIStatus } from '../lib/ai-engine'
import { motion } from 'framer-motion'

export default function SettingsPage() {
  const { user, profile, updateProfile, isDemoMode } = useAuth()
  const [fullName, setFullName] = useState('')
  const [brandVoice, setBrandVoice] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [geminiKey, setGeminiKey] = useState('')
  
  const [savedMessage, setSavedMessage] = useState('')
  const [aiStatus, setAiStatus] = useState({ openai: false, google: false, demo: true })

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '')
      setBrandVoice(profile.brand_voice || '')
    }
    
    // Load local config overrides if they exist
    setApiKey(localStorage.getItem('cf_openai_key') || '')
    setGeminiKey(localStorage.getItem('cf_gemini_key') || '')
    
    setAiStatus(getAIStatus())
  }, [profile])

  const handleSave = async (e) => {
    e.preventDefault()
    setSavedMessage('')

    try {
      // Save profile settings to Supabase
      const { error } = await updateProfile({
        full_name: fullName,
        brand_voice: brandVoice
      })

      if (error) throw error
      
      // Save local API overrides
      if (apiKey) localStorage.setItem('cf_openai_key', apiKey)
      else localStorage.removeItem('cf_openai_key')

      if (geminiKey) localStorage.setItem('cf_gemini_key', geminiKey)
      else localStorage.removeItem('cf_gemini_key')
      
      setSavedMessage('✅ Settings saved successfully!')
      setTimeout(() => setSavedMessage(''), 3000)
    } catch (err) {
      setSavedMessage('❌ Failed to save settings: ' + err.message)
    }
  }

  return (
    <>
      <Sidebar />
      <main className="settings-page">
        <header className="settings-page__header">
          <div>
            <h1 className="settings-page__title">⚙️ Account Settings</h1>
            <p className="settings-page__subtitle">Configure your profile, custom brand voice, and API integrations</p>
          </div>
        </header>

        <form onSubmit={handleSave} className="settings-page__form">
          {savedMessage && (
            <motion.div 
              className="settings-page__alert"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {savedMessage}
            </motion.div>
          )}

          {/* Profile Section */}
          <div className="card settings-section">
            <h2 className="settings-section__title">👤 Profile Details</h2>
            <div className="divider"></div>
            
            <div className="input-group">
              <label className="input-label">Full Name</label>
              <input 
                type="text" 
                className="input" 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="John Doe"
                required
              />
            </div>
            
            <div className="input-group" style={{ marginTop: 'var(--space-4)' }}>
              <label className="input-label">Email Address</label>
              <input 
                type="email" 
                className="input" 
                value={user?.email || 'demo@contentforge.ai'} 
                disabled 
                style={{ opacity: 0.6, cursor: 'not-allowed' }}
              />
              <span className="input-help">Email address cannot be changed</span>
            </div>
          </div>

          {/* Brand Voice Section */}
          <div className="card settings-section">
            <h2 className="settings-section__title">🎙️ Brand Voice Training</h2>
            <p className="settings-section__desc">
              Describe your brand personality, target audience, values, and writing style. The AI engine will automatically adapt its generations to match this description.
            </p>
            <div className="divider"></div>
            
            <div className="input-group">
              <label className="input-label">Brand Voice Description</label>
              <textarea 
                className="input textarea" 
                placeholder="e.g. My brand is ContentForge. We help busy solopreneurs with marketing. Tone should be friendly, clear, and actionable. Avoid marketing fluff or buzzwords. Target audience is young digital creators..."
                value={brandVoice}
                onChange={(e) => setBrandVoice(e.target.value)}
                style={{ minHeight: '140px' }}
              />
            </div>
          </div>

          {/* API Keys Settings */}
          <div className="card settings-section">
            <h2 className="settings-section__title">🔑 AI API Integrations</h2>
            <p className="settings-section__desc">
              ContentForge runs on OpenAI and Google Gemini APIs. Paste your own API keys below to unlock custom models and avoid rate limits. Keys are stored locally on your device.
            </p>
            <p className="settings-section__desc" style={{ marginTop: '8px', fontSize: 'var(--text-xs)', opacity: 0.8 }}>
              🔒 Your keys are stored in your browser's local storage and are never sent to our servers. They are only used to communicate directly with OpenAI/Google on your behalf.
            </p>
            <div className="divider"></div>
            
            <div className="input-group">
              <label className="input-label">OpenAI API Key (Optional)</label>
              <input 
                type="password" 
                className="input" 
                placeholder="sk-..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>

            <div className="input-group" style={{ marginTop: 'var(--space-4)' }}>
              <label className="input-label">Google Gemini API Key (Optional)</label>
              <input 
                type="password" 
                className="input" 
                placeholder="AIzaSy..."
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
              />
            </div>

            <div className="settings-page__status">
              <h4>Active Integration Status:</h4>
              <div className="settings-page__status-list">
                <span className={`badge ${aiStatus.openai ? 'badge--success' : 'badge--primary'}`}>
                  OpenAI: {aiStatus.openai ? '🟢 Connected' : '⚪ Not Set'}
                </span>
                <span className={`badge ${aiStatus.google ? 'badge--success' : 'badge--primary'}`}>
                  Gemini: {aiStatus.google ? '🟢 Connected' : '⚪ Not Set'}
                </span>
                {aiStatus.demo && (
                  <span className="badge badge--warning">
                    ⚠️ Demo Mode (Running without keys)
                  </span>
                )}
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn--primary btn--lg" style={{ alignSelf: 'flex-start' }}>
            Save Settings
          </button>
        </form>
      </main>

      <style>{`
        .settings-page {
          flex: 1;
          margin-left: var(--sidebar-width);
          padding: var(--space-8);
          position: relative;
          z-index: 1;
          min-height: 100vh;
        }

        .settings-page__title {
          font-size: var(--text-3xl);
          margin-bottom: var(--space-2);
        }

        .settings-page__subtitle {
          color: var(--text-muted);
          font-size: var(--text-sm);
        }

        .settings-page__form {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
          max-width: 680px;
          margin-top: var(--space-6);
        }

        .settings-section {
          background: var(--bg-card);
        }

        .settings-section__title {
          font-size: var(--text-lg);
          font-weight: 700;
        }

        .settings-section__desc {
          font-size: var(--text-sm);
          color: var(--text-muted);
          margin-top: var(--space-1);
          line-height: var(--leading-relaxed);
        }

        .input-help {
          font-size: var(--text-xs);
          color: var(--text-muted);
          margin-top: 4px;
        }

        .settings-page__alert {
          background: var(--bg-glass);
          border: 1px solid var(--accent-primary);
          padding: var(--space-4);
          border-radius: var(--radius-md);
          font-weight: 600;
          color: var(--text-primary);
        }

        .settings-page__status {
          margin-top: var(--space-4);
        }

        .settings-page__status h4 {
          font-size: var(--text-xs);
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: var(--tracking-wide);
          margin-bottom: var(--space-2);
        }

        .settings-page__status-list {
          display: flex;
          gap: var(--space-2);
          flex-wrap: wrap;
        }

        @media (max-width: 1024px) {
          .settings-page {
            margin-left: 0;
            padding: var(--space-12) var(--space-4) var(--space-8);
          }
        }
      `}</style>
    </>
  )
}
