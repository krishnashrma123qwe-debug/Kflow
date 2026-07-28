/**
 * Kflow-ai — Template Library
 * 70+ pre-built content templates organized by category
 */

export const TEMPLATE_CATEGORIES = [
  { id: 'social', name: 'Social Media', icon: '📱', color: '#10b981' },
  { id: 'blog', name: 'Blog & SEO', icon: '📝', color: '#2563eb' },
  { id: 'email', name: 'Email Marketing', icon: '📧', color: '#06b6d4' },
  { id: 'ads', name: 'Ads & Copy', icon: '📢', color: '#f59e0b' },
  { id: 'business', name: 'Business', icon: '💼', color: '#10b981' },
  { id: 'ecommerce', name: 'E-Commerce', icon: '🛒', color: '#ef4444' },
  { id: 'video', name: 'Video & Audio', icon: '🎬', color: '#ec4899' },
  { id: 'seo', name: 'SEO Tools', icon: '🔍', color: '#8b5cf6' },
  { id: 'marketing', name: 'Marketing Frameworks', icon: '🎯', color: '#f97316' }
]

export const TEMPLATES = [
  // ==================== SOCIAL MEDIA ====================
  {
    id: 'twitter-post',
    name: 'Twitter/X Post',
    category: 'social',
    platform: 'twitter',
    description: 'Engaging tweet within 280 characters',
    creditCost: 3,
    fields: [
      { id: 'topic', label: 'What is the tweet about?', type: 'text', placeholder: 'e.g., Remote work productivity tips' },
      { id: 'goal', label: 'Goal (optional)', type: 'select', options: ['Engagement', 'Traffic', 'Brand awareness', 'Thought leadership'] }
    ],
    promptTemplate: 'Write an engaging tweet about: {topic}. Goal: {goal}. Keep it under 280 characters. Include 1-2 relevant emojis.'
  },
  {
    id: 'twitter-thread',
    name: 'Twitter/X Thread',
    category: 'social',
    platform: 'twitter',
    description: '5-10 tweet thread that tells a story',
    creditCost: 8,
    fields: [
      { id: 'topic', label: 'Thread topic', type: 'text', placeholder: 'e.g., Lessons learned from my first year of freelancing' },
      { id: 'length', label: 'Thread length', type: 'select', options: ['5 tweets', '7 tweets', '10 tweets'] },
      { id: 'style', label: 'Style', type: 'select', options: ['Listicle', 'Story', 'How-to', 'Hot take', 'Case study'] }
    ],
    promptTemplate: 'Write a {length} Twitter thread about: {topic}. Style: {style}. Number each tweet (1/, 2/, etc.). First tweet should be a compelling hook. Last tweet should have a CTA.'
  },
  {
    id: 'linkedin-post',
    name: 'LinkedIn Post',
    category: 'social',
    platform: 'linkedin',
    description: 'Professional LinkedIn post that drives engagement',
    creditCost: 5,
    fields: [
      { id: 'topic', label: 'What do you want to share?', type: 'text', placeholder: 'e.g., A hiring lesson I learned the hard way' },
      { id: 'format', label: 'Format', type: 'select', options: ['Story', 'Listicle', 'Hot take', 'Lesson learned', 'Behind-the-scenes', 'Ask a question'] }
    ],
    promptTemplate: 'Write a LinkedIn post about: {topic}. Format: {format}. Start with a strong hook line. Use line breaks for readability. End with a question to drive comments. 150-300 words.'
  },
  {
    id: 'instagram-caption',
    name: 'Instagram Caption',
    category: 'social',
    platform: 'instagram',
    description: 'Captivating Instagram caption with hashtags',
    creditCost: 3,
    fields: [
      { id: 'topic', label: 'What is the post about?', type: 'text', placeholder: 'e.g., Behind the scenes of our product photoshoot' },
      { id: 'vibe', label: 'Vibe', type: 'select', options: ['Inspirational', 'Fun & playful', 'Educational', 'Behind-the-scenes', 'Promotional'] },
      { id: 'hashtags', label: 'Include hashtags?', type: 'select', options: ['Yes (15-20)', 'Yes (5-10)', 'No hashtags'] }
    ],
    promptTemplate: 'Write an Instagram caption about: {topic}. Vibe: {vibe}. {hashtags} hashtags at the end. Use emojis and line breaks. Include a CTA.'
  },
  {
    id: 'instagram-carousel',
    name: 'Instagram Carousel Script',
    category: 'social',
    platform: 'instagram',
    description: '5-10 slide carousel text content',
    creditCost: 8,
    fields: [
      { id: 'topic', label: 'Carousel topic', type: 'text', placeholder: 'e.g., 7 habits of highly productive people' },
      { id: 'slides', label: 'Number of slides', type: 'select', options: ['5 slides', '7 slides', '10 slides'] }
    ],
    promptTemplate: 'Write text content for a {slides} Instagram carousel about: {topic}. Format each slide as "Slide X: [Title] — [Short description]". First slide should be an attention-grabbing title. Last slide should be a CTA.'
  },
  {
    id: 'facebook-post',
    name: 'Facebook Post',
    category: 'social',
    platform: 'facebook',
    description: 'Engaging Facebook post for your page or group',
    creditCost: 3,
    fields: [
      { id: 'topic', label: 'Post topic', type: 'text', placeholder: 'e.g., Announcing our summer sale' },
      { id: 'type', label: 'Post type', type: 'select', options: ['Announcement', 'Engagement question', 'Story', 'Promotional', 'Educational'] }
    ],
    promptTemplate: 'Write a Facebook post about: {topic}. Type: {type}. Conversational tone. Encourage comments and sharing.'
  },
  {
    id: 'tiktok-script',
    name: 'TikTok Script',
    category: 'social',
    platform: 'tiktok',
    description: '30-60 second TikTok video script',
    creditCost: 5,
    fields: [
      { id: 'topic', label: 'Video topic', type: 'text', placeholder: 'e.g., 3 things I wish I knew before starting a business' },
      { id: 'duration', label: 'Duration', type: 'select', options: ['15 seconds', '30 seconds', '60 seconds'] },
      { id: 'style', label: 'Style', type: 'select', options: ['Talking head', 'Story time', 'Tutorial', 'Trend/Meme', 'Day in the life'] }
    ],
    promptTemplate: 'Write a {duration} TikTok script about: {topic}. Style: {style}. HOOK (first 3 seconds): Must be attention-grabbing. BODY: Deliver value. CTA: Tell them what to do. Very conversational and energetic.'
  },

  // ==================== BLOG & SEO ====================
  {
    id: 'blog-outline',
    name: 'Blog Post Outline',
    category: 'blog',
    platform: 'blog',
    description: 'Detailed outline with headings and key points',
    creditCost: 5,
    fields: [
      { id: 'topic', label: 'Blog topic', type: 'text', placeholder: 'e.g., How to start a successful side hustle in 2026' },
      { id: 'audience', label: 'Target audience', type: 'text', placeholder: 'e.g., Young professionals aged 25-35' },
      { id: 'wordcount', label: 'Target word count', type: 'select', options: ['800 words', '1,500 words', '2,500 words', '3,000+ words'] }
    ],
    promptTemplate: 'Create a detailed blog post outline for a {wordcount} article about: {topic}. Target audience: {audience}. Include: H2 and H3 headings, key points under each, suggested intro hook, and conclusion CTA.'
  },
  {
    id: 'blog-full',
    name: 'Full Blog Post',
    category: 'blog',
    platform: 'blog',
    description: 'Complete, SEO-optimized blog article',
    creditCost: 10,
    fields: [
      { id: 'topic', label: 'Blog topic', type: 'text', placeholder: 'e.g., The complete guide to email marketing automation' },
      { id: 'keywords', label: 'Target keywords (optional)', type: 'text', placeholder: 'e.g., email marketing, automation, drip campaigns' },
      { id: 'wordcount', label: 'Word count', type: 'select', options: ['800 words', '1,200 words', '1,500 words', '2,000 words'] }
    ],
    promptTemplate: 'Write a complete {wordcount} blog post about: {topic}. Target keywords: {keywords}. Include: Engaging intro, H2 headings, actionable advice, examples, and a strong conclusion with CTA. Format in Markdown.'
  },
  {
    id: 'blog-intro',
    name: 'Blog Introduction',
    category: 'blog',
    platform: 'blog',
    description: 'Compelling opening paragraph that hooks readers',
    creditCost: 3,
    fields: [
      { id: 'topic', label: 'Blog topic', type: 'text', placeholder: 'e.g., Why remote teams outperform office teams' },
      { id: 'style', label: 'Hook style', type: 'select', options: ['Surprising statistic', 'Personal story', 'Provocative question', 'Bold statement', 'Scenario/Imagine'] }
    ],
    promptTemplate: 'Write a compelling blog introduction (2-3 paragraphs) about: {topic}. Start with a {style}. Make readers want to keep reading. Preview what they will learn.'
  },
  {
    id: 'listicle',
    name: 'Listicle Article',
    category: 'blog',
    platform: 'blog',
    description: 'Numbered list article (Top 10, 7 Ways, etc.)',
    creditCost: 8,
    fields: [
      { id: 'topic', label: 'List topic', type: 'text', placeholder: 'e.g., Best project management tools for small teams' },
      { id: 'count', label: 'Number of items', type: 'select', options: ['5 items', '7 items', '10 items', '15 items'] }
    ],
    promptTemplate: 'Write a {count} listicle article about: {topic}. Each item should have: a clear heading, 2-3 sentences of description, and a practical tip. Format in Markdown with H2 for each item.'
  },

  // ==================== EMAIL MARKETING ====================
  {
    id: 'email-newsletter',
    name: 'Email Newsletter',
    category: 'email',
    platform: 'email',
    description: 'Engaging weekly/monthly newsletter',
    creditCost: 8,
    fields: [
      { id: 'topic', label: 'Main topic or theme', type: 'text', placeholder: 'e.g., This week in AI + our latest product update' },
      { id: 'sections', label: 'Sections to include', type: 'select', options: ['1 main story', '2-3 sections', '4-5 sections with links'] },
      { id: 'brand', label: 'Brand/newsletter name', type: 'text', placeholder: 'e.g., The Weekly Founder' }
    ],
    promptTemplate: 'Write an email newsletter for "{brand}" about: {topic}. Include {sections}. Start with a personal greeting. Each section should be scannable. End with a personal sign-off. Include subject line at the top.'
  },
  {
    id: 'welcome-email',
    name: 'Welcome Email',
    category: 'email',
    platform: 'email',
    description: 'First email new subscribers receive',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product/brand name', type: 'text', placeholder: 'e.g., Kflow-ai' },
      { id: 'benefit', label: 'Main benefit you deliver', type: 'text', placeholder: 'e.g., Create a week of content in 10 minutes' }
    ],
    promptTemplate: 'Write a welcome email for new subscribers of {product}. Main benefit: {benefit}. Include: Warm greeting, what they can expect, one quick win they can get right now, and a CTA to get started. Include subject line.'
  },
  {
    id: 'cold-email',
    name: 'Cold Outreach Email',
    category: 'email',
    platform: 'email',
    description: 'Personalized cold email for sales/partnerships',
    creditCost: 5,
    fields: [
      { id: 'goal', label: 'Email goal', type: 'select', options: ['Book a meeting', 'Get a reply', 'Partnership proposal', 'Guest post pitch'] },
      { id: 'context', label: 'What are you offering?', type: 'text', placeholder: 'e.g., Our AI tool can save their content team 20 hours/week' }
    ],
    promptTemplate: 'Write a cold outreach email. Goal: {goal}. Context: {context}. Use the PAS (Problem-Agitate-Solve) framework. Keep it under 150 words. Personalization placeholder: [THEIR NAME], [THEIR COMPANY]. Include subject line.'
  },
  {
    id: 'promo-email',
    name: 'Promotional Email',
    category: 'email',
    platform: 'email',
    description: 'Sale, launch, or special offer email',
    creditCost: 5,
    fields: [
      { id: 'offer', label: 'What are you promoting?', type: 'text', placeholder: 'e.g., 50% off first month - launch special' },
      { id: 'urgency', label: 'Urgency element', type: 'select', options: ['Limited time (24h)', 'Limited spots', 'Early bird pricing', 'Flash sale', 'No urgency'] }
    ],
    promptTemplate: 'Write a promotional email about: {offer}. Urgency: {urgency}. Use compelling copy, social proof, and a clear CTA button. Include subject line and preview text.'
  },
  {
    id: 'follow-up-email',
    name: 'Follow-up Email',
    category: 'email',
    platform: 'email',
    description: 'Follow-up after meeting, trial, or no response',
    creditCost: 3,
    fields: [
      { id: 'context', label: 'Follow-up context', type: 'select', options: ['After a meeting', 'After trial signup', 'No response to cold email', 'After purchase', 'After event'] },
      { id: 'goal', label: 'What do you want them to do?', type: 'text', placeholder: 'e.g., Schedule a demo call' }
    ],
    promptTemplate: 'Write a follow-up email. Context: {context}. Goal: {goal}. Be helpful, not pushy. Keep it short (under 100 words). Include subject line.'
  },

  // ==================== ADS & COPY ====================
  {
    id: 'facebook-ad',
    name: 'Facebook/Instagram Ad',
    category: 'ads',
    platform: 'facebook',
    description: 'High-converting social media ad copy',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product/service', type: 'text', placeholder: 'e.g., AI-powered content writing tool' },
      { id: 'audience', label: 'Target audience', type: 'text', placeholder: 'e.g., Small business owners aged 25-45' },
      { id: 'goal', label: 'Ad goal', type: 'select', options: ['Sign ups', 'Sales', 'App installs', 'Website traffic', 'Lead generation'] }
    ],
    promptTemplate: 'Write 3 variations of Facebook/Instagram ad copy for: {product}. Target audience: {audience}. Goal: {goal}. Each variation should include: Headline (max 40 chars), Primary text (max 125 chars), Description, and CTA button text.'
  },
  {
    id: 'google-ad',
    name: 'Google Search Ad',
    category: 'ads',
    platform: 'general',
    description: 'Google Ads headlines and descriptions',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product/service', type: 'text', placeholder: 'e.g., Online accounting software for freelancers' },
      { id: 'keywords', label: 'Target keywords', type: 'text', placeholder: 'e.g., freelance accounting, invoice software' }
    ],
    promptTemplate: 'Write Google Search Ad copy for: {product}. Keywords: {keywords}. Generate: 5 Headlines (max 30 chars each), 3 Descriptions (max 90 chars each). Focus on benefits and include keywords naturally.'
  },
  {
    id: 'product-description',
    name: 'Product Description',
    category: 'ads',
    platform: 'general',
    description: 'Compelling product description for e-commerce',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product name and type', type: 'text', placeholder: 'e.g., Wireless noise-cancelling headphones' },
      { id: 'features', label: 'Key features', type: 'textarea', placeholder: 'e.g., 40h battery, ANC, Bluetooth 5.3, foldable design' },
      { id: 'audience', label: 'Target buyer', type: 'text', placeholder: 'e.g., Remote workers and commuters' }
    ],
    promptTemplate: 'Write a compelling product description for: {product}. Features: {features}. Target buyer: {audience}. Include: Benefit-focused headline, engaging description (150-200 words), bullet points of key features, and a compelling CTA.'
  },
  {
    id: 'landing-page-copy',
    name: 'Landing Page Copy',
    category: 'ads',
    platform: 'general',
    description: 'Hero section + key sections for a landing page',
    creditCost: 10,
    fields: [
      { id: 'product', label: 'Product/service', type: 'text', placeholder: 'e.g., Project management tool for creative teams' },
      { id: 'usp', label: 'Unique selling proposition', type: 'text', placeholder: 'e.g., The only PM tool built specifically for designers and creatives' }
    ],
    promptTemplate: 'Write landing page copy for: {product}. USP: {usp}. Include: Hero headline + subheadline, 3 feature sections with headlines and descriptions, social proof section, FAQ (4 questions), and final CTA section. Conversion-focused.'
  },
  {
    id: 'tagline',
    name: 'Tagline/Slogan Generator',
    category: 'ads',
    platform: 'general',
    description: 'Memorable brand taglines and slogans',
    creditCost: 3,
    fields: [
      { id: 'brand', label: 'Brand/product name', type: 'text', placeholder: 'e.g., Kflow-ai' },
      { id: 'vibe', label: 'Brand personality', type: 'text', placeholder: 'e.g., Bold, innovative, approachable' }
    ],
    promptTemplate: 'Generate 10 tagline/slogan options for: {brand}. Brand personality: {vibe}. Mix styles: catchy, clever, bold, simple. Each should be under 10 words. No explanations, just the taglines numbered 1-10.'
  },

  // ==================== BUSINESS ====================
  {
    id: 'press-release',
    name: 'Press Release',
    category: 'business',
    platform: 'general',
    description: 'Professional press release for announcements',
    creditCost: 8,
    fields: [
      { id: 'announcement', label: 'What are you announcing?', type: 'text', placeholder: 'e.g., Launch of our new AI content platform' },
      { id: 'company', label: 'Company name', type: 'text', placeholder: 'e.g., Kflow-ai' },
      { id: 'details', label: 'Key details', type: 'textarea', placeholder: 'e.g., Features, pricing, launch date, quotes from founders' }
    ],
    promptTemplate: 'Write a professional press release announcing: {announcement}. Company: {company}. Details: {details}. Include: Headline, dateline, lead paragraph, body (2-3 paragraphs), quote from CEO, boilerplate "About" section.'
  },
  {
    id: 'pitch-deck-text',
    name: 'Pitch Deck Script',
    category: 'business',
    platform: 'general',
    description: 'Slide-by-slide text for investor pitch deck',
    creditCost: 10,
    fields: [
      { id: 'startup', label: 'Startup name and what you do', type: 'text', placeholder: 'e.g., Kflow-ai - AI content generation for SMBs' },
      { id: 'traction', label: 'Traction/stats (optional)', type: 'text', placeholder: 'e.g., 500 users, $5K MRR, 20% week-over-week growth' }
    ],
    promptTemplate: 'Write text for a 10-slide pitch deck for: {startup}. Traction: {traction}. Slides: 1) Title, 2) Problem, 3) Solution, 4) Market Size, 5) Product, 6) Business Model, 7) Traction, 8) Team, 9) Competition, 10) The Ask. Keep each slide to 3-5 bullet points.'
  },
  {
    id: 'case-study',
    name: 'Case Study',
    category: 'business',
    platform: 'general',
    description: 'Customer success story for marketing',
    creditCost: 8,
    fields: [
      { id: 'client', label: 'Client/company', type: 'text', placeholder: 'e.g., A mid-sized e-commerce brand' },
      { id: 'problem', label: 'Problem they had', type: 'text', placeholder: 'e.g., Spending 20+ hours/week on content creation' },
      { id: 'result', label: 'Results achieved', type: 'text', placeholder: 'e.g., Cut content creation time by 80%, increased social engagement by 150%' }
    ],
    promptTemplate: 'Write a case study about: {client}. Problem: {problem}. Results: {result}. Structure: Challenge → Solution → Results → Testimonial Quote. 400-600 words. Data-driven and specific.'
  },
  {
    id: 'bio',
    name: 'Professional Bio',
    category: 'business',
    platform: 'general',
    description: 'Professional bio for social profiles, website, or conferences',
    creditCost: 3,
    fields: [
      { id: 'name', label: 'Your name', type: 'text', placeholder: 'e.g., Sarah Chen' },
      { id: 'role', label: 'Your role/title', type: 'text', placeholder: 'e.g., Founder & CEO of Kflow-ai' },
      { id: 'highlights', label: 'Key achievements/interests', type: 'textarea', placeholder: 'e.g., 10+ years in marketing, built 3 SaaS products, TEDx speaker' },
      { id: 'length', label: 'Bio length', type: 'select', options: ['One sentence', 'Short (50 words)', 'Medium (100 words)', 'Full (200 words)'] }
    ],
    promptTemplate: 'Write a {length} professional bio for {name}, {role}. Highlights: {highlights}. Make it personable and memorable, not generic.'
  },

  // ==================== E-COMMERCE ====================
  {
    id: 'product-review-response',
    name: 'Review Response',
    category: 'ecommerce',
    platform: 'general',
    description: 'Professional response to customer reviews',
    creditCost: 3,
    fields: [
      { id: 'review', label: 'Customer review text', type: 'textarea', placeholder: 'Paste the review here...' },
      { id: 'sentiment', label: 'Review sentiment', type: 'select', options: ['Positive (5 stars)', 'Mixed (3 stars)', 'Negative (1-2 stars)'] }
    ],
    promptTemplate: 'Write a professional response to this {sentiment} customer review: "{review}". Be empathetic, professional, and solution-oriented. If negative, acknowledge the issue and offer to resolve it.'
  },
  {
    id: 'product-comparison',
    name: 'Product Comparison',
    category: 'ecommerce',
    platform: 'blog',
    description: 'Compare your product vs competitors',
    creditCost: 8,
    fields: [
      { id: 'your_product', label: 'Your product', type: 'text', placeholder: 'e.g., Kflow-ai' },
      { id: 'competitors', label: 'Competitors', type: 'text', placeholder: 'e.g., Jasper, Copy.ai, Writesonic' }
    ],
    promptTemplate: 'Write a fair, SEO-optimized product comparison article: {your_product} vs {competitors}. Include a comparison table, pros/cons for each, pricing comparison, and a recommendation. Be honest — don\'t just bash competitors.'
  },

  // ==================== VIDEO & AUDIO ====================
  {
    id: 'youtube-script',
    name: 'YouTube Video Script',
    category: 'video',
    platform: 'youtube',
    description: 'Full video script with hook, body, and CTA',
    creditCost: 10,
    fields: [
      { id: 'topic', label: 'Video topic', type: 'text', placeholder: 'e.g., How I grew from 0 to 10K subscribers' },
      { id: 'duration', label: 'Target duration', type: 'select', options: ['5 minutes', '10 minutes', '15 minutes', '20 minutes'] },
      { id: 'style', label: 'Video style', type: 'select', options: ['Tutorial', 'Story/Vlog', 'Listicle', 'Review', 'Documentary'] }
    ],
    promptTemplate: 'Write a {duration} YouTube video script about: {topic}. Style: {style}. Structure: HOOK (first 15 seconds — must stop scrollers), INTRO (set expectations), BODY (main content with clear sections), CTA (subscribe + next video), OUTRO. Include suggested B-roll moments.'
  },
  {
    id: 'youtube-title',
    name: 'YouTube Title & Description',
    category: 'video',
    platform: 'youtube',
    description: 'Click-worthy titles and SEO descriptions',
    creditCost: 3,
    fields: [
      { id: 'topic', label: 'Video topic', type: 'text', placeholder: 'e.g., Best AI tools for content creators in 2026' }
    ],
    promptTemplate: 'Generate 5 YouTube title options for a video about: {topic}. Each should be under 60 characters, use power words, and create curiosity. Then write an SEO-optimized description (200 words) with timestamps and relevant tags.'
  },
  {
    id: 'podcast-outline',
    name: 'Podcast Episode Outline',
    category: 'video',
    platform: 'general',
    description: 'Structured outline for a podcast episode',
    creditCost: 5,
    fields: [
      { id: 'topic', label: 'Episode topic', type: 'text', placeholder: 'e.g., The future of remote work' },
      { id: 'format', label: 'Format', type: 'select', options: ['Solo episode', 'Interview questions', 'Co-hosted discussion', 'Q&A'] },
      { id: 'duration', label: 'Target duration', type: 'select', options: ['15 minutes', '30 minutes', '45 minutes', '60 minutes'] }
    ],
    promptTemplate: 'Create a {duration} podcast episode outline about: {topic}. Format: {format}. Include: Opening hook, segment breakdowns with talking points, transition phrases, and closing CTA. If interview format, include 10 thoughtful questions.'
  },

  // ==================== SEO TOOLS ====================
  {
    id: 'meta-description',
    name: 'Meta Description Generator',
    category: 'seo',
    platform: 'blog',
    description: 'SEO meta descriptions for web pages',
    creditCost: 2,
    fields: [
      { id: 'page', label: 'Page title or topic', type: 'text', placeholder: 'e.g., Best AI Writing Tools 2026 - Complete Guide' },
      { id: 'keyword', label: 'Target keyword', type: 'text', placeholder: 'e.g., AI writing tools' }
    ],
    promptTemplate: 'Write 3 compelling meta descriptions for a page about: {page}. Target keyword: {keyword}. Each must be 150-160 characters, include the keyword naturally, and have a clear CTA. Number them 1-3.'
  },
  {
    id: 'seo-keywords',
    name: 'Keyword Ideas Generator',
    category: 'seo',
    platform: 'blog',
    description: 'Generate keyword ideas for content planning',
    creditCost: 3,
    fields: [
      { id: 'niche', label: 'Your niche/industry', type: 'text', placeholder: 'e.g., SaaS marketing' },
      { id: 'seed', label: 'Seed keyword', type: 'text', placeholder: 'e.g., content marketing' }
    ],
    promptTemplate: 'Generate 20 keyword ideas related to "{seed}" in the {niche} niche. Group them by intent: Informational (how-to, guides), Commercial (comparisons, reviews), Transactional (buy, pricing). Include estimated difficulty (Low/Medium/High) based on typical competition.'
  },
  {
    id: 'content-brief',
    name: 'SEO Content Brief',
    category: 'seo',
    platform: 'blog',
    description: 'Detailed content brief for writers',
    creditCost: 5,
    fields: [
      { id: 'keyword', label: 'Primary keyword', type: 'text', placeholder: 'e.g., how to start a podcast' },
      { id: 'audience', label: 'Target audience', type: 'text', placeholder: 'e.g., Beginners who want to start their first podcast' }
    ],
    promptTemplate: 'Create a detailed SEO content brief for the keyword: "{keyword}". Target audience: {audience}. Include: Target word count, suggested title options (3), H2/H3 heading structure, key points to cover, internal linking suggestions, competitor angle analysis, and unique angles to differentiate.'
  },
  {
    id: 'product-description',
    name: 'Product Description',
    category: 'ecommerce',
    platform: 'general',
    description: 'Write a compelling product description',
    creditCost: 5,
    fields: [
      { id: 'productName', label: 'Product Name', type: 'text', placeholder: '' },
      { id: 'features', label: 'Features', type: 'text', placeholder: 'key features/specs' },
      { id: 'audience', label: 'Audience', type: 'text', placeholder: '' }
    ],
    promptTemplate: 'Write a compelling product description for {productName}. Key features: {features}. Target audience: {audience}. Include: attention-grabbing opener, 3-4 benefit-driven paragraphs, feature highlights with bullet points, and a persuasive closing CTA.'
  },
  {
    id: 'product-features',
    name: 'Feature-Benefit Converter',
    category: 'ecommerce',
    platform: 'general',
    description: 'Convert product features into compelling customer benefits',
    creditCost: 3,
    fields: [
      { id: 'productName', label: 'Product Name', type: 'text', placeholder: '' },
      { id: 'features', label: 'Features', type: 'textarea', placeholder: 'List features one per line' }
    ],
    promptTemplate: 'Convert these product features into compelling customer benefits for {productName}. Features: {features}. For each feature, write: Feature → Benefit → Emotional outcome. Format as a clean table.'
  },
  {
    id: 'amazon-listing',
    name: 'Amazon Product Listing',
    category: 'ecommerce',
    platform: 'general',
    description: 'Optimized Amazon product listing',
    creditCost: 8,
    fields: [
      { id: 'productName', label: 'Product Name', type: 'text', placeholder: '' },
      { id: 'category', label: 'Category', type: 'text', placeholder: '' },
      { id: 'features', label: 'Features', type: 'textarea', placeholder: '' }
    ],
    promptTemplate: 'Write an optimized Amazon product listing for {productName} in the {category} category. Features: {features}. Include: SEO-optimized title (200 chars max), 5 bullet points (each starting with CAPS keyword), product description (HTML formatted), and 5 backend search terms.'
  },
  {
    id: 'shopify-description',
    name: 'Shopify Product Page',
    category: 'ecommerce',
    platform: 'general',
    description: 'Shopify product page description',
    creditCost: 5,
    fields: [
      { id: 'productName', label: 'Product Name', type: 'text', placeholder: '' },
      { id: 'price', label: 'Price', type: 'text', placeholder: '' },
      { id: 'features', label: 'Features', type: 'textarea', placeholder: '' }
    ],
    promptTemplate: 'Write a Shopify product page description for {productName} (Price: {price}). Features: {features}. Include: catchy headline, story-driven description, bullet point features, social proof placeholder, FAQ section (3 questions), and a strong buy-now CTA.'
  },
  {
    id: 'product-review-response',
    name: 'Product Review Response',
    category: 'ecommerce',
    platform: 'general',
    description: 'Professional response to customer review',
    creditCost: 3,
    fields: [
      { id: 'review', label: 'Review', type: 'textarea', placeholder: 'Paste the customer review' },
      { id: 'sentiment', label: 'Sentiment', type: 'select', options: ['Positive', 'Negative', 'Neutral'] }
    ],
    promptTemplate: 'Write a professional response to this {sentiment} customer review: "{review}". Be empathetic, address specific points, maintain brand professionalism, and turn negatives into positives. Keep it concise (2-3 sentences).'
  },
  {
    id: 'google-ads',
    name: 'Google Ads Copy',
    category: 'ads',
    platform: 'general',
    description: 'Google Ads variations',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product', type: 'text', placeholder: '' },
      { id: 'keyword', label: 'Keyword', type: 'text', placeholder: '' },
      { id: 'usp', label: 'USP', type: 'text', placeholder: 'Unique selling point' }
    ],
    promptTemplate: 'Write 3 Google Ads variations for {product}. Target keyword: {keyword}. USP: {usp}. For each ad, provide: Headline 1 (30 chars), Headline 2 (30 chars), Headline 3 (30 chars), Description 1 (90 chars), Description 2 (90 chars). Include the keyword naturally.'
  },
  {
    id: 'facebook-ads',
    name: 'Facebook/Instagram Ad',
    category: 'ads',
    platform: 'facebook',
    description: 'Facebook/Instagram ad variations',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product', type: 'text', placeholder: '' },
      { id: 'audience', label: 'Audience', type: 'text', placeholder: '' },
      { id: 'objective', label: 'Objective', type: 'select', options: ['Awareness', 'Traffic', 'Conversions', 'Lead Gen'] }
    ],
    promptTemplate: 'Write 3 Facebook/Instagram ad variations for {product}. Target audience: {audience}. Objective: {objective}. For each, provide: Primary text (125 chars for feed), Headline (40 chars), Description (30 chars), and CTA button suggestion. Use emotional triggers and urgency.'
  },
  {
    id: 'linkedin-ads',
    name: 'LinkedIn Sponsored Ad',
    category: 'ads',
    platform: 'linkedin',
    description: 'LinkedIn Sponsored Content ad',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product', type: 'text', placeholder: '' },
      { id: 'audience', label: 'Audience', type: 'text', placeholder: 'Job titles/industries' },
      { id: 'goal', label: 'Goal', type: 'select', options: ['Brand Awareness', 'Lead Generation', 'Website Visits', 'Engagement'] }
    ],
    promptTemplate: 'Write 3 LinkedIn Sponsored Content ad variations for {product}. Target: {audience}. Goal: {goal}. For each: Intro text (150 chars), Headline (70 chars max), Description. Use B2B language, data points, and professional tone. Include clear CTAs.'
  },
  {
    id: 'ad-headline-generator',
    name: 'Ad Headline Generator',
    category: 'ads',
    platform: 'general',
    description: 'Generate ad headlines based on benefits',
    creditCost: 3,
    fields: [
      { id: 'product', label: 'Product', type: 'text', placeholder: '' },
      { id: 'benefit', label: 'Benefit', type: 'text', placeholder: '' },
      { id: 'emotion', label: 'Emotion', type: 'select', options: ['Curiosity', 'Fear of Missing Out', 'Excitement', 'Trust', 'Urgency'] }
    ],
    promptTemplate: 'Generate 15 ad headlines for {product} focusing on benefit: {benefit}. Use {emotion} as the primary emotional trigger. Mix styles: question headlines, how-to, numbered lists, bold claims, and social proof. Each under 60 characters.'
  },
  {
    id: 'meta-title-generator',
    name: 'Meta Title Generator',
    category: 'seo',
    platform: 'blog',
    description: 'SEO-optimized meta titles',
    creditCost: 2,
    fields: [
      { id: 'page', label: 'Page', type: 'text', placeholder: 'Page topic or content' },
      { id: 'keyword', label: 'Keyword', type: 'text', placeholder: '' }
    ],
    promptTemplate: 'Generate 5 SEO-optimized meta titles for a page about: {page}. Primary keyword: {keyword}. Each must be 50-60 characters, include the keyword near the beginning, and be compelling enough to maximize click-through rate. Include a mix of styles (how-to, listicle, question, power words).'
  },
  {
    id: 'faq-generator',
    name: 'FAQ Section Generator',
    category: 'seo',
    platform: 'blog',
    description: 'Comprehensive FAQ section',
    creditCost: 5,
    fields: [
      { id: 'topic', label: 'Topic', type: 'text', placeholder: '' },
      { id: 'audience', label: 'Audience', type: 'text', placeholder: '' }
    ],
    promptTemplate: 'Generate a comprehensive FAQ section about {topic} for {audience}. Include 8-10 questions and detailed answers. Structure questions from basic to advanced. Format each as: Q: [question] A: [detailed answer]. Include schema-ready formatting. Focus on questions people actually search for.'
  },
  {
    id: 'website-microcopy',
    name: 'Website Microcopy',
    category: 'seo',
    platform: 'blog',
    description: 'Microcopy for website pages',
    creditCost: 3,
    fields: [
      { id: 'page_type', label: 'Page Type', type: 'select', options: ['Landing Page', 'Pricing Page', 'About Page', 'Contact Page', '404 Page', 'Signup Flow'] },
      { id: 'brand', label: 'Brand', type: 'text', placeholder: '' }
    ],
    promptTemplate: 'Write all microcopy needed for a {page_type} for {brand}. Include: headlines, subheadlines, button text (CTAs), form labels, placeholder text, success messages, error messages, empty states, and tooltips. Make it on-brand, clear, and conversion-focused.'
  },
  {
    id: 'aida-framework',
    name: 'AIDA Framework',
    category: 'marketing',
    platform: 'general',
    description: 'Copy using the AIDA framework',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product', type: 'text', placeholder: '' },
      { id: 'audience', label: 'Audience', type: 'text', placeholder: '' },
      { id: 'goal', label: 'Goal', type: 'select', options: ['Sales Page', 'Landing Page', 'Email', 'Ad Copy'] }
    ],
    promptTemplate: 'Write copy for {product} using the AIDA framework for a {goal}. Target: {audience}. Structure it clearly with labeled sections: **Attention** - A powerful hook or headline that stops the reader. **Interest** - Build curiosity with compelling facts, stories, or pain points. **Desire** - Make them want it by showing benefits and social proof. **Action** - A clear, urgent call-to-action. Make each section substantial and persuasive.'
  },
  {
    id: 'pas-framework',
    name: 'PAS Framework',
    category: 'marketing',
    platform: 'general',
    description: 'Copy using the PAS framework',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product', type: 'text', placeholder: '' },
      { id: 'pain_point', label: 'Pain Point', type: 'text', placeholder: '' },
      { id: 'audience', label: 'Audience', type: 'text', placeholder: '' }
    ],
    promptTemplate: 'Write copy for {product} using the PAS (Problem-Agitate-Solve) framework. Target audience: {audience}. Main pain point: {pain_point}. **Problem** - Clearly describe the pain point the audience faces. **Agitate** - Dig deeper into the consequences of not solving it. Make it emotional. **Solve** - Present {product} as the solution. Show specific benefits and include a CTA.'
  },
  {
    id: 'bab-framework',
    name: 'BAB Framework',
    category: 'marketing',
    platform: 'general',
    description: 'Copy using the BAB framework',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product', type: 'text', placeholder: '' },
      { id: 'audience', label: 'Audience', type: 'text', placeholder: '' },
      { id: 'transformation', label: 'Transformation', type: 'text', placeholder: 'What transformation does your product deliver?' }
    ],
    promptTemplate: 'Write copy for {product} using the BAB (Before-After-Bridge) framework. Audience: {audience}. Transformation: {transformation}. **Before** - Paint a vivid picture of life WITHOUT the product (the struggle). **After** - Paint an exciting picture of life WITH the product (the dream state). **Bridge** - Show how {product} is the bridge between the two. Include specific features, proof points, and a compelling CTA.'
  },
  {
    id: 'feature-to-benefit',
    name: 'Feature → Benefit Converter',
    category: 'marketing',
    platform: 'general',
    description: 'Convert features into customer-focused benefits',
    creditCost: 3,
    fields: [
      { id: 'product', label: 'Product', type: 'text', placeholder: '' },
      { id: 'features', label: 'Features', type: 'textarea', placeholder: 'List features, one per line' }
    ],
    promptTemplate: 'Convert these product features into customer-focused benefits for {product}. Features: {features}. For each feature, provide: 1) The raw feature, 2) The "So what?" benefit, 3) An emotional benefit (how it makes them FEEL), 4) A one-line marketing copy version. Format as a clean, scannable table.'
  },
  {
    id: 'value-proposition',
    name: 'Value Proposition Generator',
    category: 'marketing',
    platform: 'general',
    description: 'Generate unique value propositions',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product', type: 'text', placeholder: '' },
      { id: 'audience', label: 'Audience', type: 'text', placeholder: '' },
      { id: 'competitors', label: 'Competitors', type: 'text', placeholder: 'Main competitors' }
    ],
    promptTemplate: 'Generate 5 unique value propositions for {product}. Target audience: {audience}. Competitors: {competitors}. Each value prop should follow the format: For [target customer] who [statement of need], [product] is a [product category] that [key benefit]. Unlike [competitors], we [key differentiator]. Also provide a one-liner tagline version of each.'
  }
]

