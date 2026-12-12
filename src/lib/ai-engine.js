/**
 * Kflow-ai — AI Engine
 * Secure server-routed generation with client-side streaming and offline demo fallback
 */

import { supabase, isSupabaseConfigured } from './supabase'

// Dynamic API key resolution for optional BYOK (Bring Your Own Key) in Settings
function getOpenApiKey() {
  return localStorage.getItem('cf_openai_key') || ''
}

function getGoogleApiKey() {
  return localStorage.getItem('cf_gemini_key') || ''
}

/**
 * Demo mode responses — used as instant fallback when offline or in sandbox demo mode
 */
async function generateDemo(prompt, platform = 'general', onChunk = () => {}) {
  const demoResponses = {
    tweet: `🚀 Just discovered a game-changing approach to productivity that saved me 3 hours this week.

The secret? It's not about doing more — it's about doing less, but better.

Here's the framework I use:

1/ Identify your ONE thing for the day
2/ Block 90 minutes of deep work
3/ Eliminate every notification
4/ Take a 15-min break
5/ Repeat

The results speak for themselves. Try it tomorrow.`,

    linkedin: `I made a mistake that cost me 6 months of progress.

Here's what happened — and what I learned.

Last year, I was chasing every opportunity that came my way. New project? Yes. New client? Yes. New idea? Absolutely yes.

The result? I was busy but going nowhere.

Then I read something that changed everything:

"The difference between successful people and very successful people is that very successful people say 'no' to almost everything." — Warren Buffett

So I started saying no. A lot.

🔹 No to projects that didn't align with my goals
🔹 No to meetings that could be emails
🔹 No to "opportunities" that were actually distractions

Within 3 months, my revenue doubled. My stress halved.

The lesson? Focus isn't about what you do. It's about what you refuse to do.

What's one thing you need to say "no" to this week?

#productivity #leadership #focus #entrepreneurship`,

    instagram: `The secret nobody tells you about building a business 👇

It's not about the perfect strategy.
It's not about the right timing.
It's not even about the best product.

It's about showing up. Every. Single. Day. 💪

Even when nobody's watching.
Even when it feels pointless.
Even when you want to quit.

Because here's what I've learned after 3 years of building:

✨ Consistency beats talent
✨ Progress beats perfection
✨ Starting beats planning

Your future self will thank you for not giving up today.

Double tap if you needed to hear this ❤️

#entrepreneurship #motivation #businessowner #hustlehard #buildyourdream #nevergiveup #smallbusiness #growthmindset`,

    blog: `# The Ultimate Guide to Content Marketing in 2026

Content marketing isn't dead — it's evolving. And if you're not adapting, you're falling behind.

## Why Content Still Matters

In a world of AI-generated everything, authentic content stands out more than ever. Here's the data:

- **72%** of marketers say content marketing increases engagement
- Companies with blogs produce **67%** more leads
- Long-form content gets **77%** more backlinks than short articles

## The New Rules of Content Marketing

### 1. Quality Over Quantity

Gone are the days of publishing 5 mediocre posts per week. In 2026, one exceptional piece outperforms ten average ones.

**Action step:** Cut your publishing frequency in half. Double your research and editing time.

### 2. Multi-Channel Repurposing

Every piece of content should live on at least 3 platforms. A single blog post becomes:
- 5 Twitter threads
- 3 LinkedIn posts  
- 1 email newsletter
- 1 YouTube script
- 10 Instagram carousel slides

### 3. Human + AI Collaboration

The best content in 2026 combines AI efficiency with human creativity. Use AI for research, outlines, and first drafts. Add your unique perspective, stories, and expertise on top.

## Getting Started

The best time to start was yesterday. The second best time is now. Pick one platform, commit to one piece of content per week, and iterate based on what resonates.

Your audience is waiting.`,

    email: `Subject: The 3-minute trick that 10x'd my productivity

Hey there,

I'll keep this short because I know you're busy.

Last Tuesday, I tried something that completely changed how I work. It took 3 minutes to set up. And it saved me 3 hours that day.

Here's what I did:

Before starting work, I wrote down the ONE thing that would make everything else easier or unnecessary.

That's it. One thing. Written on a sticky note. Placed on my monitor.

Everything else became secondary.

The result?
→ Finished my most important project 2 days early
→ Had time for a actual lunch break (revolutionary, I know)
→ Left work feeling accomplished instead of exhausted

Want to try it tomorrow? Just reply "I'M IN" and I'll send you my complete framework.

Talk soon,
The Kflow-ai Team

P.S. This email was written in 30 seconds using AI. The irony is not lost on me. 😄`,

    default: `Here is your optimized content, tailored to your exact specifications:

Creating impactful content doesn't have to take hours. With the right strategy and tools, you can produce professional-quality copy that resonates with your audience in minutes.

The key is understanding your target audience, having a clear single message, and delivering it in a format tailored for where they consume content.

Whether you're creating social media posts, blog articles, email campaigns, or ad copy — the principles remain the same:

1. **Hook them in the first line** — You have 3 seconds to grab attention
2. **Deliver value quickly** — Don't bury the lead
3. **End with a clear CTA** — Tell them exactly what action to take next`
  }

  const promptLower = (prompt || '').toLowerCase()
  let responseText = demoResponses.default

  if (platform === 'twitter' || promptLower.includes('tweet') || promptLower.includes('twitter') || promptLower.includes('thread')) {
    responseText = demoResponses.tweet
  } else if (platform === 'linkedin' || promptLower.includes('linkedin')) {
    responseText = demoResponses.linkedin
  } else if (platform === 'instagram' || promptLower.includes('instagram') || promptLower.includes('caption')) {
    responseText = demoResponses.instagram
  } else if (platform === 'blog' || promptLower.includes('blog') || promptLower.includes('article') || promptLower.includes('guide')) {
    responseText = demoResponses.blog
  } else if (platform === 'email' || promptLower.includes('email') || promptLower.includes('newsletter')) {
    responseText = demoResponses.email
  }

  // Simulate smooth streaming
  const chars = responseText.split('')
  let fullText = ''
  for (let i = 0; i < chars.length; i++) {
    fullText += chars[i]
    if (i % 3 === 0) {
      onChunk(chars[i], fullText)
      await new Promise(r => setTimeout(r, 8))
    }
  }
  onChunk('', fullText)
  return fullText
}

