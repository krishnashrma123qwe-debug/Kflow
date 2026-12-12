import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

// Server-side secure API keys (never exposed to frontend bundle)
const GOOGLE_AI_API_KEY = process.env.GOOGLE_AI_API_KEY || process.env.GEMINI_API_KEY || process.env.VITE_GOOGLE_AI_API_KEY || ''
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || process.env.VITE_OPENAI_API_KEY || ''

/**
 * System prompt generator with professional tone and platform instructions
 */
function buildSystemPrompt(options = {}) {
  const { tone = 'professional', platform = 'general', brandVoice = null, language = 'English' } = options

  let systemPrompt = `You are Kflow-ai, an elite content writer, copywriter, and growth marketing strategist. You create compelling, high-converting content that drives real audience engagement.

CRITICAL RULES:
- Write ONLY the requested final content — NO conversational filler, no preambles, no "Here is your content:", no markdown meta-explanations.
- Never use overused, generic AI clichés (BANNED WORDS: "delve", "in today's fast-paced world", "game-changer", "testament", "beacon", "unleash", "tapestry", "revolutionize").
- Format strictly for the target platform (proper whitespace, line breaks, bullet structures).
- Never output unfilled placeholders like [Your Name] or [Company] — produce complete, ready-to-publish copy.`

  const toneGuides = {
    professional: 'Use an authoritative, polished, and credible tone with strong industry insight.',
    casual: 'Use a conversational, relatable, and warm tone as if chatting with a colleague over coffee.',
    witty: 'Use sharp wit, clever hooks, and engaging personality to stand out in feeds.',
    persuasive: 'Focus on transformation, psychological hooks, urgency, and compelling benefit-driven CTAs.',
    storytelling: 'Use a strong narrative arc with tension, conflict, resolution, and emotional resonance.',
    educational: 'Structure content into clear actionable steps, key takeaways, and scannable insights.',
    inspirational: 'Use bold vision-casting, thought-provoking statements, and empowering calls to action.',
    bold: 'Take clear, contrarian stances with punchy, unapologetic conviction.'
  }

  systemPrompt += `\n\nTONE: ${toneGuides[tone] || toneGuides.professional}`

  const platformGuides = {
    twitter: 'Format for Twitter/X. Max 280 chars per tweet. If long, structure into numbered thread format (1/, 2/, etc.). Punchy opening hook.',
    linkedin: 'Format for LinkedIn. Strong 1-2 line hook before the "see more" fold. Generous whitespace, short 1-2 sentence paragraphs. Professional yet authentic.',
    instagram: 'Format for Instagram caption. Attention-grabbing first line, scannable body with emojis, engaging discussion question, and 5-8 relevant niche hashtags at the end.',
    blog: 'Format as an SEO-friendly article with clear Markdown H2 (#) and H3 (###) headers, concise paragraphs, and bullet points.',
    email: 'Format as high-converting email copy with a compelling Subject Line, personalized opening, value-packed body, and single high-intent CTA.',
    facebook: 'Format for Facebook feed with conversational storytelling and open-ended engagement prompt.',
    tiktok: 'Format as a viral video script with Hook (first 3s), Body bullet points, and Outro/CTA.',
    youtube: 'Format as an engaging YouTube script with a 15-second retention hook, core content sections, and subscribe/comment CTA.',
    humanizer: 'HUMANIZER MODE: Completely rewrite the input text to sound 100% human-written and undetectable by AI detectors. Vary sentence length dramatically (high burstiness), use rich and natural vocabulary (high perplexity), eliminate robotic transition phrases (furthermore, in conclusion, moreover), and preserve the exact factual meaning and core ideas.',
    general: 'Create versatile, clean copy optimized for multi-channel distribution.'
  }

  systemPrompt += `\n\nPLATFORM: ${platformGuides[platform] || platformGuides.general}`

  if (brandVoice) {
    systemPrompt += `\n\nBRAND VOICE & STYLE GUIDELINES:\n${brandVoice}`
  }

  if (language && language !== 'English') {
    systemPrompt += `\n\nLANGUAGE REQUIREMENT: Output the entire response in ${language}. Maintain natural native phrasing.`
  }

  return systemPrompt
}

/**
 * Generate using Google Gemini API
 */
async function generateWithGoogle(apiKey, prompt, systemPrompt) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.75,
          maxOutputTokens: 2500
        }
      })
    }
  )

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.error?.message || `Google AI API error (${response.status})`)
  }

  const data = await response.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text || ''
}

/**
 * Generate using OpenAI API
 */
async function generateWithOpenAI(apiKey, prompt, systemPrompt) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ],
      temperature: 0.75,
      max_tokens: 2500
    })
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.error?.message || `OpenAI API error (${response.status})`)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content || ''
}

