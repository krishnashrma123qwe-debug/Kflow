/**
 * emailService.js — Client-side transactional email triggers
 */

export async function sendWelcomeEmail({ email, fullName }) {
  if (!email) return
  try {
    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'welcome',
        email,
        fullName: fullName || 'Creator'
      })
    })
    return await res.json()
  } catch (err) {
    console.warn('[EmailService] Failed to send welcome email:', err)
  }
}

export async function sendLowCreditsEmail({ email, fullName, remainingCredits }) {
  if (!email) return
  try {
    // Check if we've already sent a low credits alert recently in this session to prevent spamming
    const sentKey = `cf_low_credits_sent_${email}`
    if (localStorage.getItem(sentKey)) return

    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'low_credits',
        email,
        fullName: fullName || 'Creator',
        remainingCredits
      })
    })

    localStorage.setItem(sentKey, Date.now().toString())
    return await res.json()
  } catch (err) {
    console.warn('[EmailService] Failed to send low credits email:', err)
  }
}
