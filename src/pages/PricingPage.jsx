import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../contexts/AuthContext'
import { loadLemonScript, startCheckout, LEMON_CONFIG } from '../lib/lemonSqueezy'

export default function PricingPage() {
  const { user, profile, upgradePlan } = useAuth()
  const navigate = useNavigate()
  const [annualBilling, setAnnualBilling] = useState(false)
  const [checkoutPlan, setCheckoutPlan] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [checkoutError, setCheckoutError] = useState('')

  useEffect(() => {
    loadLemonScript()
  }, [])
  
  const tiers = [
    {
      name: 'Free',
      key: 'free',
      price: 0,
      annual: 0,
      credits: '50 credits',
      creditCount: 50,
      features: ['50 AI credits/month', '5 templates', 'Basic export', 'Community support'],
      popular: false
    },
    {
      name: 'Starter',
      key: 'starter',
      price: 29,
      annual: 23,
      credits: '500 credits',
      creditCount: 500,
      features: ['500 AI credits/month', 'All 50+ templates', 'Multi-platform export', 'Content calendar', 'Email support'],
      popular: false
    },
    {
      name: 'Pro',
      key: 'pro',
      price: 49,
      annual: 39,
      credits: '2,000 credits',
      creditCount: 2000,
      features: ['2,000 AI credits/month', 'All 50+ templates', 'Brand voice training', 'Content repurposing', 'Priority support', 'AI Document Studio'],
      popular: true
    },
    {
      name: 'Business',
      key: 'business',
      price: 99,
      annual: 79,
      credits: '10,000 credits',
      creditCount: 10000,
      features: ['10,000 AI credits/month', 'All 70+ Pro templates', 'Unlimited Brand Voice profiles', 'Multi-platform repurposing', 'Long-form Document Studio', 'Priority high-speed AI', 'Dedicated VIP support'],
      popular: false
    }
  ]

  const handleCheckout = (tier) => {
    setCheckoutError('')
    if (tier.price === 0) {
      if (user) {
        if (profile?.plan_tier && profile.plan_tier !== 'free') {
          window.open(`${LEMON_CONFIG.storeUrl}/billing`, '_blank', 'noopener,noreferrer')
        } else {
          navigate('/dashboard')
        }
      } else {
        navigate('/signup')
      }
      return
    }

    if (!user) {
      navigate('/signup', { state: { returnTo: '/pricing', selectedTier: tier.key } })
      return
    }

    startCheckout({
      planKey: tier.key,
      isAnnual: annualBilling,
      user,
      onSimulatorSuccess: (simulatedData) => {
        setCheckoutPlan({ ...tier, ...simulatedData })
      },
      onUnavailable: ({ name, isAnnual: wasAnnual, hasMonthlyFallback }) => {
        if (wasAnnual && hasMonthlyFallback) {
          setCheckoutError(`Annual checkout for ${name} is being finalized. Please switch to Monthly billing to upgrade now.`)
        } else {
          setCheckoutError(`Checkout for ${name} is temporarily unavailable. Please try again shortly.`)
        }
      }
    })
  }

  return (
    <div className="pricing-page-wrap page--landing">
      {/* Header / Navbar */}
      <header className="pricing-header container">
        <Link to="/" className="pricing-logo">
          <span className="pricing-logo-icon">⚡</span>
          <span className="pricing-logo-text text-gradient">Kflow-ai</span>
        </Link>
        <Link to="/dashboard" className="btn btn--secondary btn--sm">Go to Dashboard</Link>
      </header>

      {/* Main Section */}
      <main className="pricing-main container">
        <div className="pricing-hero">
          <h1 className="pricing-hero__title">Simple, transparent <span className="text-gradient">pricing plans</span></h1>
          <p className="pricing-hero__subtitle">Start generating engaging content today. Choose a plan that fits your creation volume.</p>
        </div>

        {/* Toggle */}
        <div className="pricing-toggle-wrap">
          <span className={!annualBilling ? 'active' : ''}>Monthly</span>
          <button 
            className={`pricing-switch ${annualBilling ? 'pricing-switch--on' : ''}`}
            onClick={() => { setAnnualBilling(!annualBilling); setCheckoutError('') }}
          >
            <span className="pricing-switch-thumb"></span>
          </button>
          <span className={annualBilling ? 'active' : ''}>
            Annually <span className="save-badge">Save 20%</span>
          </span>
        </div>

        {checkoutError && (
          <div style={{
            maxWidth: '640px',
            margin: '0 auto var(--space-8)',
            background: 'rgba(245, 158, 11, 0.12)',
            border: '1px solid rgba(245, 158, 11, 0.35)',
            color: '#fbbf24',
            padding: '12px 16px',
            borderRadius: '10px',
            fontSize: '0.9rem',
            textAlign: 'center'
          }}>
            ⚠️ {checkoutError}
          </div>
        )}

        {/* Tiers Grid */}
        <div className="pricing-grid">
          {tiers.map((tier, i) => (
            <motion.div 
              key={tier.name}
              className={`price-card ${tier.popular ? 'price-card--popular' : ''}`}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              {tier.popular && <span className="popular-badge">Most Popular</span>}
              <h3 className="price-card__name">{tier.name}</h3>
              <p className="price-card__credits">{tier.credits}/month</p>
              
              <div className="price-card__price-row">
                <span className="price-card__dollar">$</span>
                <span className="price-card__amount">{annualBilling ? tier.annual : tier.price}</span>
                <span className="price-card__period">/mo</span>
              </div>

              {annualBilling && tier.price > 0 && (
                <p className="price-card__billed">Billed ${tier.annual * 12}/year</p>
              )}

              <div className="divider"></div>

              <ul className="price-card__features">
                {tier.features.map(f => (
                  <li key={f}><span className="check">✓</span> {f}</li>
                ))}
              </ul>

              {tier.price === 0 ? (
                <button 
                  onClick={() => handleCheckout(tier)} 
                  className="btn btn--secondary btn--full" 
                  style={{ marginTop: 'auto' }}
                  disabled={user && profile?.plan_tier === 'free'}
                >
                  {user ? (profile?.plan_tier === 'free' ? '✓ Current Plan' : 'Manage / Downgrade Plan ↗') : 'Get Started for Free'}
                </button>
              ) : (
                <button 
                  className={`btn btn--full ${tier.popular ? 'btn--primary' : 'btn--secondary'}`}
                  style={{ marginTop: 'auto' }}
                  onClick={() => handleCheckout(tier)}
                  disabled={profile?.plan_tier === tier.key}
                >
                  {profile?.plan_tier === tier.key ? '✓ Current Plan' : `Choose ${tier.name} Plan`}
                </button>
              )}
            </motion.div>
          ))}
        </div>
      </main>

      {/* Checkout Modal Mock */}
      <AnimatePresence>
        {checkoutPlan && (
          <div className="modal-backdrop" onClick={() => setCheckoutPlan(null)}>
            <motion.div 
              className="modal"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              style={{ maxWidth: '440px' }}
            >
              <div className="modal__header">
                <h3 className="modal__title">💳 Complete Checkout</h3>
                <button className="modal__close" onClick={() => setCheckoutPlan(null)}>✕</button>
              </div>

              <div className="checkout-modal">
                <div className="checkout-summary">
                  <span>Plan:</span>
                  <strong>{checkoutPlan.name} ({annualBilling ? 'Annual' : 'Monthly'})</strong>
                </div>
                <div className="checkout-summary">
                  <span>Billed Total:</span>
                  <strong>${annualBilling ? checkoutPlan.annual * 12 : checkoutPlan.price}</strong>
                </div>

                <div className="divider"></div>

                <p className="checkout-notice">
                  💳 This is a simulated LemonSqueezy payment screen. Click "Complete Purchase" to upgrade your workspace profile tier instantly.
                </p>

                <div className="checkout-form">
                  <div className="input-group">
                    <label className="input-label">Card Number</label>
                    <input type="text" className="input" placeholder="4242 4242 4242 4242" disabled />
                  </div>
                  <div className="grid grid-2 gap-4" style={{ marginTop: 'var(--space-3)' }}>
                    <div className="input-group">
                      <label className="input-label">Expiry Date</label>
                      <input type="text" className="input" placeholder="12/28" disabled />
                    </div>
                    <div className="input-group">
                      <label className="input-label">CVC</label>
                      <input type="text" className="input" placeholder="123" disabled />
                    </div>
                  </div>
                </div>

                <button 
                  className="btn btn--primary btn--full btn--lg" 
                  style={{ marginTop: 'var(--space-6)' }}
                  disabled={isProcessing}
                  onClick={async () => {
                    setIsProcessing(true)
                    try {
                      await upgradePlan(checkoutPlan.key || checkoutPlan.name.toLowerCase(), checkoutPlan.creditCount || checkoutPlan.credits)
                      setSuccessMessage(`🎉 Successfully upgraded to the ${checkoutPlan.name} Plan! Your credits have been refilled.`)
                      setTimeout(() => {
                        setCheckoutPlan(null)
                        navigate('/dashboard')
                      }, 1200)
                    } catch (err) {
                      console.error('Upgrade failed:', err)
                      setCheckoutPlan(null)
                    } finally {
                      setIsProcessing(false)
                    }
                  }}
                >
                  {isProcessing ? '⏳ Upgrading...' : '🚀 Complete Purchase'}
                </button>

                {successMessage && (
                  <p style={{ marginTop: '12px', color: '#10b981', fontSize: '0.9rem', fontWeight: 600 }}>
                    {successMessage}
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        .pricing-page-wrap {
          padding-bottom: var(--space-20);
        }

        .pricing-header {
          height: var(--navbar-height);
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--border-subtle);
        }

        .pricing-logo {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          text-decoration: none;
        }

        .pricing-logo-icon {
          font-size: 1.5rem;
        }

        .pricing-logo-text {
          font-size: var(--text-lg);
          font-weight: 800;
        }

        .pricing-hero {
          text-align: center;
          padding: var(--space-16) 0 var(--space-8);
        }

        .pricing-hero__title {
          font-size: clamp(2rem, 5vw, var(--text-5xl));
          margin-bottom: var(--space-4);
          letter-spacing: var(--tracking-tight);
        }

        .pricing-hero__subtitle {
          font-size: var(--text-base);
          color: var(--text-muted);
          max-width: 600px;
          margin: 0 auto;
        }

        .pricing-toggle-wrap {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-4);
          margin-bottom: var(--space-12);
          color: var(--text-secondary);
          font-size: var(--text-sm);
        }

        .pricing-toggle-wrap .active {
          color: var(--text-primary);
          font-weight: 600;
        }

        .pricing-switch {
          width: 50px;
          height: 26px;
          border-radius: var(--radius-full);
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          position: relative;
          cursor: pointer;
        }

        .pricing-switch--on {
          background: var(--accent-primary);
          border-color: var(--accent-primary);
        }

        .pricing-switch-thumb {
          position: absolute;
          top: 2px;
          left: 2px;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: white;
          transition: transform var(--transition-base);
        }

        .pricing-switch--on .pricing-switch-thumb {
          transform: translateX(24px);
        }

        .save-badge {
          background: var(--success-light);
          color: var(--success);
          font-size: 10px;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: var(--radius-full);
          text-transform: uppercase;
        }

        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: var(--space-6);
          align-items: stretch;
        }

        .price-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-xl);
          padding: var(--space-8);
          display: flex;
          flex-direction: column;
          position: relative;
          transition: all var(--transition-base);
        }

        .price-card:hover {
          transform: translateY(-4px);
          border-color: var(--border-light);
          box-shadow: var(--shadow-lg);
        }

        .price-card--popular {
          border-color: var(--accent-primary);
          box-shadow: var(--shadow-glow);
          transform: scale(1.03);
        }

        .price-card--popular:hover {
          transform: scale(1.03) translateY(-4px);
        }

        .popular-badge {
          position: absolute;
          top: -12px;
          left: 50%;
          transform: translateX(-50%);
          background: var(--gradient-primary);
          color: white;
          font-size: 10px;
          font-weight: 700;
          padding: 4px 12px;
          border-radius: var(--radius-full);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .price-card__name {
          font-size: var(--text-lg);
          margin-bottom: 2px;
        }

        .price-card__credits {
          font-size: var(--text-xs);
          color: var(--text-muted);
          margin-bottom: var(--space-6);
        }

        .price-card__price-row {
          display: flex;
          align-items: baseline;
          margin-bottom: var(--space-1);
        }

        .price-card__dollar {
          font-size: var(--text-xl);
          font-weight: 700;
        }

        .price-card__amount {
          font-size: var(--text-5xl);
          font-weight: 800;
        }

        .price-card__period {
          font-size: var(--text-sm);
          color: var(--text-muted);
        }

        .price-card__billed {
          font-size: var(--text-xs);
          color: var(--text-muted);
          margin-bottom: var(--space-4);
        }

        .price-card__features {
          list-style: none;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
          margin-bottom: var(--space-8);
        }

        .price-card__features li {
          font-size: var(--text-sm);
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          gap: var(--space-2);
        }

        .price-card__features .check {
          color: var(--success);
          font-weight: bold;
        }

        .checkout-summary {
          display: flex;
          justify-content: space-between;
          font-size: var(--text-sm);
          margin-bottom: var(--space-2);
        }

        .checkout-notice {
          font-size: var(--text-xs);
          color: var(--text-muted);
          line-height: var(--leading-relaxed);
          background: rgba(255,255,255,0.02);
          padding: var(--space-3);
          border-radius: var(--radius-sm);
          border-left: 3px solid var(--warning);
          margin-bottom: var(--space-4);
        }
      `}</style>
    </div>
  )
}
