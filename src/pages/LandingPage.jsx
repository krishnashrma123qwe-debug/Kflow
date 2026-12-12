import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView, AnimatePresence } from 'framer-motion'

/* ==========================================================================
   Kflow-ai — Landing Page
   A premium, conversion-focused landing page with 11 sections.
   All styles are co-located via an inline <style> tag.
   ========================================================================== */

// ---------------------------------------------------------------------------
// Animation variants reused across sections
// ---------------------------------------------------------------------------
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
}

const fadeIn = {
  hidden: { opacity: 0 },
  visible: (i = 0) => ({
    opacity: 1,
    transition: { duration: 0.5, delay: i * 0.1 },
  }),
}

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: (i = 0) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, delay: i * 0.12, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
}

// ---------------------------------------------------------------------------
// Helper: section wrapper that animates on scroll
// ---------------------------------------------------------------------------
function Section({ children, className = '', id, style }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <motion.section
      ref={ref}
      id={id}
      className={className}
      style={style}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      variants={staggerContainer}
    >
      {children}
    </motion.section>
  )
}

// ---------------------------------------------------------------------------
// DATA
// ---------------------------------------------------------------------------
const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
]

const TRUST_LOGOS = [
  'Vercel', 'Stripe', 'Notion', 'Figma', 'Linear', 'Supabase',
]

const FEATURES = [
  { emoji: '🤖', title: 'AI Content Generator', desc: 'Generate blog posts, social media captions, ad copy, and more in seconds with our state-of-the-art AI engine.' },
  { emoji: '📋', title: '50+ Templates', desc: 'Choose from a growing library of templates for every content type — blogs, tweets, newsletters, and more.' },
  { emoji: '🌐', title: 'Multi-Platform Export', desc: 'Export optimized content for Twitter, LinkedIn, Instagram, WordPress, Medium, and other platforms.' },
  { emoji: '📅', title: 'Content Calendar', desc: 'Plan and schedule your content pipeline with a visual drag-and-drop calendar that keeps you consistent.' },
  { emoji: '🎙️', title: 'Brand Voice', desc: 'Train the AI on your unique tone, style, and terminology so every output sounds authentically you.' },
  { emoji: '♻️', title: 'Content Repurposing', desc: 'Turn one piece of content into 10. Repurpose a blog into tweets, a newsletter, LinkedIn posts, and more.' },
]

const STEPS = [
  { num: '01', title: 'Pick a Template', desc: 'Browse 50+ professionally crafted templates for any content type you need.' },
  { num: '02', title: 'Describe Your Topic', desc: 'Give the AI a brief description, keywords, or a rough draft — it handles the rest.' },
  { num: '03', title: 'Get AI Content', desc: 'Receive polished, publish-ready content in seconds. Edit, refine, and export anywhere.' },
]

const DEMO_OUTPUT_LINES = [
  '# 5 Strategies to Grow Your Audience in 2025',
  '',
  'Growing an engaged audience is the foundation of every successful creator.',
  'Here are five proven strategies that top creators are using right now:',
  '',
  '**1. Leverage Short-Form Video**',
  'Platforms like TikTok, Reels, and Shorts still have the highest organic reach.',
  '',
  '**2. Build in Public**',
  'Share your journey — wins, fails, lessons. Authenticity builds trust faster than polish.',
  '',
  '**3. Repurpose Everything**',
  'One podcast episode = 10 tweets + 1 blog post + 3 LinkedIn posts + 1 newsletter.',
]

const PRICING_TIERS = [
  {
    name: 'Free',
    price: 0,
    annual: 0,
    credits: '50 credits',
    features: ['50 AI credits/month', '5 templates', 'Basic export', 'Community support'],
    cta: 'Get Started',
    popular: false,
  },
  {
    name: 'Starter',
    price: 29,
    annual: 23,
    credits: '500 credits',
    features: ['500 AI credits/month', 'All 50+ templates', 'Multi-platform export', 'Content calendar', 'Email support'],
    cta: 'Start Free Trial',
    popular: false,
  },
  {
    name: 'Pro',
    price: 49,
    annual: 39,
    credits: '2,000 credits',
    features: ['2,000 AI credits/month', 'All 50+ templates', 'Brand voice training', 'Content repurposing', 'Priority support', 'API access'],
    cta: 'Start Free Trial',
    popular: true,
  },
  {
    name: 'Business',
    price: 99,
    annual: 79,
    credits: '10,000 credits',
    features: ['10,000 AI credits/month', 'Everything in Pro', 'Unlimited Brand Voices', 'All 70+ Pro templates', 'Priority high-speed AI', 'Dedicated VIP support'],
    cta: 'Upgrade to Business',
    popular: false,
  },
]

const TESTIMONIALS = [
  {
    name: 'Sarah Chen',
    role: 'Content Strategist @ Bloom',
    initials: 'SC',
    color: 'var(--gradient-primary)',
    stars: 5,
    quote: "Kflow-ai cut my content creation time by 80%. I went from spending a full day writing to having a week's worth of posts in under 15 minutes. Absolute game-changer.",
  },
  {
    name: 'Marcus Johnson',
    role: 'Indie Maker & YouTuber',
    initials: 'MJ',
    color: 'var(--gradient-secondary)',
    stars: 5,
    quote: "The brand voice feature is incredible. It actually sounds like me. My audience can't tell the difference between my hand-written posts and AI-generated ones.",
  },
  {
    name: 'Priya Patel',
    role: 'Marketing Lead @ Nexus',
    initials: 'PP',
    color: 'var(--gradient-accent)',
    stars: 5,
    quote: 'We manage content for 12 clients. Kflow-ai helped us scale without hiring more writers. The repurposing tool alone saves us 20+ hours per week.',
  },
]

