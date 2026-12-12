import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function OnboardingModal({ isOpen, onClose }) {
  const { user, updateProfile } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [selectedRole, setSelectedRole] = useState('creator')
  const [selectedVoice, setSelectedVoice] = useState('casual')

  if (!isOpen) return null

  const onboardingKey = user?.id ? `cf_onboarding_completed_${user.id}` : 'cf_onboarding_completed'

  const roles = [
    { id: 'creator', emoji: '📱', title: 'Content Creator', desc: 'YouTube, Twitter, LinkedIn & Threads' },
    { id: 'founder', emoji: '🚀', title: 'Founder / Solopreneur', desc: 'Marketing, launch copy & newsletters' },
    { id: 'ecommerce', emoji: '🛍️', title: 'E-Commerce Seller', desc: 'Amazon, Shopify listings & ad copy' },
    { id: 'agency', emoji: '🏢', title: 'Agency / Marketer', desc: 'Multi-client campaigns & frameworks' }
  ]

  const voices = [
    { id: 'casual', emoji: '☕', name: 'Casual & Conversational', desc: 'Friendly, authentic, and easy to read' },
    { id: 'professional', emoji: '💼', name: 'Professional & Authoritative', desc: 'Insightful, credible, and data-backed' },
    { id: 'bold', emoji: '⚡', name: 'Bold & High-Energy', desc: 'Punchy, direct, and action-oriented' },
    { id: 'witty', emoji: '💡', name: 'Witty & Clever', desc: 'Hook-heavy, humorous, and viral' }
  ]

  const handleFinish = async () => {
    // Save brand voice preference
    const voiceName = voices.find(v => v.id === selectedVoice)?.name || 'Casual & Conversational'
    await updateProfile({ brand_voice: voiceName })
    
    // Mark onboarding complete in localStorage
    try {
      localStorage.setItem(onboardingKey, 'true')
    } catch { /* ignore */ }

    onClose()
    navigate('/create')
  }

  const handleSkip = () => {
    try {
      localStorage.setItem(onboardingKey, 'true')
    } catch { /* ignore */ }
    onClose()
  }

  return (
    <AnimatePresence>
      <div className="onboarding-backdrop">
        <motion.div 
          className="onboarding-card"
          initial={{ opacity: 0, scale: 0.92, y: 25 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 25 }}
          transition={{ duration: 0.35 }}
        >
          {/* Top Progress bar */}
          <div className="onboarding-progress">
            <div className={`onboarding-step-dot ${step >= 1 ? 'active' : ''}`}>1</div>
            <div className={`onboarding-step-line ${step >= 2 ? 'active' : ''}`} />
            <div className={`onboarding-step-dot ${step >= 2 ? 'active' : ''}`}>2</div>
            <div className={`onboarding-step-line ${step >= 3 ? 'active' : ''}`} />
            <div className={`onboarding-step-dot ${step >= 3 ? 'active' : ''}`}>3</div>
          </div>

          {/* STEP 1: NICHE & ROLE */}
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <span className="onboarding-pill">STEP 1 OF 3</span>
              <h2 className="onboarding-title">Welcome to Kflow-ai! ⚡</h2>
              <p className="onboarding-subtitle">What best describes what you create?</p>

              <div className="onboarding-grid">
                {roles.map(r => (
                  <button
                    key={r.id}
                    className={`onboarding-option ${selectedRole === r.id ? 'selected' : ''}`}
                    onClick={() => setSelectedRole(r.id)}
                  >
                    <span className="onboarding-option-emoji">{r.emoji}</span>
                    <div className="onboarding-option-text">
                      <strong>{r.title}</strong>
                      <p>{r.desc}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="onboarding-actions">
                <button className="btn btn--primary btn--full btn--lg" onClick={() => setStep(2)}>
                  Continue to Brand Voice →
                </button>
                <button className="btn btn--ghost btn--full" onClick={handleSkip} style={{ marginTop: '6px' }}>
                  Skip for now
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: BRAND VOICE */}
          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <span className="onboarding-pill">STEP 2 OF 3</span>
              <h2 className="onboarding-title">Define Your Brand Voice 🎙️</h2>
              <p className="onboarding-subtitle">The AI will adapt all generated content to match your style.</p>

              <div className="onboarding-grid">
                {voices.map(v => (
                  <button
                    key={v.id}
                    className={`onboarding-option ${selectedVoice === v.id ? 'selected' : ''}`}
                    onClick={() => setSelectedVoice(v.id)}
                  >
                    <span className="onboarding-option-emoji">{v.emoji}</span>
                    <div className="onboarding-option-text">
                      <strong>{v.name}</strong>
                      <p>{v.desc}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="onboarding-actions">
                <button className="btn btn--primary btn--full btn--lg" onClick={() => setStep(3)}>
                  Set Voice & Continue →
                </button>
                <button className="btn btn--ghost btn--full" onClick={() => setStep(1)} style={{ marginTop: '6px' }}>
                  ← Back
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: INSTANT LAUNCH */}
          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <span className="onboarding-pill success">ALL SET! 🚀</span>
              <h2 className="onboarding-title">Your Studio is Ready</h2>
              <p className="onboarding-subtitle">
                We've configured your AI workspace for <strong>{roles.find(r => r.id === selectedRole)?.title}</strong> with a <strong>{voices.find(v => v.id === selectedVoice)?.name}</strong> tone.
              </p>

              <div className="onboarding-summary-box">
                <div className="summary-row">
                  <span>⚡ Initial Balance:</span>
                  <strong>50 AI Credits Included</strong>
                </div>
                <div className="summary-row">
                  <span>📁 Access:</span>
                  <strong>50+ AI Content Templates</strong>
                </div>
                <div className="summary-row">
                  <span>🎯 AI Co-Pilot:</span>
                  <strong>Configured to Your Brand Voice</strong>
                </div>
              </div>

              <div className="onboarding-actions">
                <button className="btn btn--primary btn--full btn--lg launch-btn" onClick={handleFinish}>
                  ✨ Create My First Content Piece Now
                </button>
              </div>
            </motion.div>
          )}

          <style>{`
            .onboarding-backdrop {
              position: fixed;
              inset: 0;
              background: rgba(0, 0, 0, 0.82);
              backdrop-filter: blur(10px);
              display: flex;
              align-items: center;
              justify-content: center;
              z-index: 10000;
              padding: 20px;
            }

            .onboarding-card {
              background: #0f172a;
              border: 1px solid rgba(16, 185, 129, 0.4);
              box-shadow: 0 35px 80px rgba(0, 0, 0, 0.9), 0 0 50px rgba(16, 185, 129, 0.2);
              border-radius: 22px;
              max-width: 520px;
              width: 100%;
              padding: 36px 32px;
              text-align: center;
              color: #f8fafc;
            }

            .onboarding-progress {
              display: flex;
              align-items: center;
              justify-content: center;
              margin-bottom: 28px;
              gap: 8px;
            }

            .onboarding-step-dot {
              width: 30px;
              height: 30px;
              border-radius: 50%;
              background: #1e293b;
              color: #64748b;
              font-size: 0.85rem;
              font-weight: 700;
              display: flex;
              align-items: center;
              justify-content: center;
              border: 1px solid rgba(255, 255, 255, 0.1);
              transition: all 0.3s;
            }

            .onboarding-step-dot.active {
              background: #10b981;
              color: #fff;
              border-color: #10b981;
              box-shadow: 0 0 15px rgba(16, 185, 129, 0.5);
            }

            .onboarding-step-line {
              width: 40px;
              height: 2px;
              background: #1e293b;
              transition: all 0.3s;
            }

            .onboarding-step-line.active {
              background: #10b981;
            }

            .onboarding-pill {
              display: inline-block;
              background: rgba(16, 185, 129, 0.15);
              color: #10b981;
              border: 1px solid rgba(16, 185, 129, 0.3);
              font-size: 0.72rem;
              font-weight: 800;
              padding: 3px 10px;
              border-radius: 9999px;
              margin-bottom: 12px;
              letter-spacing: 0.08em;
            }

            .onboarding-pill.success {
              background: linear-gradient(135deg, #10b981 0%, #059669 100%);
              color: #fff;
              border: none;
            }

            .onboarding-title {
              font-size: 1.65rem;
              font-weight: 800;
              margin-bottom: 6px;
              background: linear-gradient(135deg, #fff 0%, #cbd5e1 100%);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
            }

            .onboarding-subtitle {
              font-size: 0.92rem;
              color: #94a3b8;
              margin-bottom: 24px;
              line-height: 1.5;
            }

            .onboarding-grid {
              display: flex;
              flex-direction: column;
              gap: 10px;
              margin-bottom: 26px;
              text-align: left;
            }

            .onboarding-option {
              display: flex;
              align-items: center;
              gap: 14px;
              padding: 12px 16px;
              border-radius: 12px;
              background: rgba(30, 41, 59, 0.6);
              border: 1px solid rgba(255, 255, 255, 0.08);
              cursor: pointer;
              transition: all 0.2s;
              text-align: left;
              color: #f8fafc;
            }

            .onboarding-option:hover {
              background: rgba(30, 41, 59, 0.9);
              border-color: rgba(16, 185, 129, 0.4);
            }

            .onboarding-option.selected {
              background: rgba(16, 185, 129, 0.15);
              border-color: #10b981;
              box-shadow: 0 0 20px rgba(16, 185, 129, 0.2);
            }

            .onboarding-option-emoji {
              font-size: 1.6rem;
              flex-shrink: 0;
            }

            .onboarding-option-text strong {
              display: block;
              font-size: 0.95rem;
              color: #fff;
              margin-bottom: 2px;
            }

            .onboarding-option-text p {
              font-size: 0.78rem;
              color: #94a3b8;
              margin: 0;
            }

            .onboarding-summary-box {
              background: rgba(30, 41, 59, 0.5);
              border: 1px solid rgba(255, 255, 255, 0.08);
              border-radius: 12px;
              padding: 16px;
              margin-bottom: 26px;
              display: flex;
              flex-direction: column;
              gap: 10px;
              text-align: left;
              font-size: 0.88rem;
            }

            .summary-row {
              display: flex;
              align-items: center;
              justify-content: space-between;
              color: #94a3b8;
            }

            .summary-row strong {
              color: #34d399;
            }

            .launch-btn {
              background: linear-gradient(135deg, #10b981 0%, #059669 100%);
              box-shadow: 0 10px 25px rgba(16, 185, 129, 0.4);
              font-weight: 700;
              padding: 15px;
            }

            .launch-btn:hover {
              transform: translateY(-2px);
              box-shadow: 0 14px 30px rgba(16, 185, 129, 0.5);
            }
          `}</style>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
