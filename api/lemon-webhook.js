import crypto from 'crypto'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const WEBHOOK_SECRET = process.env.LEMONSQUEEZY_WEBHOOK_SECRET

// Plan credits mapping
const PLAN_LIMITS = {
  starter: 500,
  pro: 2000,
  business: 10000,
  free: 50
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  // 1. Verify Lemon Squeezy HMAC signature
  const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body)
  const signature = req.headers['x-signature']

  if (WEBHOOK_SECRET && signature) {
    const hmac = crypto.createHmac('sha256', WEBHOOK_SECRET)
    const digest = Buffer.from(hmac.update(rawBody).digest('hex'), 'utf8')
    const signatureBuffer = Buffer.from(signature, 'utf8')

    if (digest.length !== signatureBuffer.length || !crypto.timingSafeEqual(digest, signatureBuffer)) {
      return res.status(400).json({ error: 'Invalid webhook signature' })
    }
  }

  const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  const eventName = payload.meta?.event_name
  const customData = payload.meta?.custom_data || {}
  const userId = customData.user_id
  const userEmail = payload.data?.attributes?.user_email
  const variantName = payload.data?.attributes?.first_order_item?.variant_name?.toLowerCase() || ''
  const status = payload.data?.attributes?.status // 'active', 'cancelled', 'past_due', etc.

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.warn('Supabase service credentials missing for webhook processing')
    return res.status(200).json({ received: true, warning: 'Supabase credentials missing' })
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

  try {
    // Determine plan tier from variant name
    let planTier = 'free'
    if (variantName.includes('starter')) planTier = 'starter'
    else if (variantName.includes('pro')) planTier = 'pro'
    else if (variantName.includes('business')) planTier = 'business'

    // Handle Subscription Events
    if (eventName === 'subscription_created' || eventName === 'subscription_updated') {
      const credits = PLAN_LIMITS[planTier] || 50

      // Update public.users
      let query = supabase.from('users').update({
        plan_tier: planTier,
        credits_remaining: credits,
        credits_monthly_limit: credits
      })

      if (userId) {
        query = query.eq('id', userId)
      } else if (userEmail) {
        query = query.eq('email', userEmail)
      }

      await query

      // Log subscription in public.subscriptions
      if (userId) {
        await supabase.from('subscriptions').upsert({
          user_id: userId,
          plan_tier: planTier,
          payment_provider_id: payload.data?.id?.toString(),
          status: status || 'active',
          current_period_start: payload.data?.attributes?.created_at,
          current_period_end: payload.data?.attributes?.renews_at
        })
      }
    } else if (eventName === 'subscription_cancelled' || eventName === 'subscription_expired') {
      // Downgrade user to free tier
      let query = supabase.from('users').update({
        plan_tier: 'free',
        credits_remaining: 50,
        credits_monthly_limit: 50
      })

      if (userId) {
        query = query.eq('id', userId)
      } else if (userEmail) {
        query = query.eq('email', userEmail)
      }

      await query
    }

    return res.status(200).json({ success: true, event: eventName })
  } catch (err) {
    console.error('Webhook handling error:', err)
    return res.status(500).json({ error: err.message })
  }
}