/**
 * Get templates by category
 */
export function getTemplatesByCategory(categoryId) {
  return TEMPLATES.filter(t => t.category === categoryId)
}

/**
 * Get a template by ID
 */
export function getTemplateById(templateId) {
  return TEMPLATES.find(t => t.id === templateId)
}

/**
 * Build the prompt from a template and user inputs
 */
export function buildPromptFromTemplate(template, fieldValues) {
  let prompt = template.promptTemplate
  for (const [key, value] of Object.entries(fieldValues)) {
    prompt = prompt.replace(new RegExp(`\\{${key}\\}`, 'g'), value || '')
  }
  return prompt
}

/**
 * Get template count by category
 */
export function getTemplateCounts() {
  const counts = {}
  for (const cat of TEMPLATE_CATEGORIES) {
    counts[cat.id] = TEMPLATES.filter(t => t.category === cat.id).length
  }
  return counts
}

// Available tones
export const TONES = [
  { id: 'professional', name: 'Professional', emoji: '👔', description: 'Polished and authoritative' },
  { id: 'casual', name: 'Casual', emoji: '😊', description: 'Friendly and conversational' },
  { id: 'witty', name: 'Witty', emoji: '😏', description: 'Clever and humorous' },
  { id: 'persuasive', name: 'Persuasive', emoji: '🎯', description: 'Compelling and action-oriented' },
  { id: 'storytelling', name: 'Storytelling', emoji: '📖', description: 'Narrative and emotional' },
  { id: 'educational', name: 'Educational', emoji: '🎓', description: 'Clear and informative' },
  { id: 'inspirational', name: 'Inspirational', emoji: '✨', description: 'Motivating and uplifting' },
  { id: 'bold', name: 'Bold', emoji: '🔥', description: 'Strong opinions, confident' }
]

// Available platforms for repurposing
export const PLATFORMS = [
  { id: 'twitter', name: 'Twitter/X', icon: '🐦' },
  { id: 'linkedin', name: 'LinkedIn', icon: '💼' },
  { id: 'instagram', name: 'Instagram', icon: '📸' },
  { id: 'facebook', name: 'Facebook', icon: '👥' },
  { id: 'tiktok', name: 'TikTok', icon: '🎵' },
  { id: 'blog', name: 'Blog', icon: '📝' },
  { id: 'email', name: 'Email', icon: '📧' },
  { id: 'youtube', name: 'YouTube', icon: '▶️' }
]
