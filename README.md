# ⚡ KFlow.ai (ContentForge) — AI-Native Content Engine & Repurposing SaaS

> **Transform one idea into platform-tailored content across Twitter, LinkedIn, Newsletters, and Blogs in seconds.**  
> Built with modern React 19, Supabase PostgreSQL, and an intelligent multi-provider LLM streaming engine.

[![React 19](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.1-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%2015-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![OpenAI & Gemini](https://img.shields.io/badge/AI%20Engine-GPT--4%20%7C%20Gemini%20Flash-FF7043?logo=openai&logoColor=white)](https://openai.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Author: Krishna Sharma](https://img.shields.io/badge/Author-Krishna%20Sharma-cyan.svg)](https://github.com/krishnashrma123qwe-debug)

---

## 🎯 The Vision
Content creators and marketing teams spend hours manually reformatting identical ideas across different platforms with varying tone, length, and algorithm constraints. Generic chat interfaces require repetitive prompt engineering and offer no persistent brand voice, scheduled workflow, or multi-tenant database persistence.

**KFlow.ai** solves this by providing a unified, full-stack marketing operating system:
* **One-Click Multi-Platform Repurposer:** Feed an idea once; concurrently generate Twitter threads, LinkedIn thought-leadership posts, email newsletters, and blog drafts.
* **35+ Built-in Marketing Frameworks:** Out-of-the-box templates grounded in proven copywriting methodologies (**AIDA**, **PAS**, **BAB**, StoryBrand).
* **Multi-Provider Streaming Architecture:** Native, zero-latency text streaming with automated failover between **OpenAI (GPT-4)**, **Google Gemini**, and a zero-config local simulation engine.
* **Visual Content Calendar:** Interactive drag-and-drop planning board tracking content lifecycle states (`Draft`, `Scheduled`, `Published`).
* **Multi-Tenant Security & BYOK:** Supabase Row Level Security (RLS) policies paired with a Bring-Your-Own-Key model or credit-based monetization.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    User([User / Creator]) -->|HTTPS / WSS| Frontend[React 19 + Vite SPA]
    
    subgraph Client Layer
        Frontend --> UI[Framer Motion + Tailwind Glassmorphism]
        Frontend --> Editor[Live Markdown Document Editor]
        Frontend --> Calendar[Interactive Content Scheduler]
        Frontend --> Engine[AI Multi-Provider Stream Router]
    end

    subgraph AI Streaming Gateway
        Engine -->|Priority 1: BYOK / Env| OpenAI[OpenAI API GPT-4 / mini]
        Engine -->|Priority 2: Fallback| Gemini[Google Gemini Flash Lite API]
        Engine -->|Priority 3: Offline / Demo| DemoSim[Zero-Config Local Token Streamer]
    end

    subgraph Backend & Database BaaS
        Frontend -->|Auth & Data Streams| Supabase[(Supabase PostgreSQL 15)]
        Supabase --> Auth[Supabase Auth / Session Tokens]
        Supabase --> RLS[PostgreSQL Row-Level Security Policies]
        Supabase --> Triggers[Automated DB Triggers on Profile Creation]
    end

    subgraph Monetization
        Frontend --> Webhook[LemonSqueezy Subscription Sync]
        Webhook -->|Tiered Credits| Supabase
    end
```

---

## ✨ Core Features

### 1. Multi-Platform Content Repurposer
Paste a raw thought, meeting transcript, or outline. The engine automatically applies platform constraints:
* **Twitter / X:** Creates hooked threads with character-count budgeting and viral call-to-actions.
* **LinkedIn:** Formats readable paragraph spacing, hook lines, and professional industry framing.
* **Email Newsletters:** Generates subject lines, preview text, and personal, conversational bodies.
* **Long-form Blogs:** Generates structured markdown headings, introductions, and actionable steps.

### 2. Multi-Provider AI Engine with Native Streaming
Implemented a custom `ReadableStream` reader handling Server-Sent Events (SSE) for instant, typewriter-style token delivery:
```javascript
// Smart routing & fallback design pattern
if (hasOpenAIKey) {
  await streamOpenAI(prompt, onToken);
} else if (hasGeminiKey) {
  await streamGemini(prompt, onToken);
} else {
  await streamDemoSimulation(templateId, onToken); // Zero crash guarantee
}
```

### 3. Visual Content Calendar & Kanban Planner
* View drafts and scheduled items on a monthly and weekly grid.
* Filter content by channel (Twitter, LinkedIn, Blog, Email) and status (`draft`, `scheduled`, `published`).
* Live status transitions with real-time database sync via Supabase.

### 4. Interactive Markdown Editor with AI Polish Tools
* Built-in rich markdown preview.
* Quick-action context menus: **Shorten**, **Expand**, **Make Persuasive**, **Fix Grammar**, or **Add Emojis**.

---

## 🛠️ Tech Stack & Engineering Specifications

| Layer | Technologies |
| :--- | :--- |
| **Frontend Framework** | **React 19** + **Vite 8** |
| **Routing** | React Router v7 |
| **Styling & Motion** | Custom Modern Glassmorphic Design System, Framer Motion 12, Lucide Icons |
| **Analytics & Visuals** | Recharts, React Markdown |
| **Database & Auth** | **Supabase (PostgreSQL 15)**, Row Level Security (RLS), PL/pgSQL Triggers |
| **AI Inference** | OpenAI API (`gpt-4.1-mini`), Google Gemini API (`gemini-flash`), Custom Stream Decoder |
| **Payments / Billing** | LemonSqueezy Merchant-of-Record API & Webhook synchronization |

---

## 🔒 Database & Multi-Tenant Security

Data isolation is guaranteed through strict database-level **Row Level Security (RLS)** in PostgreSQL rather than error-prone application-level checks:

```sql
-- Example RLS Policy enforcing single-user ownership
ALTER TABLE public.content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only access their own content" 
ON public.content 
FOR ALL 
USING (auth.uid() = user_id);
```

Automated PostgreSQL triggers instantly provision quota credits upon signup:
* Automated user provisioning via `handle_new_user()` trigger on `auth.users`.
* Usage ledger table tracking credit consumption and token footprints.

---

## 🚀 Quickstart & Local Setup

### 1. Clone the repository
```bash
git clone https://github.com/krishnashrma123qwe-debug/contentforge.git
cd contentforge
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Add your configuration:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_OPENAI_API_KEY=your-openai-api-key # Optional: Or use BYOK in settings
VITE_GEMINI_API_KEY=your-gemini-api-key # Optional fallback
```
*(Note: If no API keys are provided, KFlow.ai automatically activates **Zero-Config Demo Mode** with simulated streaming, so you can explore the entire UI without spending credits).*

### 4. Run Development Server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 📁 Repository Structure

```
contentforge/
├── src/
│   ├── components/       # Glassmorphic UI components, Modals, Navbar, Sidebar
│   ├── lib/              # AI Engine, Supabase client, LemonSqueezy handlers
│   │   ├── ai-engine.js  # Dynamic multi-provider streaming & prompt builder
│   │   └── supabase.js   # Supabase client instantiation
│   ├── pages/            # Dashboard, ContentGenerator, RepurposePage, CalendarPage
│   ├── templates/        # 35+ marketing framework prompt definitions
│   ├── App.jsx           # React Router v7 routes configuration
│   └── index.css         # Design system & dark glassmorphic styling
├── supabase_schema.sql   # Complete PostgreSQL schema, RLS policies & triggers
├── package.json
└── vite.config.js
```

---

## 👨‍💻 Author

**Krishna Sharma**  
* B.Tech ECE with Minor in CS — RCOEM Nagpur  
* GitHub: [@krishnashrma123qwe-debug](https://github.com/krishnashrma123qwe-debug)  
* Email: [krishnashrma123qwe@gmail.com](mailto:krishnashrma123qwe@gmail.com)

---

## 📄 License
This project is licensed under the [MIT License](LICENSE).
