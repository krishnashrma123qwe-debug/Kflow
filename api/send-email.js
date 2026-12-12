/**
 * api/send-email.js — Transactional Email Dispatcher for Kflow-ai
 * Powered by Resend API (resend.com)
 */

const RESEND_API_KEY = process.env.RESEND_API_KEY || ''
const APP_URL = process.env.VITE_APP_URL || 'https://kflow-ai-app.vercel.app'
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'Kflow-ai <onboarding@resend.dev>'

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * ── HTML Email Templates ──
 */

function getWelcomeTemplate({ fullName = 'Creator', appUrl = APP_URL }) {
  const safeName = escapeHtml(fullName)
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Kflow-ai</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0b0f19; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #e2e8f0;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #0b0f19; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" max-width="600" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #131b2e; border: 1px solid #1e293b; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.5);">
          
          <!-- Header -->
          <tr>
            <td style="padding: 32px 36px; background: linear-gradient(135deg, rgba(124, 58, 237, 0.15), rgba(6, 182, 212, 0.1)); border-bottom: 1px solid #1e293b; text-align: left;">
              <span style="font-size: 24px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px;">
                ⚡ <span style="background: linear-gradient(135deg, #a78bfa, #38bdf8); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">Kflow-ai</span>
              </span>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 36px; text-align: left;">
              <h1 style="font-size: 22px; font-weight: 700; color: #ffffff; margin: 0 0 16px 0;">
                Welcome aboard, ${safeName}! 🚀
              </h1>
              
              <p style="font-size: 15px; line-height: 1.6; color: #94a3b8; margin: 0 0 24px 0;">
                Your Kflow-ai account is active and loaded with <strong style="color: #38bdf8;">50 Free AI Generation Credits</strong>. You are ready to create high-converting copy in minutes.
              </p>

              <!-- Features Box -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #0b1120; border: 1px solid #1e293b; border-radius: 12px; margin-bottom: 28px; padding: 20px;">
                <tr>
                  <td>
                    <div style="font-size: 14px; font-weight: 600; color: #c4b5fd; margin-bottom: 12px;">
                      🔥 3 Ways to Get Started Right Now:
                    </div>
                    <ul style="margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.8; color: #cbd5e1;">
                      <li><strong style="color: #ffffff;">70+ AI Templates:</strong> Generate viral LinkedIn posts, Twitter threads, and SEO blogs in seconds.</li>
                      <li><strong style="color: #ffffff;">AI Text Humanizer:</strong> Bypass Turnitin, GPTZero, and Originality.ai with natural human cadence.</li>
                      <li><strong style="color: #ffffff;">Brand Voice:</strong> Save your unique tone in Settings so every output sounds like you.</li>
                    </ul>
                  </td>
                </tr>
              </table>

              <!-- CTA Button -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 24px;">
                <tr>
                  <td align="center">
                    <a href="${appUrl}/create" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #7c3aed, #2563eb); color: #ffffff; text-decoration: none; font-size: 15px; font-weight: 700; border-radius: 10px; box-shadow: 0 4px 15px rgba(124, 58, 237, 0.4);">
                      Start Creating Content →
                    </a>
                  </td>
                </tr>
              </table>

              <p style="font-size: 13px; line-height: 1.5; color: #64748b; margin: 0; text-align: center;">
                Need help or have questions? Just reply directly to this email.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 20px 36px; background-color: #0b1120; border-top: 1px solid #1e293b; text-align: center; font-size: 12px; color: #475569;">
              © ${new Date().getFullYear()} Kflow-ai. All rights reserved. · <a href="${appUrl}" style="color: #64748b; text-decoration: none;">kflow-ai-app.vercel.app</a>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
}