export default async function handler(req, res) {
  // CORS configuration
  res.setHeader('Access-Control-Allow-Credentials', true)
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT')
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  )

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  try {
    const {
      prompt,
      template = 'general',
      tone = 'professional',
      platform = 'general',
      brandVoice = null,
      language = 'English',
      creditCost = 5,
      byokKey = null,
      byokProvider = null
    } = req.body || {}

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ error: 'A valid prompt is required' })
    }

    // Sanitize creditCost so negative or invalid values cannot bypass or add credits
    const promptWordCount = prompt.trim().split(/\s+/).filter(Boolean).length
    const parsedCost = Number(creditCost)
    const isFreeHumanizerTrial = template === 'humanizer' && parsedCost === 0 && promptWordCount <= 320
    const safeCreditCost = isFreeHumanizerTrial
      ? 0
      : Math.max(1, Math.min(100, Number.isFinite(parsedCost) ? Math.floor(parsedCost) : 5))

    // 1. Verify User Session & Check Credits Server-Side
    let authenticatedUser = null
    let supabase = null
    let currentCredits = 50
    let isDemoUser = false

    const authHeader = req.headers['authorization'] || ''
    const token = authHeader.replace(/^Bearer\s+/i, '').trim()

    if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
      
      if (token && token !== 'demo-token') {
        const { data: { user }, error: authError } = await supabase.auth.getUser(token)
        if (!authError && user) {
          authenticatedUser = user

          // Fetch fresh user profile
          const { data: profile, error: profileErr } = await supabase
            .from('users')
            .select('credits_remaining, plan_tier')
            .eq('id', user.id)
            .single()

          if (!profileErr && profile) {
            currentCredits = profile.credits_remaining

            // Check if user has sufficient credits
            if (currentCredits < safeCreditCost) {
              return res.status(402).json({
                error: `Insufficient credits. This generation requires ${safeCreditCost} credits, but you have ${currentCredits} remaining.`,
                creditsRemaining: currentCredits,
                requiredCredits: safeCreditCost,
                requiresUpgrade: true
              })
            }

            // Simple Server-Side Rate Limiting (max 20 requests per minute)
            const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString()
            const { count: recentCount } = await supabase
              .from('usage_logs')
              .select('id', { count: 'exact', head: true })
              .eq('user_id', user.id)
              .gte('created_at', oneMinuteAgo)

            if (recentCount && recentCount >= 20) {
              return res.status(429).json({
                error: 'Rate limit exceeded. Please wait a moment before generating more content.'
              })
            }
          }
        }
      } else {
        isDemoUser = true
      }
    } else {
      isDemoUser = true
    }

    // 2. Select AI Provider & API Key
    const activeGoogleKey = byokProvider === 'google' && byokKey ? byokKey : GOOGLE_AI_API_KEY
    const activeOpenAIKey = byokProvider === 'openai' && byokKey ? byokKey : OPENAI_API_KEY

    let generatedText = ''
    const systemPrompt = buildSystemPrompt({ tone, platform, brandVoice, language })

    if (activeGoogleKey) {
      generatedText = await generateWithGoogle(activeGoogleKey, prompt, systemPrompt)
    } else if (activeOpenAIKey) {
      generatedText = await generateWithOpenAI(activeOpenAIKey, prompt, systemPrompt)
    } else {
      // Fallback demo response if no keys are configured
      generatedText = `🚀 Here is your optimized ${platform} content:\n\n` +
        `Consistency in content creation is what separates top brands from the rest. When you focus on delivering actionable value directly to your audience, results follow naturally.\n\n` +
        `Key takeaway: Simplify your workflow, maintain your brand voice, and focus on one clear call-to-action.`
    }

    // 3. Deduct Credits & Record Usage Log Server-Side
    let remainingBalance = currentCredits
    if (authenticatedUser && supabase) {
      const newCredits = Math.max(0, currentCredits - safeCreditCost)
      remainingBalance = newCredits

      await supabase
        .from('users')
        .update({ credits_remaining: newCredits })
        .eq('id', authenticatedUser.id)

      // Log usage for analytics & rate limiting
      await supabase
        .from('usage_logs')
        .insert({
          user_id: authenticatedUser.id,
          action_type: 'generate_content',
          credits_used: safeCreditCost,
          ai_model: activeGoogleKey ? 'gemini-flash-lite' : (activeOpenAIKey ? 'gpt-4o-mini' : 'demo')
        })
    }

    return res.status(200).json({
      text: generatedText,
      creditsRemaining: remainingBalance,
      creditsUsed: safeCreditCost,
      isDemo: isDemoUser
    })
  } catch (err) {
    console.error('Server AI Generation Error:', err)
    return res.status(500).json({
      error: err.message || 'An unexpected error occurred during AI generation'
    })
  }
}
