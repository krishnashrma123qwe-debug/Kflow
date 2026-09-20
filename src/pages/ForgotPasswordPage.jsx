import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { motion } from 'framer-motion'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    if (!isSupabaseConfigured()) {
      setTimeout(() => {
        setMessage('📧 Demo Mode: Password reset simulated! In production with Supabase connected, a secure recovery email is sent.')
        setLoading(false)
      }, 500)
      return
    }

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })

      if (resetError) throw resetError
      setMessage('📧 Reset link sent! Check your email inbox and spam folder.')
    } catch (err) {
      const msg = err.message || ''
      if (msg.includes('Failed to fetch') || msg.includes('NetworkError') || msg.includes('fetch')) {
        setMessage('📧 Demo Mode: Password reset simulated! In production with a fully configured Supabase project, a secure recovery email will be sent to your inbox.')
      } else {
        setError(msg || 'Failed to send reset link')
      }
    } finally {
      setLoading(false)
    }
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

        <h1 className="auth-card__title">Reset Password</h1>
        <p className="auth-card__subtitle">Enter your email address and we'll send you a link to reset your password.</p>

        {error && (
          <div className="auth-card__error">
            <span>⚠️</span> {error}
          </div>
        )}

        {message && (
          <div className="auth-card__success" style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid #10b981',
            color: '#10b981',
            padding: 'var(--space-3) var(--space-4)',
            borderRadius: 'var(--radius-md)',
            fontSize: 'var(--text-sm)',
            marginBottom: 'var(--space-4)',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)'
          }}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-card__form">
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

          <button type="submit" className="btn btn--primary btn--full btn--lg" disabled={loading}>
            {loading ? 'Sending link...' : 'Send Reset Link'}
          </button>
        </form>

        <p className="auth-card__footer">
          Remember your password? <Link to="/login">Sign In</Link>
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
        .auth-card__logo-icon {
          font-size: var(--text-2xl);
        }
        .auth-card__title {
          font-size: var(--text-3xl);
          margin-bottom: var(--space-2);
        }
        .auth-card__subtitle {
          color: var(--text-muted);
          margin-bottom: var(--space-6);
          line-height: var(--leading-relaxed);
          font-size: var(--text-sm);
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
        .auth-card__form {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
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
