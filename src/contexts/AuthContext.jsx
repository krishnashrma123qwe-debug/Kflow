import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { sendWelcomeEmail, sendLowCreditsEmail } from '../lib/emailService'

const AuthContext = createContext(null)

// Demo user for when Supabase isn't configured
const DEMO_USER = {
  id: 'demo-user-001',
  email: 'demo@kflow-ai.ai',
  user_metadata: {
    full_name: 'Demo User',
    avatar_url: null
  }
}

// Default user profile
const DEFAULT_PROFILE = {
  plan_tier: 'free',
  credits_remaining: 50,
  credits_monthly_limit: 50,
  brand_voice: null,
  full_name: 'Demo User',
  avatar_url: null
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(DEFAULT_PROFILE)
  const [loading, setLoading] = useState(true)
  const [isDemoMode, setIsDemoMode] = useState(!isSupabaseConfigured())

  // Fetch user profile from Supabase
  const fetchProfile = useCallback(async (userId) => {
    try {
      const saved = JSON.parse(localStorage.getItem('cf_user_profile') || 'null')
      if (saved) setProfile(saved)
    } catch { /* ignore */ }

    if (isDemoMode) {
      return
    }

    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) throw error
      if (data) {
        setProfile(data)
        localStorage.setItem('cf_user_profile', JSON.stringify(data))
      }
    } catch (err) {
      console.warn('Profile fetch failed, using defaults:', err.message)
    }
  }, [isDemoMode])

  // Initialize auth state
  useEffect(() => {
    if (isDemoMode) {
      try {
        const hasDemoSession = localStorage.getItem('cf_demo_session') === 'true'
        if (hasDemoSession) {
          setUser(DEMO_USER)
          const saved = JSON.parse(localStorage.getItem('cf_user_profile') || 'null')
          if (saved) setProfile(saved)
        }
      } catch { /* ignore */ }
      setLoading(false)
      return
    }

    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchProfile(session.user.id)
      setLoading(false)
    }).catch(err => {
      console.warn('Session check failed:', err)
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setUser(session?.user ?? null)
        if (session?.user) {
          await fetchProfile(session.user.id)
        } else {
          setProfile(DEFAULT_PROFILE)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [isDemoMode, fetchProfile])

  // Sign up with email
  const signUp = async (email, password, fullName) => {
    if (isDemoMode) {
      setUser({ ...DEMO_USER, email, user_metadata: { full_name: fullName } })
      setProfile({ ...DEFAULT_PROFILE, full_name: fullName })
      sendWelcomeEmail({ email, fullName }).catch(() => {})
      return { error: null }
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName }
      }
    })

    const isDuplicateUnconfirmed = data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0
    if (!error && email && !isDuplicateUnconfirmed) {
      sendWelcomeEmail({ email, fullName }).catch(() => {})
    }

    return { data, error, isDuplicateUnconfirmed }
  }

  // Sign in with email
  const signIn = async (email, password) => {
    if (isDemoMode) {
      setUser({ ...DEMO_USER, email })
      setProfile(DEFAULT_PROFILE)
      return { error: null }
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    return { data, error }
  }

  // Sign in with Google OAuth
  const signInWithGoogle = async () => {
    if (isDemoMode) {
      setUser(DEMO_USER)
      setProfile(DEFAULT_PROFILE)
      return { error: null }
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`
      }
    })
    return { data, error }
  }

  // Sign out
  const signOut = async () => {
    try {
      localStorage.removeItem('cf_demo_session')
      localStorage.removeItem('cf_user_profile')
    } catch { /* ignore */ }

    if (isDemoMode) {
      setUser(null)
      setProfile(DEFAULT_PROFILE)
      return
    }

    await supabase.auth.signOut()
    setUser(null)
    setProfile(DEFAULT_PROFILE)
  }

  // Deduct or sync credits (when authoritativeBalance is provided from server, avoid double deduction)
  const useCredits = async (amount, authoritativeBalance = null) => {
    const hasServerBalance = typeof authoritativeBalance === 'number' && !Number.isNaN(authoritativeBalance)
    const newCredits = hasServerBalance
      ? Math.max(0, authoritativeBalance)
      : Math.max(0, (profile?.credits_remaining ?? 0) - amount)

    setProfile(prev => {
      const updated = { ...prev, credits_remaining: newCredits }
      try {
        localStorage.setItem('cf_user_profile', JSON.stringify(updated))
      } catch { /* ignore */ }
      return updated
    })

    // Check for low credits warning email trigger (<= 10 credits)
    if (newCredits <= 10 && user?.email && (profile?.plan_tier === 'free' || !profile?.plan_tier)) {
      sendLowCreditsEmail({
        email: user.email,
        fullName: profile?.full_name || user?.user_metadata?.full_name || 'Creator',
        remainingCredits: newCredits
      }).catch(() => {})
    }

    // Only persist from client when server did not already deduct
    if (!hasServerBalance && !isDemoMode && user) {
      try {
        await supabase
          .from('users')
          .update({ credits_remaining: newCredits })
          .eq('id', user.id)
      } catch (err) {
        console.warn('Failed to update credits in database:', err.message)
      }
    }
  }

  // Check if user has enough credits
  const hasCredits = (amount = 1) => {
    return profile.credits_remaining >= amount
  }

  // Demo login shortcut
  const loginAsDemo = () => {
    try {
      localStorage.setItem('cf_demo_session', 'true')
    } catch { /* ignore */ }
    setUser(DEMO_USER)
    setProfile(DEFAULT_PROFILE)
  }

  // Upgrade plan tier and refill credits
  const upgradePlan = async (newTier, creditLimit) => {
    const limits = {
      starter: 500,
      pro: 2000,
      business: 10000,
      free: 50
    }
    const credits = creditLimit || limits[newTier.toLowerCase()] || 50
    const updated = {
      ...profile,
      plan_tier: newTier.toLowerCase(),
      credits_remaining: credits,
      credits_monthly_limit: credits
    }
    setProfile(updated)
    try {
      localStorage.setItem('cf_user_profile', JSON.stringify(updated))
    } catch { /* ignore */ }

    // If user is not signed in yet, activate session so they land straight on dashboard
    if (!user) {
      setUser(DEMO_USER)
    }

    if (!isDemoMode && user) {
      try {
        await supabase
          .from('users')
          .update({
            plan_tier: newTier.toLowerCase(),
            credits_remaining: credits,
            credits_monthly_limit: credits
          })
          .eq('id', user.id)
      } catch (err) {
        console.warn('Failed to update plan in Supabase:', err.message)
      }
    }
  }

  // Update user profile in Supabase database
  const updateProfile = async (updates) => {
    const updated = { ...profile, ...updates }
    setProfile(updated)
    try {
      localStorage.setItem('cf_user_profile', JSON.stringify(updated))
    } catch { /* ignore */ }

    if (!isDemoMode && user) {
      try {
        const dbUpdates = {}
        if (updates.full_name !== undefined) dbUpdates.full_name = updates.full_name
        if (updates.brand_voice !== undefined) dbUpdates.brand_voice = updates.brand_voice

        const { error } = await supabase
          .from('users')
          .update(dbUpdates)
          .eq('id', user.id)
        if (error) throw error
        return { error: null }
      } catch (err) {
        console.error('Error updating profile in Supabase:', err.message)
        return { error: err }
      }
    }
    return { error: null }
  }

  const value = {
    user,
    profile,
    loading,
    isDemoMode,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    useCredits,
    hasCredits,
    upgradePlan,
    loginAsDemo,
    updateProfile,
    isAuthenticated: !!user
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext
