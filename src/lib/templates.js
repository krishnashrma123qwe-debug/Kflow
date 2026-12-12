/**
 * Kflow-ai — Template Library
 * 40+ pre-built content templates organized by category
 */

export const TEMPLATE_CATEGORIES = [
  { id: 'social', name: 'Social Media', icon: '📱', color: '#10b981' },
  { id: 'blog', name: 'Blog Content', icon: '📝', color: '#2563eb' },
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

  // ==================== BLOG CONTENT ====================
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
      { id: 'topic', label: 'Article topic', type: 'text', placeholder: 'e.g., Why remote work is the future of tech' },
      { id: 'hook', label: 'Hook type', type: 'select', options: ['Statistic/Fact', 'Story', 'Bold claim', 'Question', 'Contrarian view'] }
    ],
    promptTemplate: 'Write 3 different opening introduction options for a blog post about: {topic}. Use a {hook} style for the hook. Each should be 2-3 sentences long and make the reader want to keep reading.'
  },
  {
    id: 'blog-title',
    name: 'Blog Title Ideas',
    category: 'blog',
    platform: 'blog',
    description: '10 catch titles optimized for clicks and SEO',
    creditCost: 3,
    fields: [
      { id: 'topic', label: 'Topic or main keyword', type: 'text', placeholder: 'e.g., SaaS growth strategies' }
    ],
    promptTemplate: 'Generate 10 magnetic blog title options for an article about: {topic}. Mix styles: How-to, Listicle, Ultimate Guide, Question, Secret/Mistake, Data-driven. Make them SEO-friendly and under 60 characters.'
  },
  {
    id: 'blog-conclusion',
    name: 'Blog Conclusion & CTA',
    category: 'blog',
    platform: 'blog',
    description: 'Strong wrap-up section with call to action',
    creditCost: 3,
    fields: [
      { id: 'topic', label: 'Article topic', type: 'text', placeholder: 'e.g., 5 ways to improve team communication' },
      { id: 'cta', label: 'What should the reader do?', type: 'text', placeholder: 'e.g., Download our free communication checklist' }
    ],
    promptTemplate: 'Write a compelling blog post conclusion for an article about: {topic}. Summarize key takeaways in 2-3 sentences and transition smoothly into this Call to Action: {cta}.'
  },

  // ==================== EMAIL MARKETING ====================
  {
    id: 'email-newsletter',
    name: 'Email Newsletter',
    category: 'email',
    platform: 'email',
    description: 'Engaging value-first email newsletter',
    creditCost: 5,
    fields: [
      { id: 'topic', label: 'Newsletter main topic', type: 'text', placeholder: 'e.g., 3 productivity hacks I learned this week' },
      { id: 'audience', label: 'Subscriber niche', type: 'text', placeholder: 'e.g., Founders, marketers, creators' }
    ],
    promptTemplate: 'Write a complete email newsletter for {audience} about: {topic}. Include: 3 subject line options (with emojis), friendly preview text, conversational body copy, bullet-point takeaways, and a CTA. Personal and value-driven tone.'
  },
  {
    id: 'email-welcome',
    name: 'Welcome Email Sequence',
    category: 'email',
    platform: 'email',
    description: 'First email sent to new subscribers',
    creditCost: 5,
    fields: [
      { id: 'brand', label: 'Brand/Product name', type: 'text', placeholder: 'e.g., Kflow-ai' },
      { id: 'lead_magnet', label: 'What did they sign up for?', type: 'text', placeholder: 'e.g., Free content planning template / Free account' },
      { id: 'next_step', label: 'What should they do next?', type: 'text', placeholder: 'e.g., Create their first AI post' }
    ],
    promptTemplate: 'Write a warm, high-converting welcome email from {brand} for new subscribers who signed up for {lead_magnet}. Deliver value immediately, set expectations for future emails, and guide them to {next_step}. Include 3 subject line options.'
  },
  {
    id: 'email-sales',
    name: 'Sales / Promotional Email',
    category: 'email',
    platform: 'email',
    description: 'Persuasive promotional email for offers',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product/Offer name', type: 'text', placeholder: 'e.g., Kflow-ai Pro Annual Plan' },
      { id: 'discount', label: 'Discount/Urgency factor', type: 'text', placeholder: 'e.g., 40% off — ends in 48 hours' },
      { id: 'benefits', label: 'Key benefits', type: 'textarea', placeholder: 'e.g., Unlimited credits, priority generation, all templates' }
    ],
    promptTemplate: 'Write a persuasive sales email for {product}. Offer/Urgency: {discount}. Key benefits: {benefits}. Use PAS or BAB framework. Structure: Attention subject line, problem-focused intro, transformation proof, clear CTA button text.'
  },
  {
    id: 'email-subject',
    name: 'Subject Line Generator',
    category: 'email',
    platform: 'email',
    description: '10 high open-rate email subject lines',
    creditCost: 3,
    fields: [
      { id: 'topic', label: 'Email topic/content', type: 'text', placeholder: 'e.g., How we grew our newsletter to 10k subscribers' }
    ],
    promptTemplate: 'Generate 10 high open-rate email subject lines for an email about: {topic}. Include preview text for each. Mix styles: Curiosity gap, How-to, Urgency, Question, Personal/Casual, Numbered. Under 50 characters each.'
  },
  {
    id: 'email-cold',
    name: 'Cold Outreach Email',
    category: 'email',
    platform: 'email',
    description: 'Personalized B2B cold email',
    creditCost: 5,
    fields: [
      { id: 'offer', label: 'Your service/product', type: 'text', placeholder: 'e.g., AI content automation for marketing agencies' },
      { id: 'prospect', label: 'Target prospect role', type: 'text', placeholder: 'e.g., Agency CEOs & Marketing Directors' },
      { id: 'pain', label: 'Pain point you solve', type: 'text', placeholder: 'e.g., Spending 20+ hours a week on client copywriting' }
    ],
    promptTemplate: 'Write a short, non-spammy cold email offering {offer} to {prospect}. Main pain point: {pain}. Keep it under 120 words. Include: Personalized hook placeholder, low-friction soft CTA (e.g. "Open to a 2-min video?"), and 3 casual subject lines.'
  },

  // ==================== ADS & COPY ====================
  {
    id: 'google-ads',
    name: 'Google Ads Copy',
    category: 'ads',
    platform: 'general',
    description: 'Search ad headlines and descriptions',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product/Service name', type: 'text', placeholder: 'e.g., Kflow-ai Content Platform' },
      { id: 'keyword', label: 'Target search keyword', type: 'text', placeholder: 'e.g., AI copywriting tool' },
      { id: 'usp', label: 'Unique selling proposition', type: 'text', placeholder: 'e.g., Generate 40 pieces of content in 3 minutes' }
    ],
    promptTemplate: 'Write 3 Google Ads variations for {product}. Target keyword: {keyword}. USP: {usp}. For each ad, provide: Headline 1 (30 chars), Headline 2 (30 chars), Headline 3 (30 chars), Description 1 (90 chars), Description 2 (90 chars). Include keyword naturally.'
  },
  {
    id: 'facebook-ads',
    name: 'Facebook / Instagram Ad',
    category: 'ads',
    platform: 'facebook',
    description: 'Feed ad copy with primary text and CTA',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product name', type: 'text', placeholder: 'e.g., Ergonomic Office Chair' },
      { id: 'audience', label: 'Target audience', type: 'text', placeholder: 'e.g., Remote workers with back pain' },
      { id: 'objective', label: 'Ad objective', type: 'select', options: ['Conversions / Sales', 'Lead Generation', 'Traffic', 'Brand Awareness'] }
    ],
    promptTemplate: 'Write 3 Facebook/Instagram ad variations for {product}. Target audience: {audience}. Objective: {objective}. For each, provide: Primary text (125 chars for feed), Headline (40 chars), Description (30 chars), and CTA button suggestion. Use emotional triggers and urgency.'
  },
  {
    id: 'linkedin-ads',
    name: 'LinkedIn Sponsored Ad',
    category: 'ads',
    platform: 'linkedin',
    description: 'B2B sponsored content copy',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product/Service', type: 'text', placeholder: 'e.g., B2B Lead Gen Software' },
      { id: 'audience', label: 'Target audience', type: 'text', placeholder: 'e.g., VPs of Sales & CMOs' },
      { id: 'goal', label: 'Campaign goal', type: 'select', options: ['Lead Generation', 'Website Visits', 'Brand Awareness', 'Engagement'] }
    ],
    promptTemplate: 'Write 3 LinkedIn Sponsored Content ad variations for {product}. Target: {audience}. Goal: {goal}. For each: Intro text (150 chars), Headline (70 chars max), Description. Use B2B language, data points, and professional tone. Include clear CTAs.'
  },
  {
    id: 'ad-headline-generator',
    name: 'Ad Headline Generator',
    category: 'ads',
    platform: 'general',
    description: '15 ad headlines by emotional trigger',
    creditCost: 3,
    fields: [
      { id: 'product', label: 'Product name', type: 'text', placeholder: 'e.g., Project management tool' },
      { id: 'benefit', label: 'Main benefit', type: 'text', placeholder: 'e.g., Save 10 hours a week on meetings' },
      { id: 'emotion', label: 'Primary emotion', type: 'select', options: ['Curiosity', 'FOMO', 'Excitement', 'Trust/Proof', 'Urgency'] }
    ],
    promptTemplate: 'Generate 15 ad headlines for {product} focusing on benefit: {benefit}. Use {emotion} as the primary emotional trigger. Mix styles: question headlines, how-to, numbered lists, bold claims, and social proof. Each under 60 characters.'
  },

  // ==================== BUSINESS ====================
  {
    id: 'company-vision',
    name: 'Mission & Vision Statement',
    category: 'business',
    platform: 'general',
    description: 'Clear mission, vision, and core values',
    creditCost: 5,
    fields: [
      { id: 'company', label: 'Company name', type: 'text', placeholder: 'e.g., Kflow-ai' },
      { id: 'what_you_do', label: 'What do you do and for whom?', type: 'textarea', placeholder: 'e.g., We build AI content creation software for creators and marketers' }
    ],
    promptTemplate: 'Write a comprehensive company foundation document for {company}. Context: {what_you_do}. Include: 1) Mission Statement (one sentence), 2) Vision Statement (inspiring future goal), 3) 5 Core Values (with short descriptions), 4) One-line Elevator Pitch.'
  },
  {
    id: 'press-release',
    name: 'Press Release',
    category: 'business',
    platform: 'general',
    description: 'Standard format press release for announcements',
    creditCost: 8,
    fields: [
      { id: 'company', label: 'Company name', type: 'text', placeholder: 'e.g., Kflow-ai Technologies' },
      { id: 'announcement', label: 'What are you announcing?', type: 'textarea', placeholder: 'e.g., Raised $2M Seed round to expand AI content tools' },
      { id: 'quote_person', label: 'Name & title for quote', type: 'text', placeholder: 'e.g., Krishna Sharma, Founder & CEO' }
    ],
    promptTemplate: 'Write a standard press release for {company}. Announcement: {announcement}. Quote attributed to: {quote_person}. Include: FOR IMMEDIATE RELEASE header, Dateline, Headline, Sub-headline, Executive summary paragraph, Body paragraphs, Founder quote, About Company boilerplate, and Media Contact details.'
  },
  {
    id: 'job-description',
    name: 'Job Description',
    category: 'business',
    platform: 'general',
    description: 'Attractive job posting that draws top candidates',
    creditCost: 5,
    fields: [
      { id: 'title', label: 'Job title', type: 'text', placeholder: 'e.g., Senior Full Stack Developer' },
      { id: 'company', label: 'Company name & vibe', type: 'text', placeholder: 'e.g., Kflow-ai (Fast-growing AI startup)' },
      { id: 'type', label: 'Location & type', type: 'select', options: ['Remote (Global)', 'Remote (US)', 'Hybrid', 'On-site'] }
    ],
    promptTemplate: 'Write an attractive job description for a {title} at {company}. Work setup: {type}. Include: Exciting hook about the role, About the Company, Key Responsibilities (6-8 bullets), Requirements/Skills (6-8 bullets), What We Offer (perks & culture), and How to Apply.'
  },
  {
    id: 'bio',
    name: 'Professional Bio',
    category: 'business',
    platform: 'general',
    description: 'Professional bio for website or speaker profile',
    creditCost: 3,
    fields: [
      { id: 'name', label: 'Your name', type: 'text', placeholder: 'e.g., Krishna Sharma' },
      { id: 'role', label: 'Your role/title', type: 'text', placeholder: 'e.g., Founder & CEO of Kflow-ai' },
      { id: 'highlights', label: 'Key achievements/interests', type: 'textarea', placeholder: 'e.g., Built AI tools, ECE & CS background, tech speaker' },
      { id: 'length', label: 'Bio length', type: 'select', options: ['One sentence', 'Short (50 words)', 'Medium (100 words)', 'Full (200 words)'] }
    ],
    promptTemplate: 'Write a {length} professional bio for {name}, {role}. Highlights: {highlights}. Make it personable and memorable, not generic.'
  },

  // ==================== E-COMMERCE ====================
  {
    id: 'product-description',
    name: 'Product Description',
    category: 'ecommerce',
    platform: 'general',
    description: 'Compelling product description for e-commerce',
    creditCost: 5,
    fields: [
      { id: 'productName', label: 'Product Name', type: 'text', placeholder: 'e.g., Wireless Noise-Canceling Headphones' },
      { id: 'features', label: 'Key Specs/Features', type: 'text', placeholder: 'e.g., 40hr battery, active noise cancellation, Bluetooth 5.3' },
      { id: 'audience', label: 'Target Audience', type: 'text', placeholder: 'e.g., Frequent travelers & remote workers' }
    ],
    promptTemplate: 'Write a compelling product description for {productName}. Key features: {features}. Target audience: {audience}. Include: attention-grabbing opener, 3-4 benefit-driven paragraphs, feature highlights with bullet points, and a persuasive closing CTA.'
  },
  {
    id: 'product-features',
    name: 'Feature-Benefit Converter',
    category: 'ecommerce',
    platform: 'general',
    description: 'Convert product features into customer benefits',
    creditCost: 3,
    fields: [
      { id: 'productName', label: 'Product Name', type: 'text', placeholder: 'e.g., Smart Watch Pro' },
      { id: 'features', label: 'Features (one per line)', type: 'textarea', placeholder: 'e.g., Waterproof up to 50m\n7-day battery life\nHeart rate monitor' }
    ],
    promptTemplate: 'Convert these product features into compelling customer benefits for {productName}. Features: {features}. For each feature, write: Feature → Benefit → Emotional outcome. Format as a clean table.'
  },
  {
    id: 'amazon-listing',
    name: 'Amazon Product Listing',
    category: 'ecommerce',
    platform: 'general',
    description: 'Optimized Amazon title, bullets, and backend terms',
    creditCost: 8,
    fields: [
      { id: 'productName', label: 'Product Name', type: 'text', placeholder: 'e.g., Stainless Steel Water Bottle' },
      { id: 'category', label: 'Amazon Category', type: 'text', placeholder: 'e.g., Sports & Outdoors' },
      { id: 'features', label: 'Key Features', type: 'textarea', placeholder: 'e.g., Keeps cold 24hrs, hot 12hrs, leak-proof' }
    ],
    promptTemplate: 'Write an optimized Amazon product listing for {productName} in the {category} category. Features: {features}. Include: SEO-optimized title (200 chars max), 5 bullet points (each starting with CAPS keyword), product description (HTML formatted), and 5 backend search terms.'
  },
  {
    id: 'shopify-description',
    name: 'Shopify Product Page',
    category: 'ecommerce',
    platform: 'general',
    description: 'Story-driven Shopify product page copy',
    creditCost: 5,
    fields: [
      { id: 'productName', label: 'Product Name', type: 'text', placeholder: 'e.g., Organic Silk Pillowcase' },
      { id: 'price', label: 'Price point', type: 'text', placeholder: 'e.g., $49' },
      { id: 'features', label: 'Features & Benefits', type: 'textarea', placeholder: 'e.g., 100% Mulberry silk, hypoallergenic, prevents hair frizz' }
    ],
    promptTemplate: 'Write a Shopify product page description for {productName} (Price: {price}). Features: {features}. Include: catchy headline, story-driven description, bullet point features, social proof placeholder, FAQ section (3 questions), and a strong buy-now CTA.'
  },
  {
    id: 'product-review-response',
    name: 'Review Response',
    category: 'ecommerce',
    platform: 'general',
    description: 'Professional response to customer reviews',
    creditCost: 3,
    fields: [
      { id: 'review', label: 'Customer review text', type: 'textarea', placeholder: 'Paste the customer review here...' },
      { id: 'sentiment', label: 'Review sentiment', type: 'select', options: ['Positive (5 stars)', 'Mixed (3 stars)', 'Negative (1-2 stars)'] }
    ],
    promptTemplate: 'Write a professional response to this {sentiment} customer review: "{review}". Be empathetic, professional, and solution-oriented. Maintain brand dignity.'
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
      { id: 'competitors', label: 'Competitors', type: 'text', placeholder: 'e.g., Jasper, Copy.ai' }
    ],
    promptTemplate: 'Write a fair, SEO-optimized product comparison article: {your_product} vs {competitors}. Include a comparison table, pros/cons for each, pricing comparison, and a recommendation.'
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
    id: 'meta-title-generator',
    name: 'Meta Title Generator',
    category: 'seo',
    platform: 'blog',
    description: 'SEO-optimized meta titles for search engines',
    creditCost: 2,
    fields: [
      { id: 'page', label: 'Page topic', type: 'text', placeholder: 'e.g., SaaS Pricing Guide 2026' },
      { id: 'keyword', label: 'Primary keyword', type: 'text', placeholder: 'e.g., SaaS pricing model' }
    ],
    promptTemplate: 'Generate 5 SEO-optimized meta titles for a page about: {page}. Primary keyword: {keyword}. Each must be 50-60 characters, include the keyword near the beginning, and be compelling enough to maximize CTR.'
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
    promptTemplate: 'Generate 20 keyword ideas related to "{seed}" in the {niche} niche. Group them by intent: Informational (how-to, guides), Commercial (comparisons, reviews), Transactional (buy, pricing).'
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
    promptTemplate: 'Create a detailed SEO content brief for the keyword: "{keyword}". Target audience: {audience}. Include: Target word count, suggested title options (3), H2/H3 heading structure, key points to cover, and unique angles.'
  },
  {
    id: 'faq-generator',
    name: 'FAQ Section Generator',
    category: 'seo',
    platform: 'blog',
    description: 'Comprehensive FAQ section for SEO & schema',
    creditCost: 5,
    fields: [
      { id: 'topic', label: 'Topic or product', type: 'text', placeholder: 'e.g., Kflow-ai Platform' },
      { id: 'audience', label: 'Target audience', type: 'text', placeholder: 'e.g., Marketers & SaaS Founders' }
    ],
    promptTemplate: 'Generate a comprehensive FAQ section about {topic} for {audience}. Include 8-10 questions and detailed answers. Structure questions from basic to advanced. Format each as: Q: [question] A: [detailed answer].'
  },
  {
    id: 'website-microcopy',
    name: 'Website Microcopy',
    category: 'seo',
    platform: 'blog',
    description: 'Microcopy for buttons, forms, & tooltips',
    creditCost: 3,
    fields: [
      { id: 'page_type', label: 'Page Type', type: 'select', options: ['Landing Page', 'Pricing Page', 'About Page', 'Contact Page', '404 Page', 'Signup Flow'] },
      { id: 'brand', label: 'Brand name', type: 'text', placeholder: 'e.g., Kflow-ai' }
    ],
    promptTemplate: 'Write all microcopy needed for a {page_type} for {brand}. Include: headlines, subheadlines, button text (CTAs), form labels, placeholder text, success messages, error messages, empty states, and tooltips.'
  },

  // ==================== MARKETING FRAMEWORKS ====================
  {
    id: 'aida-framework',
    name: 'AIDA Framework',
    category: 'marketing',
    platform: 'general',
    description: 'Attention, Interest, Desire, Action framework',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product/Service', type: 'text', placeholder: 'e.g., Kflow-ai' },
      { id: 'audience', label: 'Target audience', type: 'text', placeholder: 'e.g., Content creators & founders' },
      { id: 'goal', label: 'Asset goal', type: 'select', options: ['Sales Page', 'Landing Page', 'Email', 'Ad Copy'] }
    ],
    promptTemplate: 'Write copy for {product} using the AIDA framework for a {goal}. Target: {audience}. Structure it clearly with labeled sections: **Attention** - A powerful hook. **Interest** - Build curiosity. **Desire** - Show benefits & proof. **Action** - A clear CTA.'
  },
  {
    id: 'pas-framework',
    name: 'PAS Framework',
    category: 'marketing',
    platform: 'general',
    description: 'Problem, Agitate, Solve framework',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product/Service', type: 'text', placeholder: 'e.g., Kflow-ai' },
      { id: 'pain_point', label: 'Main pain point', type: 'text', placeholder: 'e.g., Spending 20+ hours a week on social media posts' },
      { id: 'audience', label: 'Target audience', type: 'text', placeholder: 'e.g., Busy founders' }
    ],
    promptTemplate: 'Write copy for {product} using the PAS (Problem-Agitate-Solve) framework. Target audience: {audience}. Main pain point: {pain_point}. **Problem** - Describe the pain. **Agitate** - Emphasize consequences. **Solve** - Present {product} with CTA.'
  },
  {
    id: 'bab-framework',
    name: 'BAB Framework',
    category: 'marketing',
    platform: 'general',
    description: 'Before, After, Bridge transformation copy',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product/Service', type: 'text', placeholder: 'e.g., Kflow-ai' },
      { id: 'audience', label: 'Target audience', type: 'text', placeholder: 'e.g., Agency owners' },
      { id: 'transformation', label: 'Transformation outcome', type: 'text', placeholder: 'e.g., Scaling client output from 5 posts to 50 posts a week' }
    ],
    promptTemplate: 'Write copy for {product} using the BAB (Before-After-Bridge) framework. Audience: {audience}. Transformation: {transformation}. **Before** - Struggle without product. **After** - Dream state with product. **Bridge** - How {product} connects them.'
  },
  {
    id: 'feature-to-benefit',
    name: 'Feature → Benefit Matrix',
    category: 'marketing',
    platform: 'general',
    description: 'Convert features into customer-focused benefits table',
    creditCost: 3,
    fields: [
      { id: 'product', label: 'Product name', type: 'text', placeholder: 'e.g., Kflow-ai' },
      { id: 'features', label: 'Features (one per line)', type: 'textarea', placeholder: 'e.g., One-click multi-platform repurposing\nBuilt-in AI Document Editor\n13 language support' }
    ],
    promptTemplate: 'Convert these product features into customer-focused benefits for {product}. Features: {features}. For each feature, provide: 1) The raw feature, 2) The "So what?" benefit, 3) An emotional benefit, 4) A one-line copy version. Format as a clean table.'
  },
  {
    id: 'value-proposition',
    name: 'Value Proposition Generator',
    category: 'marketing',
    platform: 'general',
    description: '5 positioning statements & taglines',
    creditCost: 5,
    fields: [
      { id: 'product', label: 'Product name', type: 'text', placeholder: 'e.g., Kflow-ai' },
      { id: 'audience', label: 'Target audience', type: 'text', placeholder: 'e.g., Solo founders & growth teams' },
      { id: 'competitors', label: 'Main competitors', type: 'text', placeholder: 'e.g., Jasper, Copy.ai' }
    ],
    promptTemplate: 'Generate 5 unique value propositions for {product}. Target audience: {audience}. Competitors: {competitors}. Format: For [target customer] who [need], [product] is a [category] that [key benefit]. Unlike [competitors], we [differentiator]. Include taglines.'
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
export function buildPromptFromTemplate(template, fieldValues = {}) {
  let prompt = template.promptTemplate
  // Substitute all defined template fields (falling back to default option for selects)
  for (const field of template.fields || []) {
    const defaultVal = field.type === 'select' ? (field.options?.[0] || '') : ''
    const value = fieldValues[field.id] !== undefined && fieldValues[field.id] !== ''
      ? fieldValues[field.id]
      : defaultVal
    prompt = prompt.replace(new RegExp(`\\{${field.id}\\}`, 'g'), value)
  }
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
