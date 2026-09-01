import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

export default function ProGate({ 
  title = 'Pro Feature Locked', 
  featureName = 'This feature',
  description = 'Upgrade to the Pro Plan to unlock this advanced tool and get 2,000 monthly AI credits.'
}) {
  return (
    <div className="pro-gate-overlay">
      <motion.div 
        className="pro-gate-card"
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="pro-gate-lock-icon">🔒</div>
        
        <div className="pro-gate-badge">PRO PLAN REQUIRED</div>
        
        <h2 className="pro-gate-title">{title}</h2>
        <p className="pro-gate-desc">{description}</p>

        <div className="pro-gate-perks">
          <div className="pro-gate-perk">
            <span className="perk-check">✓</span>
            <span>Full unrestricted access to <strong>{featureName}</strong></span>
          </div>
          <div className="pro-gate-perk">
            <span className="perk-check">✓</span>
            <span><strong>2,000 AI Credits/month</strong> (refilled every 30 days)</span>
          </div>
          <div className="pro-gate-perk">
            <span className="perk-check">✓</span>
            <span>All 50+ templates & Marketing Frameworks</span>
          </div>
        </div>

        <div className="pro-gate-actions">
          <Link to="/pricing" className="btn btn--primary btn--full btn--lg pro-gate-btn">
            🚀 Upgrade to Pro for $49/mo
          </Link>
          <Link to="/dashboard" className="btn btn--ghost btn--full" style={{ marginTop: '8px' }}>
            ← Back to Dashboard
          </Link>
        </div>
      </motion.div>

      <style>{`
        .pro-gate-overlay {
          position: absolute;
          inset: 0;
          backdrop-filter: blur(12px);
          background: rgba(11, 15, 25, 0.75);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 50;
          padding: 24px;
        }

        .pro-gate-card {
          background: rgba(15, 23, 42, 0.95);
          border: 1px solid rgba(16, 185, 129, 0.35);
          box-shadow: 0 30px 70px rgba(0, 0, 0, 0.9), 0 0 50px rgba(16, 185, 129, 0.15);
          border-radius: 20px;
          padding: 36px 30px;
          max-width: 480px;
          width: 100%;
          text-align: center;
          color: #f8fafc;
        }

        .pro-gate-lock-icon {
          font-size: 2.5rem;
          margin-bottom: 12px;
        }

        .pro-gate-badge {
          display: inline-block;
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: #fff;
          font-size: 0.72rem;
          font-weight: 800;
          padding: 4px 10px;
          border-radius: 9999px;
          letter-spacing: 0.08em;
          margin-bottom: 14px;
          text-transform: uppercase;
        }

        .pro-gate-title {
          font-size: 1.6rem;
          font-weight: 800;
          margin-bottom: 10px;
          background: linear-gradient(135deg, #fff 0%, #cbd5e1 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .pro-gate-desc {
          font-size: 0.92rem;
          color: #94a3b8;
          line-height: 1.55;
          margin-bottom: 22px;
        }

        .pro-gate-perks {
          background: rgba(30, 41, 59, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 12px;
          padding: 16px;
          margin-bottom: 24px;
          text-align: left;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .pro-gate-perk {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.88rem;
          color: #cbd5e1;
        }

        .perk-check {
          color: #10b981;
          font-weight: bold;
        }

        .pro-gate-btn {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          box-shadow: 0 10px 25px rgba(16, 185, 129, 0.35);
          font-weight: 700;
          text-decoration: none;
        }

        .pro-gate-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 30px rgba(16, 185, 129, 0.45);
        }
      `}</style>
    </div>
  )
}