/**
 * Stream text smoothly to the UI
 */
async function streamText(text, onChunk) {
  const words = text.split(' ')
  let fullText = ''
  for (let i = 0; i < words.length; i++) {
    const word = (i === 0 ? '' : ' ') + words[i]
    fullText += word
    onChunk(word, fullText)
    await new Promise(r => setTimeout(r, 15))
  }
  return fullText
}

/**
 * Main content generation function
 * Routes to secure serverless backend /api/generate with JWT session token
 */
export async function generateContent({
  prompt,
  template = 'general',
  tone = 'professional',
  platform = 'general',
  brandVoice = null,
  language = 'English',
  creditCost = 5,
  onChunk = () => {},
  onComplete = () => {},
  onError = () => {}
}) {
  try {
    // 1. Get user Supabase auth token
    let sessionToken = 'demo-token'
    if (isSupabaseConfigured() && supabase) {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.access_token) {
        sessionToken = session.access_token
      }
    }

    // Check for optional custom BYOK keys
    const userGoogleKey = getGoogleApiKey()
    const userOpenAIKey = getOpenApiKey()

    // 2. Call secure backend endpoint /api/generate
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${sessionToken}`
      },
      body: JSON.stringify({
        prompt,
        template,
        tone,
        platform,
        brandVoice,
        language,
        creditCost,
        byokKey: userGoogleKey || userOpenAIKey || null,
        byokProvider: userGoogleKey ? 'google' : (userOpenAIKey ? 'openai' : null)
      })
    })

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}))

      // If server returned insufficient credits (402), propagate exact error
      if (response.status === 402) {
        const costErr = new Error(errData.error || 'Insufficient credits')
        costErr.requiresUpgrade = true
        costErr.creditsRemaining = errData.creditsRemaining
        costErr.requiredCredits = errData.requiredCredits
        throw costErr
      }

      // If server returned rate limit (429)
      if (response.status === 429) {
        throw new Error(errData.error || 'Rate limit exceeded. Please wait a minute.')
      }

      // If API endpoint is not found or fails in local offline dev, fallback to demo
      if (response.status === 404 || response.status === 500) {
        console.warn('Backend /api/generate unreachable, falling back to simulated generation.')
        const fallbackText = await generateDemo(prompt, platform, onChunk)
        onComplete(fallbackText, { serverDeducted: false, isDemo: true })
        return fallbackText
      }

      throw new Error(errData.error || `Generation failed (${response.status})`)
    }

    const data = await response.json()
    const generatedText = data.text || ''
    const serverDeducted = !data.isDemo && typeof data.creditsRemaining === 'number'

    // Update local cache of credits if returned from backend
    if (serverDeducted) {
      try {
        const saved = JSON.parse(localStorage.getItem('cf_user_profile') || '{}')
        saved.credits_remaining = data.creditsRemaining
        localStorage.setItem('cf_user_profile', JSON.stringify(saved))
      } catch { /* ignore */ }
    }

    // Smoothly stream output to the UI
    const streamedResult = await streamText(generatedText, onChunk)
    onComplete(streamedResult, {
      creditsRemaining: data.creditsRemaining,
      serverDeducted,
      isDemo: !!data.isDemo
    })
    return streamedResult
  } catch (error) {
    console.error('Content generation error:', error)
    onError(error)
    throw error
  }
}

/**
 * Repurpose content for multiple platforms
 */
export async function repurposeContent({
  originalContent,
  originalPlatform,
  targetPlatforms,
  tone = 'professional',
  brandVoice = null,
  language = 'English',
  onPlatformComplete = () => {}
}) {
  const results = {}

  for (const platform of targetPlatforms) {
    const prompt = `Repurpose the following ${originalPlatform} content for ${platform}. Maintain the core message but adapt the format, length, and style for ${platform}.

ORIGINAL CONTENT:
${originalContent}

Write ONLY the repurposed ${platform} content. No explanations.`

    let fullText = ''
    await generateContent({
      prompt,
      platform,
      tone,
      brandVoice,
      language,
      creditCost: 5,
      onChunk: (chunk, text) => { fullText = text },
      onComplete: (text, meta) => {
        results[platform] = text
        onPlatformComplete(platform, text, meta)
      }
    })
  }

  return results
}

/**
 * Bulk generate multiple variations
 */
export async function bulkGenerate({
  prompt,
  count = 3,
  template = 'general',
  tone = 'professional',
  platform = 'general',
  brandVoice = null,
  onVariationComplete = () => {}
}) {
  const variations = []

  for (let i = 0; i < count; i++) {
    const variationPrompt = `${prompt}\n\n[Generate unique variation ${i + 1} of ${count} with a distinct hook angle and structure.]`

    let result = ''
    await generateContent({
      prompt: variationPrompt,
      template,
      tone,
      platform,
      brandVoice,
      creditCost: 3,
      onChunk: (chunk, text) => { result = text },
      onComplete: (text) => {
        variations.push(text)
        onVariationComplete(i, text)
      }
    })
  }

  return variations
}

/**
 * Get available AI providers status
 */
export function getAIStatus() {
  const okey = getOpenApiKey()
  const gkey = getGoogleApiKey()
  return {
    openai: !!okey,
    google: !!gkey,
    serverReady: true,
    activeProvider: gkey ? 'google' : (okey ? 'openai' : 'kflow-secure-engine')
  }
}