function getLowCreditsTemplate({ fullName = 'Creator', remainingCredits = 5, upgradeUrl = `${APP_URL}/pricing` }) {
  const safeName = escapeHtml(fullName)
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Kflow-ai Credits Are Running Low</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0b0f19; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #e2e8f0;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #0b0f19; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" max-width="600" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #131b2e; border: 1px solid #1e293b; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.5);">
          
          <!-- Header -->
          <tr>
            <td style="padding: 32px 36px; background: linear-gradient(135deg, rgba(245, 158, 11, 0.15), rgba(239, 68, 68, 0.1)); border-bottom: 1px solid #1e293b;">
              <span style="font-size: 24px; font-weight: 800; color: #ffffff;">
                ⚡ <span style="color: #f59e0b;">Kflow-ai Credit Alert</span>
              </span>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 36px; text-align: left;">
              <h1 style="font-size: 20px; font-weight: 700; color: #ffffff; margin: 0 0 16px 0;">
                Heads up, ${safeName} ⚠️
              </h1>
              
              <p style="font-size: 15px; line-height: 1.6; color: #94a3b8; margin: 0 0 20px 0;">
                You currently have <strong style="color: #f59e0b; font-size: 16px;">${remainingCredits} credits</strong> remaining in your account balance.
              </p>

              <!-- Upsell Box -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #0b1120; border: 1px solid #292524; border-radius: 12px; margin-bottom: 28px; padding: 20px;">
                <tr>
                  <td>
                    <div style="font-size: 14px; font-weight: 600; color: #fbbf24; margin-bottom: 8px;">
                      👑 Upgrade to Kflow Pro ($49/mo) to unlock:
                    </div>
                    <ul style="margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.8; color: #cbd5e1;">
                      <li><strong style="color: #ffffff;">2,000 Monthly Generation Credits</strong></li>
                      <li><strong style="color: #ffffff;">Unlimited AI Text Humanizer</strong> length & words</li>
                      <li><strong style="color: #ffffff;">AI Document Studio & Co-Pilot</strong></li>
                      <li><strong style="color: #ffffff;">Multi-Brand Voice Switcher</strong></li>
                    </ul>
                  </td>
                </tr>
              </table>

              <!-- CTA Button -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 24px;">
                <tr>
                  <td align="center">
                    <a href="${upgradeUrl}" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #f59e0b, #d97706); color: #ffffff; text-decoration: none; font-size: 15px; font-weight: 700; border-radius: 10px; box-shadow: 0 4px 15px rgba(245, 158, 11, 0.4);">
                      Refill with Kflow Pro →
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 20px 36px; background-color: #0b1120; border-top: 1px solid #1e293b; text-align: center; font-size: 12px; color: #475569;">
              © ${new Date().getFullYear()} Kflow-ai. All rights reserved.
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
}

/**
 * ── Main Serverless Handler ──
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { type, email, fullName, remainingCredits } = req.body || {}

  if (!email) {
    return res.status(400).json({ error: 'Recipient email is required' })
  }

  // Determine subject and HTML template
  let subject = ''
  let html = ''

  if (type === 'welcome') {
    subject = '⚡ Welcome to Kflow-ai — Your 50 Free Credits are Ready!'
    html = getWelcomeTemplate({ fullName, appUrl: APP_URL })
  } else if (type === 'low_credits') {
    subject = `⚠️ Your Kflow-ai credits are running low (${remainingCredits || 5} credits left)`
    html = getLowCreditsTemplate({ fullName, remainingCredits, upgradeUrl: `${APP_URL}/pricing` })
  } else {
    return res.status(400).json({ error: 'Invalid email type' })
  }

  // If no Resend API key is configured yet, mock the delivery gracefully
  if (!RESEND_API_KEY) {
    console.log(`[Email Mock] ${type} email queued for: ${email}`)
    return res.status(200).json({
      success: true,
      mocked: true,
      message: 'Email queued (Provide RESEND_API_KEY in environment variables to enable live delivery)',
      recipient: email,
      subject
    })
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [email],
        subject: subject,
        html: html
      })
    })

    const data = await response.json()

    if (!response.ok) {
      console.error('[Resend Error]', data)
      return res.status(response.status).json({ error: data.message || 'Failed to send email via Resend' })
    }

    return res.status(200).json({
      success: true,
      id: data.id,
      recipient: email
    })
  } catch (err) {
    console.error('[Email Dispatch Error]', err)
    return res.status(500).json({ error: 'Internal server error dispatching email' })
  }
}
