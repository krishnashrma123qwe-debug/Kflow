# 🏁 ContentForge AI — Walkthrough & 2-Week Launch Manual

Congratulations! Your local ContentForge AI application is fully built and running. This manual explains how the code is structured, how to connect real APIs and payments, how to deploy it online for free, and how to get your first paying users in 2 weeks.

---

## 📂 Codebase Tour (Where Everything Is)

All files are located in your standalone directory: `c:\Users\HP\Desktop\contentforge\`

- **[`src/App.jsx`](file:///c:/Users/HP/Desktop/contentforge/src/App.jsx)**: Handles app routing (Landing -> Login -> Dashboard -> Creator -> Settings).
- **[`src/contexts/AuthContext.jsx`](file:///c:/Users/HP/Desktop/contentforge/src/contexts/AuthContext.jsx)**: Authentication brain. Includes a seamless "Demo Mode" fallback so the app works out-of-the-box without database configuration.
- **[`src/lib/ai-engine.js`](file:///c:/Users/HP/Desktop/contentforge/src/lib/ai-engine.js)**: The AI router. It dynamically handles text-streaming, falls back to offline demo responses if keys are missing, and routes requests to OpenAI or Gemini.
- **[`src/lib/templates.js`](file:///c:/Users/HP/Desktop/contentforge/src/lib/templates.js)**: Library containing 35+ pre-built marketing templates (tweets, blog outlines, ad scripts, emails).
- **[`src/index.css`](file:///c:/Users/HP/Desktop/contentforge/src/index.css)**: The complete design system. It contains all style rules, colors, gradients, and micro-animations.

---

## 🔑 1. Connecting Real AI API Keys

Right now, the app is running in **Demo Mode** using realistic pre-written AI responses. To make it write real content:

1. Open `contentforge/` in VS Code.
2. Create a new file named `.env` by copying `.env.example`.
3. Obtain an API key from one of these providers:
   - **OpenAI**: [platform.openai.com](https://platform.openai.com/) (Recommended: GPT-4.1-nano which costs $0.10 per 1M tokens)
   - **Google Gemini**: [aistudio.google.com](https://aistudio.google.com/) (Has a generous free tier)
4. Add your API keys to the `.env` file:
   ```env
   VITE_OPENAI_API_KEY=your_openai_key_here
   VITE_GOOGLE_AI_API_KEY=your_gemini_key_here
   ```
5. Restart your local server (`npm run dev`). The app will automatically detect the keys and start using real AI streaming!

---

## 💰 2. Setting Up Real Payments (LemonSqueezy)

LemonSqueezy is a Merchant of Record. They handle all sales tax collection and compliance automatically, making it perfect for solo founders.

1. Create a free account at [LemonSqueezy.com](https://www.lemonsqueezy.com/).
2. Go to **Store Settings -> API** and generate a new API key.
3. Go to **Products** and create your 3 plans:
   - **Starter**: $29/month
   - **Pro**: $49/month
   - **Business**: $99/month
4. In your `.env` file, add your Store ID and API key:
   ```env
   VITE_LEMONSQUEEZY_STORE_ID=your_store_id
   VITE_LEMONSQUEEZY_API_KEY=your_api_key
   ```
5. In your production database (Supabase), set up a Webhook pointing to LemonSqueezy. When a user pays, LemonSqueezy sends a notification to upgrade their `plan_tier` and credits in your database.

---

## 🌐 3. How to Deploy Online for Free (10 Minutes)

### Step 1: Deploy the Frontend (Vercel)
1. Push your code to a private GitHub repository.
2. Sign up at [Vercel.com](https://vercel.com/) (free for personal use).
3. Click **Add New -> Project** and import your GitHub repository.
4. Under **Environment Variables**, paste the keys from your `.env` file.
5. Click **Deploy**. Your app is now live on a free `vercel.app` subdomain (e.g., `contentforge.vercel.app`)!

### Step 2: Deploy the Database & Auth (Supabase)
1. Sign up at [Supabase.com](https://supabase.com/) (free tier is plenty for launch).
2. Create a new project.
3. In your Supabase dashboard, go to the SQL Editor and run the database schema defined in your implementation plan (or let Supabase auto-generate the `users`, `content`, `templates`, and `subscriptions` tables).
4. Copy your project URL and Anon Key and add them to your Vercel Environment Variables.
5. Under **Auth -> Providers**, enable Email signup and Google OAuth (optional).

---

## 📈 4. Your 14-Day Go-To-Market Playbook

To make sales in your first 30 days, do not spend money on ads. Use organic community channels.

### Phase 1: Pre-Launch Buzz (Days 1 - 7)
- **Day 1**: Buy a domain name (e.g. from Cloudflare or Namecheap for ~$10). Point it to your Vercel deployment.
- **Day 3**: Start building in public on Twitter/X and LinkedIn. Post screenshots of the calendar and generator. Explain *why* you are building it ("Staring at ChatGPT's chatbox is annoying, so I built a tool that schedules templates in one click").
- **Day 5**: Share your progress in Reddit communities (`r/SaaS`, `r/Entrepreneur`, `r/indiehackers`). Ask for feedback.
- **Day 7**: Create a Product Hunt upcoming page and collect early subscriber emails.

### Phase 2: Launch & Convert (Days 8 - 14)
- **Day 8**: Send an email to everyone who signed up on your landing page. Give them a "Beta access" discount (50% off their first month, e.g., $14.50 instead of $29).
- **Day 10**: Launch on Product Hunt. Post at 12:01 AM PT on a Tuesday or Wednesday. Engage with every comment.
- **Day 12**: Write a blog post or social thread highlighting your launch stats (e.g. "We reached 100 users on Day 1, here is what we learned").
- **Day 14**: Email all free-tier users who signed up: "Your trial credits are expiring, upgrade now with code LAUNCH50 to lock in 50% off forever."

---

## 🛡️ 5. Legal Checklist Before Launch
1. **Privacy Policy**: Link [PrivacyPage.jsx](file:///c:/Users/HP/Desktop/contentforge/src/pages/PrivacyPage.jsx) in your footer. This is required by law when collecting email addresses.
2. **Terms of Service**: Link [TermsPage.jsx](file:///c:/Users/HP/Desktop/contentforge/src/pages/TermsPage.jsx) in your signup form.
3. **Refund Policy**: Clearly state on the pricing page that you offer a 7-day refund policy *only if no credits were used* (this protects you from users generating 500 posts and then asking for their money back).