const FAQ_DATA = [
  {
    q: 'What is Kflow-ai?',
    a: 'Kflow-ai is an AI-powered content creation platform that helps creators, marketers, and businesses generate high-quality written content in seconds. From blog posts to social media captions, our platform covers every content type you need.',
  },
  {
    q: 'How does the AI work?',
    a: 'We use advanced large language models fine-tuned specifically for marketing and content creation. You pick a template, provide a brief or topic description, and our AI generates polished, publish-ready content tailored to your brand voice.',
  },
  {
    q: 'Can I try it for free?',
    a: 'Absolutely! Our Free plan gives you 50 AI credits per month — no credit card required. You can also start a 14-day free trial on any paid plan to explore all premium features.',
  },
  {
    q: 'What platforms do you support?',
    a: 'Kflow-ai supports export for Twitter/X, LinkedIn, Instagram, Facebook, WordPress, Medium, Substack, email newsletters, and more. Each export is optimized for the platform\'s best practices.',
  },
  {
    q: 'How is this different from ChatGPT?',
    a: 'While ChatGPT is a general-purpose AI, Kflow-ai is purpose-built for content creation. We offer 50+ templates, brand voice training, content calendars, repurposing workflows, and multi-platform export — all in one integrated workspace.',
  },
  {
    q: 'Can I cancel anytime?',
    a: 'Yes, you can cancel your subscription at any time from your account settings. There are no contracts or cancellation fees. Your access continues until the end of your current billing period.',
  },
]

const FOOTER_LINKS = {
  Product: [
    { label: 'Features', href: '#features' },
    { label: 'Pricing', to: '/pricing' },
    { label: 'Templates', to: '/templates' },
    { label: 'AI Document Studio', to: '/editor' },
  ],
  'Free Tools': [
    { label: 'Free AI Humanizer', to: '/tools/ai-humanizer' },
    { label: 'AI Detector Bypass', to: '/tools/ai-humanizer' },
    { label: 'Headline Analyzer', to: '/tools/ai-humanizer' },
  ],
  Legal: [
    { label: 'Privacy Policy', to: '/privacy' },
    { label: 'Terms of Service', to: '/terms' },
    { label: 'Cookie Policy', to: '/privacy' },
    { label: 'GDPR Compliance', to: '/privacy' },
  ],
}

