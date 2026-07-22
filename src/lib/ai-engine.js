/**
 * Kflow-ai — AI Engine
 * Smart routing between AI providers with streaming support
 */

// Dynamic API key resolution (prioritizes user keys in localStorage for BYOK)
function getOpenApiKey() {
  return localStorage.getItem('cf_openai_key') || import.meta.env.VITE_OPENAI_API_KEY || ''
}

function getGoogleApiKey() {
  return localStorage.getItem('cf_gemini_key') || import.meta.env.VITE_GOOGLE_AI_API_KEY || ''
}

/**
 * Determine which AI provider to use based on available keys and content type
 */
function getProvider(contentType) {
  if (getOpenApiKey()) return 'openai'
  if (getGoogleApiKey()) return 'google'
  return 'demo' // Fallback demo mode with pre-written responses
}

/**
 * Get the appropriate model based on content length needs
 */
function getModel(contentType) {
  const shortContent = ['tweet', 'caption', 'headline', 'tagline', 'subject_line', 'cta']
  if (shortContent.includes(contentType)) {
    return 'gpt-4.1-nano' // Cheapest for short content
  }
  return 'gpt-4.1-mini' // Full model for long-form
}

/**
 * Build the system prompt based on user settings
 */
function buildSystemPrompt(options = {}) {
  const { tone = 'professional', platform = 'general', brandVoice = null, language = 'English' } = options

  let systemPrompt = `You are Kflow-ai, an expert content writer and marketing strategist. You create compelling, engaging content that drives results.

RULES:
- Write ONLY the requested content — no explanations, no preamble, no "Here's your content:"
- Match the exact format expected for the platform
- Be specific and actionable, not generic
- Use proven copywriting frameworks (AIDA, PAS, BAB) naturally
- Include relevant emojis for social media platforms (sparingly for professional content)
- Never use placeholder text like [Your Name] or [Company] — write complete, ready-to-use content`

  // Add tone instructions
  const toneGuides = {
    professional: 'Use a polished, authoritative tone. Focus on credibility and expertise.',
    casual: 'Use a friendly, conversational tone. Write like talking to a friend over coffee.',
    witty: 'Use clever wordplay, humor, and unexpected angles. Be memorable and shareable.',
    persuasive: 'Use urgency, social proof, and emotional triggers. Focus on benefits over features.',
    storytelling: 'Use narrative structure, vivid details, and emotional arcs. Make readers feel something.',
    educational: 'Use clear explanations, examples, and structured learning. Be the helpful expert.',
    inspirational: 'Use motivational language, vision-casting, and empowerment. Make readers believe in possibility.',
    bold: 'Use strong opinions, direct statements, and contrarian takes. Be unapologetically confident.'
  }

  systemPrompt += `\n\nTONE: ${toneGuides[tone] || toneGuides.professional}`

  // Add platform-specific instructions
  const platformGuides = {
    twitter: 'Format for Twitter/X. Max 280 characters per tweet. Use thread format (1/, 2/, etc.) for longer content.',
    linkedin: 'Format for LinkedIn. Use line breaks for readability. Open with a hook. Professional but human.',
    instagram: 'Format for Instagram. Use emojis, line breaks, and relevant hashtags at the end.',
    blog: 'Format as a blog post with H2/H3 headings, paragraphs, bullet points. SEO-friendly structure.',
    email: 'Format as an email with clear subject line, greeting, body, and CTA. Direct and scannable.',
    facebook: 'Format for Facebook. Conversational, can be longer. Encourage engagement and comments.',
    tiktok: 'Format as a TikTok script with hook (first 3 seconds), body, and CTA. Very conversational.',
    youtube: 'Format as a YouTube video script with hook, intro, main points, and outro + CTA.',
    general: 'Write versatile content that can be adapted to any platform.'
  }

  systemPrompt += `\n\nPLATFORM: ${platformGuides[platform] || platformGuides.general}`

  // Add brand voice if provided
  if (brandVoice) {
    systemPrompt += `\n\nBRAND VOICE: ${brandVoice}`
  }

  // Add language instruction
  if (language && language !== 'English') {
    systemPrompt += `\n\nLANGUAGE: The entire response must be written in the following language: ${language}. Do not translate names, tech keywords, or code unless appropriate.`
  }

  return systemPrompt
}

/**
 * Generate content using OpenAI API with streaming
 */
