import { useState, useEffect } from 'react'
import Sidebar from '../components/dashboard/Sidebar'
import { useAuth } from '../contexts/AuthContext'
import { getAIStatus } from '../lib/ai-engine'
import { supabase } from '../lib/supabase'
import { motion } from 'framer-motion'

export default function SettingsPage() {
  const { user, profile, updateProfile, isDemoMode } = useAuth()
  const [fullName, setFullName] = useState('')
  const [brandVoice, setBrandVoice] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [geminiKey, setGeminiKey] = useState('')
  
  const [savedMessage, setSavedMessage] = useState('')
  const [aiStatus, setAiStatus] = useState({ openai: false, google: false, demo: true })

  const [voiceProfiles, setVoiceProfiles] = useState([])
  const [activeVoiceId, setActiveVoiceId] = useState(null)
  const [newVoiceName, setNewVoiceName] = useState('')
  const [newVoiceDesc, setNewVoiceDesc] = useState('')
  const [showAddVoice, setShowAddVoice] = useState(false)

  useEffect(() => {
    let currentBrandVoice = ''
    if (profile) {
      setFullName(profile.full_name || '')
      currentBrandVoice = profile.brand_voice || ''
      setBrandVoice(currentBrandVoice)
    }

    // Load voice profiles from cloud user_metadata or localStorage
    const cloudVoices = user?.user_metadata?.brand_voices
    const savedVoices = localStorage.getItem('cf_brand_voices')
    let parsedVoices = []
    
    if (Array.isArray(cloudVoices) && cloudVoices.length > 0) {
      parsedVoices = cloudVoices
      localStorage.setItem('cf_brand_voices', JSON.stringify(cloudVoices))
    } else if (savedVoices) {
      try {
        parsedVoices = JSON.parse(savedVoices)
      } catch(e){}
    }
    
    if (parsedVoices.length > 0) {
      setVoiceProfiles(parsedVoices)
      const active = parsedVoices.find(v => v.isDefault)
      if (active) {
        setActiveVoiceId(active.id)
        setBrandVoice(active.description)
      }
    } else if (currentBrandVoice) {
      const defaultVoice = { id: 'v-default', name: 'Default Voice', description: currentBrandVoice, isDefault: true }
      setVoiceProfiles([defaultVoice])
      setActiveVoiceId('v-default')
      localStorage.setItem('cf_brand_voices', JSON.stringify([defaultVoice]))
    }
    
    // Load local config overrides if they exist
    setApiKey(localStorage.getItem('cf_openai_key') || '')
    setGeminiKey(localStorage.getItem('cf_gemini_key') || '')
    
    setAiStatus(getAIStatus())
  }, [profile, user])

  const syncVoices = async (updatedVoices) => {
    setVoiceProfiles(updatedVoices)
    localStorage.setItem('cf_brand_voices', JSON.stringify(updatedVoices))
    if (user && !isDemoMode) {
      try {
        await supabase.auth.updateUser({
          data: { brand_voices: updatedVoices }
        })
      } catch (err) {
        console.warn('Could not sync brand voices to cloud:', err)
      }
    }
  }

  const handleSaveVoice = () => {
    if (!newVoiceName.trim()) {
      alert('Please enter a name for this voice profile.')
      return
    }
    const desc = newVoiceDesc.trim() || 'Friendly, authentic, and clear communication tone.'
    const isFirst = voiceProfiles.length === 0
    const newVoice = {
      id: 'v-' + Date.now(),
      name: newVoiceName.trim(),
      description: desc,
      isDefault: isFirst
    }
    const updatedVoices = [...voiceProfiles, newVoice]
    syncVoices(updatedVoices)
    if (isFirst) {
      setActiveVoiceId(newVoice.id)
      setBrandVoice(newVoice.description)
    }
    setNewVoiceName('')
    setNewVoiceDesc('')
    setShowAddVoice(false)
  }

  const handleSetActiveVoice = (id) => {
    const updatedVoices = voiceProfiles.map(v => ({ ...v, isDefault: v.id === id }))
    syncVoices(updatedVoices)
    setActiveVoiceId(id)
    const selectedVoice = updatedVoices.find(v => v.id === id)
    if (selectedVoice) setBrandVoice(selectedVoice.description)
  }

  const handleDeleteVoice = (id) => {
    const updatedVoices = voiceProfiles.filter(v => v.id !== id)
    if (activeVoiceId === id && updatedVoices.length > 0) {
      updatedVoices[0].isDefault = true
      setActiveVoiceId(updatedVoices[0].id)
      setBrandVoice(updatedVoices[0].description)
    }
    syncVoices(updatedVoices)
  }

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
      
      localStorage.setItem('cf_brand_voices', JSON.stringify(voiceProfiles))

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
                value={user?.email || 'demo@kflow-ai.ai'} 
                disabled 
                style={{ opacity: 0.6, cursor: 'not-allowed' }}
              />
              <span className="input-help">Email address cannot be changed</span>
            </div>
          </div>

          {/* Brand Voice Section */}
          <div className="card settings-section">
            <h2 className="settings-section__title">🎙️ Multi-Voice Profile Manager</h2>
            <p className="settings-section__desc">
              Manage different brand voices for your AI generations. 
              {(() => {
                const tier = profile?.plan_tier || profile?.tier || profile?.plan || 'free'
                const max = tier === 'business' ? Infinity : tier === 'pro' ? 5 : 1
                return max === Infinity 
                  ? ' Business plan: Unlimited voices.' 
                  : ` ${tier.charAt(0).toUpperCase() + tier.slice(1)} plan: up to ${max} voice profile${max > 1 ? 's' : ''}.`
              })()}
            </p>
            <div className="divider"></div>
            
            <div className="voice-list" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {voiceProfiles.map(v => (
                <div key={v.id} className="voice-card" style={{ padding: 'var(--space-4)', background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, margin: 0 }}>{v.name}</h3>
                      {v.isDefault && <span className="badge badge--success" style={{ fontSize: '10px' }}>Active</span>}
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                      {!v.isDefault && (
                        <button type="button" onClick={() => handleSetActiveVoice(v.id)} className="btn btn--secondary" style={{ padding: '4px 8px', fontSize: '12px' }}>
                          Set Active
                        </button>
                      )}
                      {voiceProfiles.length > 1 && (
                        <button type="button" onClick={() => handleDeleteVoice(v.id)} className="btn btn--danger" style={{ padding: '4px 8px', fontSize: '12px', background: 'rgba(239,68,68,0.2)', color: '#ef4444' }}>
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', margin: 0 }}>
                    {v.description.length > 80 ? v.description.slice(0, 80) + '...' : v.description}
                  </p>
                </div>
              ))}
            </div>

            {(() => {
              const tier = profile?.plan_tier || profile?.tier || profile?.plan || 'free'
              const max = tier === 'business' ? Infinity : tier === 'pro' ? 5 : 1
              if (voiceProfiles.length < max) {
                return (
                  <div style={{ marginTop: 'var(--space-4)' }}>
                    {!showAddVoice ? (
                      <button type="button" onClick={() => setShowAddVoice(true)} className="btn btn--primary" style={{ background: 'transparent', border: '1px dashed rgba(255,255,255,0.2)', width: '100%' }}>
                        Add New Voice +
                      </button>
                    ) : (
                      <div className="add-voice-form" style={{ padding: 'var(--space-4)', background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                        <div className="input-group">
                          <label className="input-label">Voice Name</label>
                          <input type="text" className="input" value={newVoiceName} onChange={e => setNewVoiceName(e.target.value)} placeholder="e.g. Professional Tone" />
                        </div>
                        <div className="input-group">
                          <label className="input-label">Voice Description</label>
                          <textarea className="input textarea" value={newVoiceDesc} onChange={e => setNewVoiceDesc(e.target.value)} placeholder="Describe the voice..." style={{ minHeight: '100px' }} />
                        </div>
                        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                          <button type="button" onClick={handleSaveVoice} className="btn btn--primary">Save Voice</button>
                          <button type="button" onClick={() => setShowAddVoice(false)} className="btn btn--secondary">Cancel</button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              }
              return (
                <div style={{ marginTop: 'var(--space-4)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                  You have reached the maximum number of voice profiles for your plan.
                </div>
              )
            })()}
          </div>

          {/* API Keys Settings */}
          <div className="card settings-section">
            <h2 className="settings-section__title">🔑 AI API Integrations</h2>
            <p className="settings-section__desc">
              Paste your own API keys to unlock custom models and bypass rate limits.
            </p>
            <p className="settings-section__desc" style={{ marginTop: '8px', fontSize: 'var(--text-xs)' }}>
              <strong>🔒 Keys are stored locally on your device and never sent to our servers.</strong>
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