// ---------------------------------------------------------------------------
// COMPONENT: Landing Page
// ---------------------------------------------------------------------------
export default function LandingPage() {
  /* ---- state ---- */
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [annualBilling, setAnnualBilling] = useState(false)
  const [activeFaq, setActiveFaq] = useState(null)
  const [scrolled, setScrolled] = useState(false)

  // Demo section: typing animation
  const [demoInput, setDemoInput] = useState('')
  const [demoStarted, setDemoStarted] = useState(false)
  const [demoText, setDemoText] = useState('')
  const demoRef = useRef(null)
  const demoInView = useInView(demoRef, { once: true, margin: '-100px' })

  /* ---- navbar scroll effect ---- */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* ---- typing animation for demo ---- */
  useEffect(() => {
    if (!demoStarted) return
    const fullText = DEMO_OUTPUT_LINES.join('\n')
    let idx = 0
    setDemoText('')
    const interval = setInterval(() => {
      idx++
      setDemoText(fullText.slice(0, idx))
      if (idx >= fullText.length) clearInterval(interval)
    }, 18)
    return () => clearInterval(interval)
  }, [demoStarted])

  const handleDemoGenerate = () => {
    if (!demoStarted) setDemoStarted(true)
    else {
      setDemoStarted(false)
      setTimeout(() => setDemoStarted(true), 50)
    }
  }

  /* ---- smooth scroll helper ---- */
  const scrollTo = (e, id) => {
    e.preventDefault()
    setMobileMenuOpen(false)
    const el = document.querySelector(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  // =======================================================================
  // RENDER
  // =======================================================================
  return (
    <div className="lp">
      {/* ---- Inline Styles ---- */}
      <style>{landingStyles}</style>

      {/* ================================================================
          1. NAVBAR
          ================================================================ */}
      <nav className={`lp-nav ${scrolled ? 'lp-nav--scrolled' : ''}`}>
        <div className="lp-nav__inner container">
          {/* Logo */}
          <Link to="/" className="lp-nav__logo">
            <span className="lp-nav__logo-icon">⚡</span>
            <span className="lp-nav__logo-text">Kflow-ai</span>
          </Link>

          {/* Desktop links */}
          <div className="lp-nav__links">
            {NAV_LINKS.map((l) => (
              <a key={l.label} href={l.href} onClick={(e) => scrollTo(e, l.href)} className="lp-nav__link">
                {l.label}
              </a>
            ))}
          </div>

          {/* Auth buttons */}
          <div className="lp-nav__actions">
            <Link to="/login" className="btn btn--ghost">Log in</Link>
            <Link to="/signup" className="btn btn--primary btn--sm">Start Free →</Link>
          </div>

          {/* Hamburger */}
          <button
            className="lp-nav__hamburger"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <span className={`lp-nav__bar ${mobileMenuOpen ? 'open' : ''}`} />
            <span className={`lp-nav__bar ${mobileMenuOpen ? 'open' : ''}`} />
            <span className={`lp-nav__bar ${mobileMenuOpen ? 'open' : ''}`} />
          </button>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              className="lp-nav__mobile"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {NAV_LINKS.map((l) => (
                <a key={l.label} href={l.href} onClick={(e) => scrollTo(e, l.href)} className="lp-nav__mobile-link">
                  {l.label}
                </a>
              ))}
              <div className="lp-nav__mobile-actions">
                <Link to="/login" className="btn btn--ghost btn--full">Log in</Link>
                <Link to="/signup" className="btn btn--primary btn--full">Start Free →</Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* ================================================================
          2. HERO
          ================================================================ */}
      <section className="lp-hero" id="hero">
        {/* Animated gradient mesh background */}
        <div className="lp-hero__bg" />

        {/* Floating decorative elements */}
        <div className="lp-hero__float lp-hero__float--1" />
        <div className="lp-hero__float lp-hero__float--2" />
        <div className="lp-hero__float lp-hero__float--3" />

        <div className="container lp-hero__inner">
          <motion.div
            className="lp-hero__badge"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            🚀 Now with GPT-5 Turbo · 2× faster generation
          </motion.div>

          <motion.h1
            className="lp-hero__title"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            Create a Week of Content{' '}
            <span className="lp-hero__title-accent">in 10 Minutes</span>
          </motion.h1>

          <motion.p
            className="lp-hero__subtitle"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
          >
            AI-powered content generation that writes blog posts, social media captions,
            newsletters, and ad copy — all in your brand voice. Stop staring at a blank screen.
          </motion.p>

          <motion.div
            className="lp-hero__ctas"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
          >
            <Link to="/signup" className="btn btn--primary btn--lg">
              Start Free — No Credit Card
            </Link>
            <a href="#demo" onClick={(e) => scrollTo(e, '#demo')} className="btn btn--secondary btn--lg">
              ▶ See How It Works
            </a>
          </motion.div>

          <motion.p
            className="lp-hero__social-proof"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.7 }}
          >
            ✦ ★★★★★ Rating · 100% Free to Get Started
          </motion.p>

          {/* 3D Glassmorphism Hero Showcase Graphic with Dynamic Floating Motion & Live AI Ticker */}
          <motion.div 
            className="lp-hero__showcase"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            {/* Dynamic Glowing Aura Background */}
            <div className="lp-hero__showcase-aura"></div>

            <motion.div 
              className="lp-hero__showcase-frame"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.02, rotateX: 2, rotateY: -2 }}
            >
              <div className="lp-hero__showcase-topbar">
                <span className="lp-hero__dot red"></span>
                <span className="lp-hero__dot yellow"></span>
                <span className="lp-hero__dot green"></span>
                <span className="lp-hero__showcase-url">kflow-ai-app.vercel.app/create</span>
                <span className="lp-hero__live-indicator">
                  <span className="lp-hero__pulse-dot"></span> LIVE ENGINE
                </span>
              </div>

              <div className="lp-hero__showcase-img-wrap">
                <img 
                  src="/hero_ai_animation.jpg" 
                  alt="Kflow-ai 3D Glassmorphism AI Content Engine" 
                  className="lp-hero__showcase-img"
                />
                <div className="lp-hero__shimmer-overlay"></div>
              </div>

              {/* Dynamic Animated Typing Status Ticker Bar */}
              <div className="lp-hero__ticker-bar">
                <span className="ticker-icon">⚡</span>
                <span className="ticker-text">
                  <strong>AI Output Stream:</strong> Generating Twitter Thread, LinkedIn Post & Instagram Reel from YouTube Video...
                </span>
              </div>

              {/* Animated Floating Badges */}
              <motion.div 
                className="lp-hero__badge-floating lp-hero__badge-floating--1"
                animate={{ y: [0, -10, 0], scale: [1, 1.03, 1] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <span className="badge-icon">▶️</span>
                <span>1 YouTube Video → 40 Social Posts</span>
              </motion.div>

              <motion.div 
                className="lp-hero__badge-floating lp-hero__badge-floating--2"
                animate={{ y: [0, 10, 0], scale: [1, 1.04, 1] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              >
                <span className="badge-icon">📄</span>
                <span>AI Co-Pilot Document Studio</span>
              </motion.div>

              <motion.div 
                className="lp-hero__badge-floating lp-hero__badge-floating--3"
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              >
                <span className="badge-icon">🎯</span>
                <span>15+ Marketing Frameworks (AIDA/PAS)</span>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ================================================================
          4. FEATURES GRID
          ================================================================ */}
      <Section className="lp-features section" id="features">
        <div className="container">
          <motion.p className="lp-section-label" variants={fadeUp}>Features</motion.p>
          <motion.h2 className="lp-section-title" variants={fadeUp} custom={1}>
            Everything You Need to <span className="text-gradient">Create at Scale</span>
          </motion.h2>
          <motion.p className="lp-section-subtitle" variants={fadeUp} custom={2}>
            A complete AI content studio — not just another ChatGPT wrapper.
          </motion.p>

          <motion.div className="lp-features__grid" variants={staggerContainer}>
            {FEATURES.map((f, i) => (
              <motion.div key={f.title} className="lp-feature-card" variants={scaleIn} custom={i}>
                <span className="lp-feature-card__icon">{f.emoji}</span>
                <h3 className="lp-feature-card__title">{f.title}</h3>
                <p className="lp-feature-card__desc">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* ================================================================
          5. HOW IT WORKS
          ================================================================ */}
      <Section className="lp-how section" id="how">
        <div className="container">
          <motion.p className="lp-section-label" variants={fadeUp}>How It Works</motion.p>
          <motion.h2 className="lp-section-title" variants={fadeUp} custom={1}>
            From Idea to Content in <span className="text-gradient">3 Simple Steps</span>
          </motion.h2>

          <div className="lp-how__steps">
            {STEPS.map((s, i) => (
              <motion.div key={s.num} className="lp-step" variants={fadeUp} custom={i + 1}>
                <div className="lp-step__num">{s.num}</div>
                <h3 className="lp-step__title">{s.title}</h3>
                <p className="lp-step__desc">{s.desc}</p>
              </motion.div>
            ))}
            {/* Connecting line */}
            <div className="lp-how__line" />
          </div>
        </div>
      </Section>

      {/* ================================================================
          6. LIVE DEMO
          ================================================================ */}
      <Section className="lp-demo section" id="demo" ref={demoRef}>
        <div className="container">
          <motion.p className="lp-section-label" variants={fadeUp}>Live Demo</motion.p>
          <motion.h2 className="lp-section-title" variants={fadeUp} custom={1}>
            See the AI <span className="text-gradient">in Action</span>
          </motion.h2>
          <motion.p className="lp-section-subtitle" variants={fadeUp} custom={2}>
            Type a topic and watch Kflow-ai generate publish-ready content instantly.
          </motion.p>

          <motion.div className="lp-demo__window" variants={fadeUp} custom={3}>
            {/* Window chrome */}
            <div className="lp-demo__chrome">
              <span className="lp-demo__dot lp-demo__dot--red" />
              <span className="lp-demo__dot lp-demo__dot--yellow" />
              <span className="lp-demo__dot lp-demo__dot--green" />
              <span className="lp-demo__chrome-title">Kflow-ai — Generator</span>
            </div>

            <div className="lp-demo__body">
              {/* Input side */}
              <div className="lp-demo__input-panel">
                <label className="lp-demo__label">Template</label>
                <div className="lp-demo__select">📝 Blog Post</div>

                <label className="lp-demo__label" style={{ marginTop: 16 }}>Topic</label>
                <input
                  className="lp-demo__input"
                  type="text"
                  placeholder="e.g. 5 strategies to grow your audience"
                  value={demoInput}
                  onChange={(e) => setDemoInput(e.target.value)}
                />

                <label className="lp-demo__label" style={{ marginTop: 16 }}>Tone</label>
                <div className="lp-demo__tone-chips">
                  <span className="lp-demo__chip lp-demo__chip--active">Professional</span>
                  <span className="lp-demo__chip">Casual</span>
                  <span className="lp-demo__chip">Witty</span>
                </div>

                <button className="btn btn--primary btn--full" style={{ marginTop: 24 }} onClick={handleDemoGenerate}>
                  ✨ Generate Content
                </button>
              </div>

              {/* Output side */}
              <div className="lp-demo__output-panel">
                <div className="lp-demo__output-header">
                  <span>Output</span>
                  <span className="lp-demo__output-badge">AI Generated</span>
                </div>
                <div className="lp-demo__output-content">
                  {demoText ? (
                    <pre className="lp-demo__output-text">{demoText}<span className="lp-demo__cursor">|</span></pre>
                  ) : (
                    <p className="lp-demo__output-placeholder">
                      Click "Generate Content" to see the AI in action ✨
                    </p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </Section>

      {/* ================================================================
          7. PRICING
          ================================================================ */}
      <Section className="lp-pricing section" id="pricing">
        <div className="container">
          <motion.p className="lp-section-label" variants={fadeUp}>Pricing</motion.p>
          <motion.h2 className="lp-section-title" variants={fadeUp} custom={1}>
            Simple, Transparent <span className="text-gradient">Pricing</span>
          </motion.h2>
          <motion.p className="lp-section-subtitle" variants={fadeUp} custom={2}>
            Start free. Upgrade when you're ready. Cancel anytime.
          </motion.p>

          {/* Billing toggle */}
          <motion.div className="lp-pricing__toggle" variants={fadeUp} custom={3}>
            <span className={!annualBilling ? 'active' : ''}>Monthly</span>
            <button
              className={`lp-pricing__switch ${annualBilling ? 'lp-pricing__switch--on' : ''}`}
              onClick={() => setAnnualBilling(!annualBilling)}
              aria-label="Toggle annual billing"
            >
              <span className="lp-pricing__switch-thumb" />
            </button>
            <span className={annualBilling ? 'active' : ''}>
              Annual <span className="lp-pricing__save-badge">Save 20%</span>
            </span>
          </motion.div>

          <motion.div className="lp-pricing__grid" variants={staggerContainer}>
            {PRICING_TIERS.map((tier, i) => (
              <motion.div
                key={tier.name}
                className={`lp-price-card ${tier.popular ? 'lp-price-card--popular' : ''}`}
                variants={scaleIn}
                custom={i}
              >
                {tier.popular && <span className="lp-price-card__popular-badge">Most Popular</span>}
                <h3 className="lp-price-card__name">{tier.name}</h3>
                <p className="lp-price-card__credits">{tier.credits}/mo</p>
                <div className="lp-price-card__price">
                  <span className="lp-price-card__dollar">$</span>
                  <span className="lp-price-card__amount">
                    {annualBilling ? tier.annual : tier.price}
                  </span>
                  <span className="lp-price-card__period">/mo</span>
                </div>
                {annualBilling && tier.price > 0 && (
                  <p className="lp-price-card__billed">
                    Billed ${tier.annual * 12}/year
                  </p>
                )}
                <ul className="lp-price-card__features">
                  {tier.features.map((f) => (
                    <li key={f}><span className="lp-price-card__check">✓</span> {f}</li>
                  ))}
                </ul>
                <Link
                  to={tier.price === 0 ? '/signup' : '/pricing'}
                  className={`btn btn--full ${tier.popular ? 'btn--primary' : 'btn--secondary'}`}
                >
                  {tier.cta}
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>



      {/* ================================================================
          9. FAQ
          ================================================================ */}
      <Section className="lp-faq section" id="faq">
        <div className="container">
          <motion.p className="lp-section-label" variants={fadeUp}>FAQ</motion.p>
          <motion.h2 className="lp-section-title" variants={fadeUp} custom={1}>
            Frequently Asked <span className="text-gradient">Questions</span>
          </motion.h2>

          <motion.div className="lp-faq__list" variants={staggerContainer}>
            {FAQ_DATA.map((faq, i) => (
              <motion.div
                key={i}
                className={`lp-faq-item ${activeFaq === i ? 'lp-faq-item--open' : ''}`}
                variants={fadeUp}
                custom={i}
              >
                <button
                  className="lp-faq-item__q"
                  onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                >
                  <span>{faq.q}</span>
                  <span className="lp-faq-item__icon">{activeFaq === i ? '−' : '+'}</span>
                </button>
                <AnimatePresence>
                  {activeFaq === i && (
                    <motion.div
                      className="lp-faq-item__a"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <p>{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* ================================================================
          10. FINAL CTA
          ================================================================ */}
      <Section className="lp-cta section" id="cta">
        <div className="container lp-cta__inner">
          <div className="lp-cta__glow" />
          <motion.h2 className="lp-cta__title" variants={fadeUp}>
            Ready to <span className="text-gradient">10× Your Content?</span>
          </motion.h2>
          <motion.p className="lp-cta__subtitle" variants={fadeUp} custom={1}>
            Join 2,000+ creators already using Kflow-ai. Start free — no credit card required.
          </motion.p>
          <motion.div variants={fadeUp} custom={2}>
            <Link to="/signup" className="btn btn--primary btn--lg">
              Start Creating for Free →
            </Link>
          </motion.div>
        </div>
      </Section>

      {/* ================================================================
          11. FOOTER
          ================================================================ */}
      <footer className="lp-footer">
        <div className="container">
          <div className="lp-footer__top">
            {/* Logo */}
            <div className="lp-footer__brand">
              <Link to="/" className="lp-nav__logo">
                <span className="lp-nav__logo-icon">⚡</span>
                <span className="lp-nav__logo-text">Kflow-ai</span>
              </Link>
              <p className="lp-footer__tagline">
                AI-powered content creation for modern creators and marketing teams.
              </p>
              {/* Social links */}
              <div className="lp-footer__social">
                {['𝕏', 'in', '▶', '📷'].map((icon, i) => (
                  <a key={i} href="#" className="lp-footer__social-link" aria-label="Social media">
                    {icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Link columns */}
            {Object.entries(FOOTER_LINKS).map(([title, links]) => (
              <div key={title} className="lp-footer__col">
                <h4 className="lp-footer__col-title">{title}</h4>
                <ul className="lp-footer__col-links">
                  {links.map((link) => (
                    <li key={link.label}>
                      {link.to ? (
                        <Link to={link.to}>{link.label}</Link>
                      ) : (
                        <a href={link.href} onClick={link.href?.startsWith('#') ? (e) => scrollTo(e, link.href) : undefined}>
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="lp-footer__bottom">
            <p>© 2025 Kflow-ai. All rights reserved.</p>
            <p>Made with ❤️ for creators everywhere.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

// ===========================================================================
// STYLES — all CSS for the landing page
// ===========================================================================
const landingStyles = `
/* ---- Global LP reset ---- */
.lp {
  min-height: 100vh;
  background: var(--bg-primary);
  color: var(--text-primary);
  overflow-x: hidden;
}

/* ---- Section typography ---- */
.lp-section-label {
  text-transform: uppercase;
  font-size: var(--text-sm);
  font-weight: 700;
  letter-spacing: 0.1em;
  background: var(--gradient-accent);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-align: center;
  margin-bottom: var(--space-4);
}

.lp-section-title {
  font-size: clamp(1.8rem, 4vw, var(--text-5xl));
  text-align: center;
  margin-bottom: var(--space-4);
  line-height: var(--leading-tight);
}

.lp-section-subtitle {
  text-align: center;
  max-width: 600px;
  margin: 0 auto var(--space-12);
  color: var(--text-secondary);
  font-size: var(--text-lg);
}

/* ================================================================
   NAVBAR
   ================================================================ */
.lp-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: var(--z-sticky);
  transition: all var(--transition-base);
  padding: var(--space-4) 0;
}

.lp-nav--scrolled {
  background: rgba(10, 10, 15, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border-subtle);
  padding: var(--space-3) 0;
}

.lp-nav__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.lp-nav__logo {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  text-decoration: none;
  color: var(--text-primary);
}

.lp-nav__logo-icon {
  font-size: 1.4rem;
}

.lp-nav__logo-text {
  font-size: var(--text-lg);
  font-weight: 800;
  background: var(--gradient-accent);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.lp-nav__links {
  display: flex;
  gap: var(--space-8);
}

.lp-nav__link {
  color: var(--text-secondary);
  font-size: var(--text-sm);
  font-weight: 500;
  text-decoration: none;
  transition: color var(--transition-fast);
  position: relative;
}

.lp-nav__link::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--gradient-primary);
  transition: width var(--transition-base);
  border-radius: 2px;
}

.lp-nav__link:hover {
  color: var(--text-primary);
}

.lp-nav__link:hover::after {
  width: 100%;
}

.lp-nav__actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.lp-nav__hamburger {
  display: none;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
}

.lp-nav__bar {
  display: block;
  width: 24px;
  height: 2px;
  background: var(--text-primary);
  border-radius: 2px;
  transition: all var(--transition-base);
}

.lp-nav__bar.open:nth-child(1) {
  transform: translateY(7px) rotate(45deg);
}
.lp-nav__bar.open:nth-child(2) {
  opacity: 0;
}
.lp-nav__bar.open:nth-child(3) {
  transform: translateY(-7px) rotate(-45deg);
}

.lp-nav__mobile {
  overflow: hidden;
  padding: var(--space-4) var(--space-6) var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  background: rgba(10, 10, 15, 0.95);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border-subtle);
}

.lp-nav__mobile-link {
  color: var(--text-secondary);
  font-size: var(--text-base);
  padding: var(--space-3) 0;
  text-decoration: none;
  border-bottom: 1px solid var(--border-subtle);
}

.lp-nav__mobile-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin-top: var(--space-4);
}

@media (max-width: 768px) {
  .lp-nav__links,
  .lp-nav__actions {
    display: none;
  }
  .lp-nav__hamburger {
    display: flex;
  }
}

/* ================================================================
   HERO
   ================================================================ */
.lp-hero {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(var(--navbar-height) + var(--space-16)) var(--space-6) var(--space-16);
  overflow: hidden;
}

.lp-hero__bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 80% 60% at 50% 40%, rgba(16, 185, 129, 0.15) 0%, transparent 60%),
    radial-gradient(ellipse 60% 50% at 70% 60%, rgba(37, 99, 235, 0.12) 0%, transparent 50%),
    radial-gradient(ellipse 40% 40% at 30% 70%, rgba(6, 182, 212, 0.08) 0%, transparent 50%);
  animation: heroGlow 8s ease-in-out infinite alternate;
  z-index: 0;
}

@keyframes heroGlow {
  0% { opacity: 0.7; transform: scale(1); }
  100% { opacity: 1; transform: scale(1.05); }
}

/* Floating decorative orbs */
.lp-hero__float {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.25;
  z-index: 0;
  animation: float 6s ease-in-out infinite;
}

.lp-hero__float--1 {
  width: 400px;
  height: 400px;
  background: var(--accent-primary);
  top: 10%;
  left: -5%;
  animation-delay: 0s;
}

.lp-hero__float--2 {
  width: 300px;
  height: 300px;
  background: var(--accent-secondary);
  bottom: 10%;
  right: -5%;
  animation-delay: -2s;
}

.lp-hero__float--3 {
  width: 200px;
  height: 200px;
  background: var(--accent-tertiary);
  top: 60%;
  left: 50%;
  animation-delay: -4s;
}

@keyframes float {
  0%, 100% { transform: translateY(0px) translateX(0px); }
  33% { transform: translateY(-20px) translateX(10px); }
  66% { transform: translateY(10px) translateX(-10px); }
}

.lp-hero__inner {
  position: relative;
  z-index: 1;
  text-align: center;
  max-width: 850px;
  margin: 0 auto;
}

.lp-hero__badge {
  display: inline-block;
  padding: var(--space-2) var(--space-5);
  background: var(--bg-glass);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  backdrop-filter: blur(10px);
  margin-bottom: var(--space-8);
}

.lp-hero__title {
  font-size: clamp(2.2rem, 6vw, var(--text-7xl));
  font-weight: 900;
  line-height: 1.1;
  margin-bottom: var(--space-6);
  letter-spacing: -0.03em;
}

.lp-hero__title-accent {
  background: var(--gradient-accent);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.lp-hero__subtitle {
  font-size: clamp(var(--text-base), 2vw, var(--text-xl));
  color: var(--text-secondary);
  line-height: var(--leading-relaxed);
  max-width: 640px;
  margin: 0 auto var(--space-10);
}

.lp-hero__ctas {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  flex-wrap: wrap;
  margin-bottom: var(--space-10);
}

.lp-hero__social-proof {
  font-size: var(--text-sm);
  color: var(--text-muted);
}

.lp-hero__social-proof strong {
  color: var(--text-primary);
}

/* ================================================================
   HERO SHOWCASE GRAPHIC (DYNAMIC)
   ================================================================ */
.lp-hero__showcase {
  margin-top: var(--space-12);
  position: relative;
  width: 100%;
  max-width: 1000px;
  margin-left: auto;
  margin-right: auto;
  z-index: 5;
  perspective: 1000px;
}

.lp-hero__showcase-aura {
  position: absolute;
  inset: -20px;
  background: radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.25), rgba(37, 99, 235, 0.2), transparent 70%);
  filter: blur(40px);
  border-radius: 30px;
  z-index: 0;
  animation: auraPulse 6s ease-in-out infinite alternate;
}

@keyframes auraPulse {
  0% { transform: scale(0.95); opacity: 0.6; }
  100% { transform: scale(1.05); opacity: 1; }
}

.lp-hero__showcase-frame {
  position: relative;
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(16, 185, 129, 0.4);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.7), 0 0 50px rgba(16, 185, 129, 0.25);
  backdrop-filter: blur(20px);
  z-index: 1;
}

.lp-hero__showcase-topbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgba(0, 0, 0, 0.6);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.lp-hero__live-indicator {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: #10b981;
  background: rgba(16, 185, 129, 0.12);
  padding: 4px 10px;
  border-radius: 12px;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.lp-hero__pulse-dot {
  width: 6px;
  height: 6px;
  background: #10b981;
  border-radius: 50%;
  animation: pulseDot 1.5s infinite;
}

@keyframes pulseDot {
  0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
  70% { transform: scale(1); box-shadow: 0 0 0 8px rgba(16, 185, 129, 0); }
  100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
}

.lp-hero__showcase-img-wrap {
  position: relative;
  overflow: hidden;
}

.lp-hero__showcase-img {
  width: 100%;
  height: auto;
  display: block;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.lp-hero__shimmer-overlay {
  position: absolute;
  top: 0;
  left: -100%;
  width: 50%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.08), transparent);
  transform: skewX(-25deg);
  animation: shimmerLight 5s infinite;
}

@keyframes shimmerLight {
  0% { left: -100%; }
  30% { left: 200%; }
  100% { left: 200%; }
}

/* Dynamic Live AI Ticker Bar */
.lp-hero__ticker-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(10, 15, 30, 0.9);
  padding: 10px 18px;
  border-top: 1px solid rgba(16, 185, 129, 0.2);
  font-size: 0.82rem;
  color: rgba(255, 255, 255, 0.85);
}

.ticker-icon {
  color: #10b981;
  font-size: 1rem;
}

.ticker-text strong {
  color: #38bdf8;
}

.lp-hero__dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
.lp-hero__dot.red { background: #ef4444; }
.lp-hero__dot.yellow { background: #f59e0b; }
.lp-hero__dot.green { background: #10b981; }

.lp-hero__showcase-url {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.5);
  margin-left: 12px;
  font-family: monospace;
}

.lp-hero__showcase-img {
  width: 100%;
  height: auto;
  display: block;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.lp-hero__showcase-frame:hover .lp-hero__showcase-img {
  transform: scale(1.02);
}

/* Floating animated pills */
.lp-hero__badge-floating {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(16, 185, 129, 0.4);
  padding: 10px 18px;
  border-radius: 30px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #ffffff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba(16, 185, 129, 0.2);
  backdrop-filter: blur(12px);
  z-index: 10;
}

.lp-hero__badge-floating--1 {
  top: 15%;
  left: -20px;
}

.lp-hero__badge-floating--2 {
  top: 45%;
  right: -20px;
}

.lp-hero__badge-floating--3 {
  bottom: 10%;
  left: 5%;
}

@media (max-width: 768px) {
  .lp-hero__badge-floating {
    display: none;
  }
}

/* ================================================================
   TRUST BAR
   ================================================================ */
.lp-trust {
  padding: var(--space-12) 0;
  border-top: 1px solid var(--border-subtle);
  border-bottom: 1px solid var(--border-subtle);
}

.lp-trust__label {
  text-align: center;
  font-size: var(--text-sm);
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: var(--space-8);
}

.lp-trust__logos {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-10);
  flex-wrap: wrap;
}

.lp-trust__logo {
  font-size: var(--text-xl);
  font-weight: 800;
  color: var(--text-muted);
  opacity: 0.4;
  letter-spacing: 0.05em;
  transition: opacity var(--transition-base);
  user-select: none;
}

.lp-trust__logo:hover {
  opacity: 0.7;
}

/* ================================================================
   FEATURES GRID
   ================================================================ */
.lp-features__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-6);
}

.lp-feature-card {
  background: var(--bg-glass);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  transition: all var(--transition-base);
  position: relative;
  overflow: hidden;
}

.lp-feature-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.05), rgba(6, 182, 212, 0.03));
  opacity: 0;
  transition: opacity var(--transition-base);
}

.lp-feature-card:hover {
  transform: translateY(-6px);
  border-color: var(--border-light);
  box-shadow: var(--shadow-lg), 0 0 40px rgba(16, 185, 129, 0.08);
}

.lp-feature-card:hover::before {
  opacity: 1;
}

.lp-feature-card__icon {
  font-size: 2.5rem;
  display: block;
  margin-bottom: var(--space-5);
  position: relative;
  z-index: 1;
}

.lp-feature-card__title {
  font-size: var(--text-xl);
  font-weight: 700;
  margin-bottom: var(--space-3);
  position: relative;
  z-index: 1;
}

.lp-feature-card__desc {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: var(--leading-relaxed);
  position: relative;
  z-index: 1;
}

@media (max-width: 1024px) {
  .lp-features__grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .lp-features__grid {
    grid-template-columns: 1fr;
  }
}

/* ================================================================
   HOW IT WORKS
   ================================================================ */
.lp-how__steps {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-8);
  position: relative;
  margin-top: var(--space-8);
}

.lp-how__line {
  display: none;
}

@media (min-width: 769px) {
  .lp-how__line {
    display: block;
    position: absolute;
    top: 40px;
    left: calc(16.67% + 30px);
    right: calc(16.67% + 30px);
    height: 2px;
    background: var(--gradient-accent);
    opacity: 0.3;
    z-index: 0;
  }
}

.lp-step {
  text-align: center;
  position: relative;
  z-index: 1;
}

.lp-step__num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border-radius: var(--radius-xl);
  background: var(--gradient-primary);
  font-size: var(--text-xl);
  font-weight: 800;
  color: white;
  margin-bottom: var(--space-6);
  box-shadow: var(--shadow-glow);
}

.lp-step__title {
  font-size: var(--text-xl);
  font-weight: 700;
  margin-bottom: var(--space-3);
}

.lp-step__desc {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  max-width: 280px;
  margin: 0 auto;
  line-height: var(--leading-relaxed);
}

@media (max-width: 768px) {
  .lp-how__steps {
    grid-template-columns: 1fr;
    gap: var(--space-10);
  }
}

/* ================================================================
   LIVE DEMO
   ================================================================ */
.lp-demo__window {
  max-width: 960px;
  margin: 0 auto;
  border-radius: var(--radius-xl);
  border: 1px solid var(--border-light);
  background: var(--bg-secondary);
  overflow: hidden;
  box-shadow: var(--shadow-xl);
}

.lp-demo__chrome {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: var(--space-4) var(--space-5);
  background: var(--bg-tertiary);
  border-bottom: 1px solid var(--border-subtle);
}

.lp-demo__dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.lp-demo__dot--red { background: #ef4444; }
.lp-demo__dot--yellow { background: #f59e0b; }
.lp-demo__dot--green { background: #10b981; }

.lp-demo__chrome-title {
  flex: 1;
  text-align: center;
  font-size: var(--text-xs);
  color: var(--text-muted);
  font-weight: 500;
}

.lp-demo__body {
  display: grid;
  grid-template-columns: 320px 1fr;
  min-height: 400px;
}

.lp-demo__input-panel {
  padding: var(--space-6);
  border-right: 1px solid var(--border-subtle);
}

.lp-demo__label {
  display: block;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: var(--space-2);
}

.lp-demo__select {
  padding: var(--space-3) var(--space-4);
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: var(--text-primary);
}

.lp-demo__input {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: var(--text-primary);
  outline: none;
  transition: all var(--transition-fast);
}

.lp-demo__input:focus {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--accent-primary-light);
}

.lp-demo__input::placeholder {
  color: var(--text-muted);
}

.lp-demo__tone-chips {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.lp-demo__chip {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.lp-demo__chip--active,
.lp-demo__chip:hover {
  background: var(--accent-primary-light);
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.lp-demo__output-panel {
  display: flex;
  flex-direction: column;
}

.lp-demo__output-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-5);
  border-bottom: 1px solid var(--border-subtle);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-secondary);
}

.lp-demo__output-badge {
  font-size: var(--text-xs);
  padding: 2px 10px;
  border-radius: var(--radius-full);
  background: var(--accent-primary-light);
  color: var(--accent-primary);
  font-weight: 600;
}

.lp-demo__output-content {
  flex: 1;
  padding: var(--space-5);
  overflow-y: auto;
  max-height: 340px;
}

.lp-demo__output-placeholder {
  color: var(--text-muted);
  font-size: var(--text-sm);
  text-align: center;
  padding-top: var(--space-16);
}

.lp-demo__output-text {
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: var(--leading-relaxed);
  white-space: pre-wrap;
  word-wrap: break-word;
  margin: 0;
}

.lp-demo__cursor {
  animation: blink 1s step-end infinite;
  color: var(--accent-primary);
  font-weight: 700;
}

@keyframes blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}

@media (max-width: 768px) {
  .lp-demo__body {
    grid-template-columns: 1fr;
  }
  .lp-demo__input-panel {
    border-right: none;
    border-bottom: 1px solid var(--border-subtle);
  }
  .lp-demo__output-content {
    min-height: 250px;
  }
}

/* ================================================================
   PRICING
   ================================================================ */
.lp-pricing__toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  margin-bottom: var(--space-12);
  font-size: var(--text-sm);
  color: var(--text-muted);
}

.lp-pricing__toggle .active {
  color: var(--text-primary);
  font-weight: 600;
}

.lp-pricing__switch {
  width: 52px;
  height: 28px;
  border-radius: var(--radius-full);
  background: var(--bg-tertiary);
  border: 1px solid var(--border-light);
  position: relative;
  cursor: pointer;
  transition: all var(--transition-base);
}

.lp-pricing__switch--on {
  background: var(--accent-primary);
  border-color: var(--accent-primary);
}

.lp-pricing__switch-thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: white;
  transition: transform var(--transition-base);
  box-shadow: var(--shadow-sm);
}

.lp-pricing__switch--on .lp-pricing__switch-thumb {
  transform: translateX(24px);
}

.lp-pricing__save-badge {
  background: var(--success-light);
  color: var(--success);
  font-size: var(--text-xs);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  font-weight: 700;
  margin-left: var(--space-1);
}

.lp-pricing__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-5);
  align-items: start;
}

.lp-price-card {
  background: var(--bg-glass);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-xl);
  padding: var(--space-8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  transition: all var(--transition-base);
  position: relative;
}

.lp-price-card:hover {
  transform: translateY(-4px);
  border-color: var(--border-light);
}

.lp-price-card--popular {
  border-color: var(--accent-primary);
  box-shadow: var(--shadow-glow);
  transform: scale(1.04);
}

.lp-price-card--popular:hover {
  transform: scale(1.04) translateY(-4px);
}

.lp-price-card__popular-badge {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--gradient-primary);
  color: white;
  font-size: var(--text-xs);
  font-weight: 700;
  padding: 4px 16px;
  border-radius: var(--radius-full);
  white-space: nowrap;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.lp-price-card__name {
  font-size: var(--text-xl);
  font-weight: 700;
  margin-bottom: var(--space-1);
}

.lp-price-card__credits {
  font-size: var(--text-sm);
  color: var(--text-muted);
  margin-bottom: var(--space-6);
}

.lp-price-card__price {
  display: flex;
  align-items: baseline;
  margin-bottom: var(--space-2);
}

.lp-price-card__dollar {
  font-size: var(--text-2xl);
  font-weight: 700;
  color: var(--text-primary);
}

.lp-price-card__amount {
  font-size: var(--text-5xl);
  font-weight: 900;
  line-height: 1;
  color: var(--text-primary);
}

.lp-price-card__period {
  font-size: var(--text-sm);
  color: var(--text-muted);
  margin-left: var(--space-1);
}

.lp-price-card__billed {
  font-size: var(--text-xs);
  color: var(--text-muted);
  margin-bottom: var(--space-4);
}

.lp-price-card__features {
  list-style: none;
  padding: 0;
  margin: var(--space-6) 0 var(--space-8);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.lp-price-card__features li {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.lp-price-card__check {
  color: var(--success);
  font-weight: 700;
  flex-shrink: 0;
}

@media (max-width: 1024px) {
  .lp-pricing__grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .lp-price-card--popular {
    transform: scale(1);
  }
  .lp-price-card--popular:hover {
    transform: translateY(-4px);
  }
}

@media (max-width: 640px) {
  .lp-pricing__grid {
    grid-template-columns: 1fr;
    max-width: 420px;
    margin: 0 auto;
  }
}

/* ================================================================
   TESTIMONIALS
   ================================================================ */
.lp-testimonials__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-6);
}

.lp-testimonial-card {
  background: var(--bg-glass);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-xl);
  padding: var(--space-8);
  backdrop-filter: blur(20px);
  transition: all var(--transition-base);
}

.lp-testimonial-card:hover {
  border-color: var(--border-light);
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.lp-testimonial-card__stars {
  color: #f59e0b;
  font-size: var(--text-lg);
  margin-bottom: var(--space-4);
  letter-spacing: 2px;
}

.lp-testimonial-card__quote {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: var(--leading-relaxed);
  margin-bottom: var(--space-6);
  font-style: italic;
}

.lp-testimonial-card__author {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.lp-testimonial-card__avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: var(--text-sm);
  flex-shrink: 0;
}

.lp-testimonial-card__name {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-primary);
}

.lp-testimonial-card__role {
  font-size: var(--text-xs);
  color: var(--text-muted);
}

@media (max-width: 1024px) {
  .lp-testimonials__grid {
    grid-template-columns: 1fr;
    max-width: 600px;
    margin: 0 auto;
  }
}

/* ================================================================
   FAQ
   ================================================================ */
.lp-faq__list {
  max-width: 720px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.lp-faq-item {
  background: var(--bg-glass);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: all var(--transition-base);
}

.lp-faq-item:hover {
  border-color: var(--border-light);
}

.lp-faq-item--open {
  border-color: var(--accent-primary);
  box-shadow: 0 0 20px rgba(16, 185, 129, 0.08);
}

.lp-faq-item__q {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-5) var(--space-6);
  font-size: var(--text-base);
  font-weight: 600;
  color: var(--text-primary);
  text-align: left;
  cursor: pointer;
  background: none;
  border: none;
}

.lp-faq-item__icon {
  font-size: var(--text-xl);
  color: var(--accent-primary);
  flex-shrink: 0;
  margin-left: var(--space-4);
}

.lp-faq-item__a {
  overflow: hidden;
}

.lp-faq-item__a p {
  padding: 0 var(--space-6) var(--space-5);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: var(--leading-relaxed);
}

/* ================================================================
   CTA
   ================================================================ */
.lp-cta__inner {
  position: relative;
  text-align: center;
  padding: var(--space-20) var(--space-6);
  border-radius: var(--radius-2xl);
  background: var(--bg-glass);
  border: 1px solid var(--border-subtle);
  backdrop-filter: blur(20px);
  overflow: hidden;
}

.lp-cta__glow {
  position: absolute;
  width: 600px;
  height: 400px;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: radial-gradient(ellipse, rgba(16, 185, 129, 0.15) 0%, rgba(37, 99, 235, 0.08) 40%, transparent 70%);
  z-index: 0;
  pointer-events: none;
}

.lp-cta__title {
  font-size: clamp(1.8rem, 4vw, var(--text-5xl));
  margin-bottom: var(--space-4);
  position: relative;
  z-index: 1;
}

.lp-cta__subtitle {
  font-size: var(--text-lg);
  color: var(--text-secondary);
  margin-bottom: var(--space-8);
  max-width: 520px;
  margin-left: auto;
  margin-right: auto;
  position: relative;
  z-index: 1;
}

.lp-cta .btn {
  position: relative;
  z-index: 1;
}

/* ================================================================
   FOOTER
   ================================================================ */
.lp-footer {
  padding: var(--space-16) 0 var(--space-8);
  border-top: 1px solid var(--border-subtle);
  background: var(--bg-secondary);
}

.lp-footer__top {
  display: grid;
  grid-template-columns: 1.5fr repeat(3, 1fr);
  gap: var(--space-10);
  margin-bottom: var(--space-12);
}

.lp-footer__tagline {
  font-size: var(--text-sm);
  color: var(--text-muted);
  margin-top: var(--space-4);
  max-width: 280px;
  line-height: var(--leading-relaxed);
}

.lp-footer__social {
  display: flex;
  gap: var(--space-3);
  margin-top: var(--space-5);
}

.lp-footer__social-link {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  background: var(--bg-glass);
  border: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--text-sm);
  color: var(--text-muted);
  text-decoration: none;
  transition: all var(--transition-fast);
}

.lp-footer__social-link:hover {
  background: var(--bg-glass-hover);
  border-color: var(--border-light);
  color: var(--text-primary);
}

.lp-footer__col-title {
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: var(--space-5);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.lp-footer__col-links {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.lp-footer__col-links a {
  font-size: var(--text-sm);
  color: var(--text-muted);
  text-decoration: none;
  transition: color var(--transition-fast);
}

.lp-footer__col-links a:hover {
  color: var(--text-primary);
}

.lp-footer__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--space-8);
  border-top: 1px solid var(--border-subtle);
}

.lp-footer__bottom p {
  font-size: var(--text-xs);
  color: var(--text-muted);
}

@media (max-width: 768px) {
  .lp-footer__top {
    grid-template-columns: 1fr 1fr;
    gap: var(--space-8);
  }
  .lp-footer__brand {
    grid-column: 1 / -1;
  }
  .lp-footer__bottom {
    flex-direction: column;
    gap: var(--space-2);
    text-align: center;
  }
}

@media (max-width: 480px) {
  .lp-footer__top {
    grid-template-columns: 1fr;
  }
}
`
