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
  // 1. Verify Cron Request Authorization (optional security check for Vercel Cron)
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
    const now = new Date().toISOString()

    // 2. Fetch all active subscriptions from Supabase
    const { data: activeSubs, error: subsError } = await supabase
      .from('subscriptions')
      .select('user_id, plan_tier, status, current_period_end')
      .eq('status', 'active')

    if (subsError) throw subsError

    let updatedCount = 0
    const results = []

    // 3. Process each active subscription and reset their credits
    for (const sub of activeSubs || []) {
      const tier = (sub.plan_tier || 'free').toLowerCase()
      const monthlyCredits = PLAN_LIMITS[tier] || 50

      // Reset user credits to their full plan monthly limit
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
        results.push({
          userId: updatedUser.id,
          email: updatedUser.email,
          tier: updatedUser.plan_tier,
          creditsRefilled: monthlyCredits
        })

        // Log monthly credit refill in usage_logs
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
      timestamp: now,
      activeSubscriptionsCount: activeSubs?.length || 0,
      refilledAccountsCount: updatedCount,
      summary: results
    })
  } catch (err) {
    console.error('Credit Reset Cron Error:', err)
    return res.status(500).json({ error: err.message })
  }
}
