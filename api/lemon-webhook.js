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

// Disable automatic body parsing so we can read the raw byte stream for HMAC signature verification
export const config = {
  api: {
    bodyParser: false
  }
}

async function getRawBody(readable) {
  const chunks = []
  for await (const chunk of readable) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }
  return Buffer.concat(chunks)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  // 1. Collect exact raw body stream for HMAC calculation
  let rawBodyBuffer
  if (Buffer.isBuffer(req.body)) {
    rawBodyBuffer = req.body
  } else if (typeof req.body === 'string') {
    rawBodyBuffer = Buffer.from(req.body, 'utf8')
  } else {
    rawBodyBuffer = await getRawBody(req)
  }

  const signature = req.headers['x-signature']

  // 2. Verify Lemon Squeezy HMAC signature
  if (WEBHOOK_SECRET) {
    if (!signature) {
      console.error('Missing webhook signature header')
      return res.status(401).json({ error: 'Missing webhook signature' })
    }

    const hmac = crypto.createHmac('sha256', WEBHOOK_SECRET)
    const digest = Buffer.from(hmac.update(rawBodyBuffer).digest('hex'), 'utf8')
    const signatureBuffer = Buffer.from(signature, 'utf8')

    if (digest.length !== signatureBuffer.length || !crypto.timingSafeEqual(digest, signatureBuffer)) {
      console.error('Invalid webhook signature mismatch')
      return res.status(400).json({ error: 'Invalid webhook signature' })
    }
  }

  // 3. Parse JSON payload from raw body
  let payload
  try {
    payload = JSON.parse(rawBodyBuffer.toString('utf8'))
  } catch (err) {
    return res.status(400).json({ error: 'Invalid JSON payload' })
  }

  const eventName = payload.meta?.event_name
  const customData = payload.meta?.custom_data || {}
  const userId = customData.user_id
  const userEmail = payload.data?.attributes?.user_email

  // Combine all product and variant name fields to ensure "Default" variant does not hide "Pro Plan" product name
  const searchContext = [
    payload.data?.attributes?.product_name,
    payload.data?.attributes?.variant_name,
    payload.data?.attributes?.first_order_item?.product_name,
    payload.data?.attributes?.first_order_item?.variant_name,
    payload.meta?.custom_data?.plan_key
  ].filter(Boolean).join(' ').toLowerCase()

  const status = payload.data?.attributes?.status // 'active', 'cancelled', 'past_due', etc.

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.warn('Supabase service credentials missing for webhook processing')
    return res.status(200).json({ received: true, warning: 'Supabase credentials missing' })
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

  try {
    // Determine plan tier from product/variant name
    let planTier = 'free'
    if (searchContext.includes('business')) planTier = 'business'
    else if (searchContext.includes('pro')) planTier = 'pro'
    else if (searchContext.includes('starter')) planTier = 'starter'

    // Handle Successful Subscription & Renewal Payment Events
    if (
      eventName === 'subscription_created' || 
      eventName === 'subscription_updated' || 
      eventName === 'subscription_payment_success' ||
      eventName === 'subscription_payment_recovered'
    ) {
      // Only refill if status is active
      if (!status || status === 'active') {
        const credits = PLAN_LIMITS[planTier] || 50

        // Update public.users with refilled monthly credits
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
      }
    } else if (
      eventName === 'subscription_cancelled' || 
      eventName === 'subscription_expired' ||
      eventName === 'subscription_payment_failed' ||
      eventName === 'subscription_past_due'
    ) {
      // Downgrade user to free tier if payment failed or subscription cancelled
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

      if (userId) {
        await supabase.from('subscriptions').update({
          status: status || 'cancelled'
        }).eq('user_id', userId)
      }
    }

    return res.status(200).json({ 
      success: true, 
      event: eventName, 
      planTier, 
      credits: PLAN_LIMITS[planTier] || 50,
      targetUser: userId || userEmail 
    })
  } catch (err) {
    console.error('Webhook handling error:', err)
    return res.status(500).json({ error: err.message })
  }
}
