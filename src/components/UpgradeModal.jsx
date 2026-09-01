import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'

export default function UpgradeModal({ 
  isOpen, 
  onClose, 
  requiredCredits = 5, 
  currentCredits = 0,
  isProLock = false,
  title = null,
  subtitle = null,
  ctaText = null
}) {
  if (!isOpen) return null

  const displayTitle = title || (isProLock ? 'Pro Template Locked' : 'Out of AI Credits')
  const displaySubtitle = subtitle || (isProLock 
    ? 'This advanced template is exclusive to Starter & Pro plans. Upgrade today to unlock all 50+ E-Commerce, Ad Copy & Marketing Framework templates!'
    : `This generation requires ${requiredCredits} credits, but your balance has ${currentCredits} credits remaining.`)
  const displayCta = ctaText || (isProLock ? '🚀 Upgrade to Unlock All Templates' : '🚀 Upgrade Plan & Refill Credits')
  const icon = isProLock ? '🔒' : '⚡'

  return (
    <AnimatePresence>
      <div className="upgrade-modal-backdrop" onClick={onClose}>
        <motion.div 
          className="upgrade-modal-card" 
          onClick={e => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3 }}
        >
          <button className="upgrade-modal-close" onClick={onClose}>✕</button>

          <div className="upgrade-modal-icon-wrap">
            <span className="upgrade-modal-icon">{icon}</span>
          </div>

          <h2 className="upgrade-modal-title">{displayTitle}</h2>
          <p className="upgrade-modal-subtitle">
            {displaySubtitle}
          </p>

          <div className="upgrade-modal-perks">
            <div className="upgrade-modal-perk">
              <span className="perk-check">✓</span>
              <span><strong>Starter Plan</strong>: 500 monthly credits ($29/mo)</span>
            </div>
            <div className="upgrade-modal-perk popular">
              <span className="perk-check">✓</span>
              <span><strong>Pro Plan (Best Value)</strong>: 2,000 monthly credits ($49/mo)</span>
            </div>
            <div className="upgrade-modal-perk">
              <span className="perk-check">✓</span>
              <span><strong>Business Plan</strong>: 10,000 monthly credits ($99/mo)</span>
            </div>
          </div>

          <div className="upgrade-modal-actions">
            <Link to="/pricing" className="btn btn--primary btn--full upgrade-btn">
              {displayCta}
            </Link>
            <button className="btn btn--ghost btn--full" onClick={onClose} style={{ marginTop: '8px' }}>
              Maybe Later
            </button>
          </div>

          <style>{`
            .upgrade-modal-backdrop {
              position: fixed;
              inset: 0;
              background: rgba(0, 0, 0, 0.75);
              backdrop-filter: blur(8px);
              display: flex;
              align-items: center;
              justify-content: center;
              z-index: 9999;
              padding: 20px;
            }
            .upgrade-modal-card {
              position: relative;
              background: #0f172a;
              border: 1px solid rgba(16, 185, 129, 0.4);
              box-shadow: 0 25px 60px rgba(0, 0, 0, 0.8), 0 0 40px rgba(16, 185, 129, 0.2);
              border-radius: 20px;
              width: 100%;
              max-width: 480px;
              padding: 32px 28px;
              text-align: center;
              color: #f8fafc;
            }
            .upgrade-modal-close {
              position: absolute;
              top: 16px;
              right: 16px;
              background: rgba(255, 255, 255, 0.08);
              border: none;
              color: #94a3b8;
              font-size: 16px;
              cursor: pointer;
              width: 32px;
              height: 32px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              transition: all 0.2s;
            }
            .upgrade-modal-close:hover {
              background: rgba(255, 255, 255, 0.15);
              color: #fff;
            }
            .upgrade-modal-icon-wrap {
              width: 64px;
              height: 64px;
              margin: 0 auto 16px;
              background: rgba(16, 185, 129, 0.15);
              border: 1px solid rgba(16, 185, 129, 0.3);
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
            }
            .upgrade-modal-icon {
              font-size: 32px;
            }
            .upgrade-modal-title {
              font-size: 1.6rem;
              font-weight: 800;
              margin-bottom: 8px;
              background: linear-gradient(135deg, #fff 0%, #10b981 100%);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
            }
            .upgrade-modal-subtitle {
              font-size: 0.95rem;
              color: #94a3b8;
              margin-bottom: 24px;
              line-height: 1.5;
            }
            .upgrade-modal-subtitle strong {
              color: #38bdf8;
            }
            .upgrade-modal-perks {
              background: rgba(15, 23, 42, 0.6);
              border: 1px solid rgba(255, 255, 255, 0.08);
              border-radius: 12px;
              padding: 16px;
              margin-bottom: 24px;
              text-align: left;
              display: flex;
              flex-direction: column;
              gap: 10px;
            }
            .upgrade-modal-perk {
              display: flex;
              align-items: center;
              gap: 10px;
              font-size: 0.88rem;
              color: #cbd5e1;
            }
            .upgrade-modal-perk.popular {
              color: #34d399;
              font-weight: 600;
            }
            .perk-check {
              color: #10b981;
              font-weight: bold;
            }
            .upgrade-btn {
              background: linear-gradient(135deg, #10b981 0%, #059669 100%);
              box-shadow: 0 10px 25px rgba(16, 185, 129, 0.4);
              font-weight: 700;
              padding: 14px;
              border-radius: 10px;
              text-decoration: none;
              display: inline-block;
            }
            .upgrade-btn:hover {
              transform: translateY(-2px);
              box-shadow: 0 14px 30px rgba(16, 185, 129, 0.5);
            }
          `}</style>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