async function generateWithOpenAI(prompt, systemPrompt, onChunk) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getOpenApiKey()}`
    },
    body: JSON.stringify({
      model: getModel('general'),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ],
      stream: true,
      temperature: 0.8,
      max_tokens: 2000
    })
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error?.message || 'OpenAI API error')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let fullText = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value)
    const lines = chunk.split('\n').filter(line => line.startsWith('data: '))

    for (const line of lines) {
      const data = line.replace('data: ', '')
      if (data === '[DONE]') continue

      try {
        const parsed = JSON.parse(data)
        const content = parsed.choices?.[0]?.delta?.content || ''
        if (content) {
          fullText += content
          onChunk(content, fullText)
        }
      } catch (e) {
        // Skip unparseable chunks
      }
    }
  }

  return fullText
}

/**
 * Generate content using Google Gemini API
 */
async function generateWithGoogle(prompt, systemPrompt, onChunk) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${getGoogleApiKey()}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 2000
        }
      })
    }
  )

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error?.message || 'Google AI API error')
  }

  const data = await response.json()
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''

  // Simulate streaming for consistent UX
  const words = text.split(' ')
  let fullText = ''
  for (let i = 0; i < words.length; i++) {
    const word = (i === 0 ? '' : ' ') + words[i]
    fullText += word
    onChunk(word, fullText)
    await new Promise(r => setTimeout(r, 20)) // 20ms per word streaming effect
  }

  return fullText
}

/**
 * Demo mode — generates realistic content without API calls
 */
async function generateDemo(prompt, systemPrompt, onChunk) {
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

    default: `Here's your content, tailored to your exact specifications:

Creating impactful content doesn't have to take hours. With the right approach and tools, you can produce professional-quality content that resonates with your audience in minutes.

The key is understanding your audience, having a clear message, and delivering it in a format that matches where they consume content.

Whether you're creating social media posts, blog articles, email campaigns, or ad copy — the principles remain the same:

1. **Hook them in the first line** — You have 3 seconds to grab attention
2. **Deliver value quickly** — Don't bury the lead
3. **End with a clear CTA** — Tell them exactly what to do next

Start with these fundamentals, and everything else follows.`
  }

  // Determine which demo response to use based on the prompt
  const promptLower = prompt.toLowerCase()
  let responseText = demoResponses.default

  if (promptLower.includes('tweet') || promptLower.includes('twitter') || promptLower.includes('thread')) {
    responseText = demoResponses.tweet
  } else if (promptLower.includes('linkedin')) {
    responseText = demoResponses.linkedin
  } else if (promptLower.includes('instagram') || promptLower.includes('caption')) {
    responseText = demoResponses.instagram
  } else if (promptLower.includes('blog') || promptLower.includes('article') || promptLower.includes('guide')) {
    responseText = demoResponses.blog
  } else if (promptLower.includes('email') || promptLower.includes('newsletter')) {
    responseText = demoResponses.email
  }

  // Simulate streaming
  const chars = responseText.split('')
  let fullText = ''
  for (let i = 0; i < chars.length; i++) {
    fullText += chars[i]
    if (i % 3 === 0) { // Update every 3 chars for smooth streaming
      onChunk(chars[i], fullText)
      await new Promise(r => setTimeout(r, 8))
    }
  }
  onChunk('', fullText) // Final update

  return fullText
}

/**
 * Main content generation function
 * 
 * @param {Object} options
 * @param {string} options.prompt - The user's content request
 * @param {string} options.template - Template type (tweet, blog, email, etc.)
 * @param {string} options.tone - Tone of voice
 * @param {string} options.platform - Target platform
 * @param {string} options.brandVoice - Custom brand voice description
 * @param {function} options.onChunk - Callback for streaming chunks (chunk, fullText)
 * @param {function} options.onComplete - Callback when generation is done (fullText)
 * @param {function} options.onError - Callback for errors (error)
 */
export async function generateContent({
  prompt,
  template = 'general',
  tone = 'professional',
  platform = 'general',
  brandVoice = null,
  language = 'English',
  onChunk = () => {},
  onComplete = () => {},
  onError = () => {}
}) {
  try {
    const provider = getProvider(template)
    const systemPrompt = buildSystemPrompt({ tone, platform, brandVoice, language })

    let result

    switch (provider) {
      case 'openai':
        result = await generateWithOpenAI(prompt, systemPrompt, onChunk)
        break
      case 'google':
        result = await generateWithGoogle(prompt, systemPrompt, onChunk)
        break
      default:
        result = await generateDemo(prompt, systemPrompt, onChunk)
    }

    onComplete(result)
    return result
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
      onChunk: (chunk, text) => { fullText = text },
      onComplete: (text) => {
        results[platform] = text
        onPlatformComplete(platform, text)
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
  count = 5,
  template = 'general',
  tone = 'professional',
  platform = 'general',
  brandVoice = null,
  onVariationComplete = () => {}
}) {
  const variations = []

  for (let i = 0; i < count; i++) {
    const variationPrompt = `${prompt}\n\n[Generate variation ${i + 1} of ${count}. Make each variation unique with different angles, hooks, or approaches.]`

    let result = ''
    await generateContent({
      prompt: variationPrompt,
      template,
      tone,
      platform,
      brandVoice,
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
    demo: !okey && !gkey,
    activeProvider: getProvider('general')
  }
}
