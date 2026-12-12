import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { motion } from 'framer-motion'

export default function SignupPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const { signUp, signInWithGoogle, loginAsDemo, isDemoMode } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const returnTo = location.state?.returnTo || '/dashboard'
  const returnState = location.state?.selectedTier ? { selectedTier: location.state.selectedTier } : undefined

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMessage('')
    setLoading(true)

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      setLoading(false)
      return
    }

    try {
      const res = await signUp(email, password, fullName)
      if (res?.error) throw res.error

      if (res?.isDuplicateUnconfirmed) {
        setError('An account with this email already exists. Please sign in instead.')
        return
      }

      if (res?.data?.user && !res?.data?.session && !isDemoMode) {
        setSuccessMessage('🎉 Account created! We have sent a confirmation link to your email. Please check your inbox (and spam folder) to verify your account.')
        return
      }

      navigate(returnTo, { state: returnState })
    } catch (err) {
      const msg = err.message || ''
      if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
        setError('Unable to reach the authentication server. Please check your connection or Supabase configuration.')
      } else {
        setError(msg || 'Failed to create account')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignup = async () => {
    try {
      const { error: authError } = await signInWithGoogle()
      if (authError) throw authError
      if (isDemoMode) navigate(returnTo, { state: returnState })
    } catch (err) {
      setError(err.message || 'Google sign-up failed')
    }
  }

  const handleDemoLogin = () => {
    loginAsDemo()
    navigate(returnTo, { state: returnState })
  }

  return (
    <div className="page--auth">
      <motion.div 
        className="auth-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Link to="/" className="auth-card__logo">
          <span className="auth-card__logo-icon">⚡</span>
          <span className="text-gradient">Kflow-ai</span>
        </Link>

        <h1 className="auth-card__title">Start creating for free</h1>
        <p className="auth-card__subtitle">No credit card required. Get 50 free credits instantly.</p>

        {error && (
          <div className="auth-card__error">
            <span>⚠️</span> {error}
          </div>
        )}

        {successMessage && (
          <div className="auth-card__success" style={{
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: '#34d399',
            padding: '14px 16px',
            borderRadius: '10px',
            fontSize: '14px',
            lineHeight: 1.5,
            marginBottom: '20px'
          }}>
            {successMessage}
          </div>
        )}

        <button type="button" className="auth-card__google-btn" onClick={handleGoogleSignup}>
          <svg width="18" height="18" viewBox="0 0 18 18">
            <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.616z"/>
            <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
            <path fill="#FBBC05" d="M3.964 10.707c-.18-.54-.282-1.117-.282-1.707s.102-1.167.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z"/>
            <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 7.293C4.672 5.166 6.656 3.58 9 3.58z"/>
          </svg>
          Continue with Google
        </button>

        <div className="auth-card__divider">
          <span>or sign up with email</span>
        </div>

        <form onSubmit={handleSubmit} className="auth-card__form">
          <div className="input-group">
            <label className="input-label" htmlFor="fullName">Full name</label>
            <input
              id="fullName"
              type="text"
              className="input"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="input"
              placeholder="Min. 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <button type="submit" className="btn btn--primary btn--full btn--lg" disabled={loading}>
            {loading ? (
              <span className="auth-card__loading">
                <span className="animate-spin">⟳</span> Creating account...
              </span>
            ) : '🚀 Create Free Account'}
          </button>
        </form>

        <button className="auth-card__demo-btn" onClick={handleDemoLogin}>
          ⚡ Try Demo Instantly (No Signup)
        </button>

        <p className="auth-card__footer">
          Already have an account? <Link to="/login" state={location.state}>Sign in</Link>
        </p>

        <p className="auth-card__terms">
          By signing up, you agree to our <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link>
        </p>
      </motion.div>

      <style>{`
        .auth-card {
          width: 100%;
          max-width: 440px;
          background: var(--bg-secondary);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-xl);
          padding: var(--space-10);
          position: relative;
          z-index: 1;
        }
        .auth-card__logo {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-xl);
          font-weight: 800;
          margin-bottom: var(--space-8);
          text-decoration: none;
        }
        .auth-card__logo-icon { font-size: var(--text-2xl); }
        .auth-card__title {
          font-size: var(--text-3xl);
          margin-bottom: var(--space-2);
        }
        .auth-card__subtitle {
          color: var(--text-muted);
          margin-bottom: var(--space-6);
        }
        .auth-card__error {
          background: var(--error-light);
          color: var(--error);
          padding: var(--space-3) var(--space-4);
          border-radius: var(--radius-md);
          font-size: var(--text-sm);
          margin-bottom: var(--space-4);
          display: flex;
          align-items: center;
          gap: var(--space-2);
        }
        .auth-card__google-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-3);
          padding: var(--space-3) var(--space-4);
          background: var(--bg-glass);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          font-weight: 600;
          font-size: var(--text-sm);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        .auth-card__google-btn:hover {
          background: var(--bg-glass-hover);
          border-color: var(--border-medium);
        }
        .auth-card__divider {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          margin: var(--space-6) 0;
          color: var(--text-muted);
          font-size: var(--text-sm);
        }
        .auth-card__divider::before,
        .auth-card__divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: var(--border-subtle);
        }
        .auth-card__form {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .auth-card__loading {
          display: flex;
          align-items: center;
          gap: var(--space-2);
        }
        .auth-card__demo-btn {
          width: 100%;
          margin-top: var(--space-3);
          padding: var(--space-3) var(--space-4);
          background: var(--accent-primary-light);
          border: 1px dashed var(--accent-primary);
          border-radius: var(--radius-md);
          color: var(--accent-primary);
          font-weight: 600;
          font-size: var(--text-sm);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        .auth-card__demo-btn:hover {
          background: var(--accent-primary);
          color: white;
          border-style: solid;
        }
        .auth-card__footer {
          text-align: center;
          margin-top: var(--space-6);
          font-size: var(--text-sm);
          color: var(--text-muted);
        }
        .auth-card__footer a {
          color: var(--accent-primary);
          font-weight: 600;
        }
        .auth-card__terms {
          text-align: center;
          margin-top: var(--space-3);
          font-size: var(--text-xs);
          color: var(--text-muted);
        }
        .auth-card__terms a {
          color: var(--text-secondary);
        }
        @media (max-width: 480px) {
          .auth-card {
            padding: var(--space-6);
            margin: var(--space-4);
          }
        }
      `}</style>
    </div>
  )
}
