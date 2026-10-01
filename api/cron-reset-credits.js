import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const CRON_SECRET = process.env.CRON_SECRET

const PLAN_LIMITS = {
  starter: 500,
  pro: 2000,
  business: 10000,
  free: 50
}

export default async function handler(req, res) {
  // 1. Verify Cron Request Authorization
  if (CRON_SECRET) {
    const authHeader = req.headers['authorization']
    if (authHeader !== `Bearer ${CRON_SECRET}`) {
      return res.status(401).json({ error: 'Unauthorized cron request' })
    }
  }

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return res.status(500).json({ error: 'Supabase credentials missing on server' })
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

  try {
    const now = new Date()
    const nowIso = now.toISOString()
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

    // 2. Fetch all active subscriptions
    const { data: activeSubs, error: subsError } = await supabase
      .from('subscriptions')
      .select('id, user_id, plan_tier, status, current_period_start, current_period_end, updated_at')
      .eq('status', 'active')

    if (subsError) throw subsError

    let updatedCount = 0
    let skippedCount = 0
    const results = []

    // 3. Check each active subscription: ONLY refill if their 30-day billing cycle ended
    for (const sub of activeSubs || []) {
      const tier = (sub.plan_tier || 'free').toLowerCase()
      const monthlyCredits = PLAN_LIMITS[tier] || 50

      // Check if billing period has ended (e.g. renews_at <= now)
      let isDueForMonthlyRefill = false

      if (sub.current_period_end) {
        const periodEnd = new Date(sub.current_period_end)
        if (periodEnd <= now) {
          isDueForMonthlyRefill = true
        }
      } else {
        // Fallback: check if the user had a refill in the last 30 days
        const { data: recentRefill } = await supabase
          .from('usage_logs')
          .select('id, created_at')
          .eq('user_id', sub.user_id)
          .eq('action_type', 'monthly_credit_refill')
          .gte('created_at', thirtyDaysAgo)
          .limit(1)

        if (!recentRefill || recentRefill.length === 0) {
          isDueForMonthlyRefill = true
        }
      }

      if (!isDueForMonthlyRefill) {
        skippedCount++
        continue // Skip this user — their monthly cycle has not renewed yet!
      }

      // If their month ended today, refill their credits back to full plan limit
      const { data: updatedUser, error: updateError } = await supabase
        .from('users')
        .update({
          credits_remaining: monthlyCredits,
          credits_monthly_limit: monthlyCredits,
          plan_tier: tier
        })
        .eq('id', sub.user_id)
        .select('id, email, credits_remaining, plan_tier')
        .single()

      if (!updateError && updatedUser) {
        updatedCount++

        // Advance subscription period by 30 days if current_period_end had passed
        const nextMonthEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        await supabase
          .from('subscriptions')
          .update({
            current_period_start: nowIso,
            current_period_end: nextMonthEnd
          })
          .eq('id', sub.id)

        results.push({
          userId: updatedUser.id,
          email: updatedUser.email,
          tier: updatedUser.plan_tier,
          creditsRefilled: monthlyCredits
        })

        // Log monthly credit refill
        await supabase
          .from('usage_logs')
          .insert({
            user_id: updatedUser.id,
            action_type: 'monthly_credit_refill',
            credits_used: 0,
            tokens_used: monthlyCredits,
            ai_model: 'billing_cron'
          })
      }
    }

    return res.status(200).json({
      success: true,
      timestamp: nowIso,
      activeSubscriptionsCount: activeSubs?.length || 0,
      refilledAccountsCount: updatedCount,
      skippedNotDueCount: skippedCount,
      summary: results
    })
  } catch (err) {
    console.error('Credit Reset Cron Error:', err)
    return res.status(500).json({ error: err.message })
  }
}
