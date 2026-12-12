/**
 * Lemon Squeezy Billing & Checkout Integration
 * Supports both official Lemon.js overlay checkout and direct hosted checkout URLs
 */

import { isSupabaseConfigured } from './supabase'

// Environment variable configuration for Lemon Squeezy product checkout URLs
export const LEMON_CONFIG = {
  storeUrl: import.meta.env.VITE_LEMONSQUEEZY_STORE_URL || 'https://kflow-ai.lemonsqueezy.com',
  plans: {
    starter: {
      monthly: import.meta.env.VITE_LEMONSQUEEZY_STARTER_MONTHLY_URL || '',
      annual: import.meta.env.VITE_LEMONSQUEEZY_STARTER_ANNUAL_URL || '',
      credits: 500,
      name: 'Starter'
    },
    pro: {
      monthly: import.meta.env.VITE_LEMONSQUEEZY_PRO_MONTHLY_URL || '',
      annual: import.meta.env.VITE_LEMONSQUEEZY_PRO_ANNUAL_URL || '',
      credits: 2000,
      name: 'Pro'
    },
    business: {
      monthly: import.meta.env.VITE_LEMONSQUEEZY_BUSINESS_MONTHLY_URL || '',
      annual: import.meta.env.VITE_LEMONSQUEEZY_BUSINESS_ANNUAL_URL || '',
      credits: 10000,
      name: 'Business'
    }
  }
}

/**
 * Initialize Lemon.js script on page
 */
export function loadLemonScript() {
  if (typeof window === 'undefined') return
  if (document.getElementById('lemonsqueezy-js')) return

  const script = document.createElement('script')
  script.id = 'lemonsqueezy-js'
  script.src = 'https://assets.lemonsqueezy.com/lemon.js'
  script.async = true
  script.onload = () => {
    window.createLemonSqueezy?.()
  }
  document.head.appendChild(script)
}

/**
 * Open Lemon Squeezy checkout or fallback to simulator
 */
export function startCheckout({ planKey, isAnnual = false, user = null, onSimulatorSuccess = null, onUnavailable = null }) {
  const planInfo = LEMON_CONFIG.plans[planKey.toLowerCase()]
  if (!planInfo) {
    console.error(`Plan "${planKey}" not found in Lemon Squeezy configuration`)
    return false
  }

  const rawUrl = isAnnual ? planInfo.annual : planInfo.monthly

  // If real checkout URL is configured, attach user metadata and open
  if (rawUrl && rawUrl.startsWith('http')) {
    const url = new URL(rawUrl)
    if (user?.email) {
      url.searchParams.set('checkout[email]', user.email)
    }
    if (user?.id) {
      url.searchParams.set('checkout[custom][user_id]', user.id)
    }

    // Try Lemon.js overlay if available, otherwise navigate
    if (window.LemonSqueezy?.Url) {
      window.LemonSqueezy.Url.Open(url.toString())
    } else {
      window.location.href = url.toString()
    }
    return true
  }

  // Only allow checkout simulator in Demo Mode (or when live checkout/Supabase isn't configured)
  const isDemoSession = !isSupabaseConfigured() || !user || user.id === 'demo-user-001'
  if (isDemoSession && onSimulatorSuccess) {
    onSimulatorSuccess({
      planTier: planKey.toLowerCase(),
      credits: planInfo.credits,
      name: planInfo.name,
      isAnnual
    })
    return false
  }

  if (onUnavailable) {
    onUnavailable({
      planTier: planKey.toLowerCase(),
      name: planInfo.name,
      isAnnual,
      hasMonthlyFallback: !!planInfo.monthly
    })
  }

  return false
}
