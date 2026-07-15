import { Link } from 'react-router-dom'

export default function PrivacyPage() {
  return (
    <div className="policy-page">
      <header className="policy-header container">
        <Link to="/" className="policy-logo">
          <span className="policy-logo-icon">⚡</span>
          <span className="policy-logo-text text-gradient">ContentForge AI</span>
        </Link>
        <Link to="/" className="btn btn--secondary btn--sm">Back to Home</Link>
      </header>

      <main className="policy-main container">
        <h1 className="policy-title">Privacy Policy</h1>
        <p className="policy-meta">Last Updated: July 8, 2026</p>

        <div className="policy-content">
          <p>
            At ContentForge AI, we respect your privacy and are committed to protecting it. This Privacy Policy describes how we collect, use, process, and disclose your personal data when you use our SaaS application, website, and services.
          </p>

          <h2>1. Information We Collect</h2>
          <p>
            We collect information you provide directly to us when creating an account, upgrading your plan, or using our AI tools:
          </p>
          <ul>
            <li><strong>Account Information:</strong> Name, email address, password, and profile preferences.</li>
            <li><strong>Input Content Data:</strong> Prompts, descriptions, style guides, and other text inputs you enter into the application to generate AI content.</li>
            <li><strong>Billing Information:</strong> Payments are processed via LemonSqueezy. We do not store your credit card details on our servers; they are processed securely by our billing merchant.</li>
          </ul>

          <h2>2. How We Use Your Information</h2>
          <p>
            We use your data to provide, maintain, and optimize our services:
          </p>
          <ul>
            <li>To manage your account, authentication, and credit allocations.</li>
            <li>To execute your content generation requests by passing prompts to third-party AI APIs (such as OpenAI and Google Gemini).</li>
            <li>To send you important system updates, billing notifications, and security alerts.</li>
            <li>To analyze usage metrics and improve the user experience of our product templates.</li>
          </ul>

          <h2>3. Data Sharing and Third Parties</h2>
          <p>
            We do not sell your personal data. We share data only with service providers necessary to operate our SaaS application:
          </p>
          <ul>
            <li><strong>AI Providers:</strong> When you generate content, your prompt inputs are sent to OpenAI or Google Gemini. These providers process inputs according to their API data privacy policies (which state that API inputs are not used to train models).</li>
            <li><strong>Payments:</strong> Payment processing is handled by LemonSqueezy (Merchant of Record).</li>
            <li><strong>Database & Hosting:</strong> Data is hosted on Supabase (PostgreSQL DB) and deployed on Vercel.</li>
          </ul>

          <h2>4. Data Security</h2>
          <p>
            We implement industry-standard encryption protocols (HTTPS/SSL) for all data in transit and at rest. Row Level Security (RLS) is active on our PostgreSQL database to ensure that only you can access your generated content history and profile details.
          </p>

          <h2>5. Your Rights (GDPR & CCPA)</h2>
          <p>
            Depending on your location, you have the right to access, rectify, or delete your personal data stored on our platform. You can delete your content history directly from your dashboard or request full account deletion by emailing support@contentforge.ai.
          </p>

          <h2>6. Changes to this Policy</h2>
          <p>
            We may update this policy periodically to reflect changes in our service operations or legal requirements. We will notify you of any material changes by posting the new policy on this page and updating the date above.
          </p>

          <h2>7. Contact Us</h2>
          <p>
            If you have any questions or concerns regarding this Privacy Policy, please contact us at <strong>support@contentforge.ai</strong>.
          </p>
        </div>
      </main>

      <style>{`
        .policy-page {
          min-height: 100vh;
          background: var(--bg-primary);
          color: var(--text-primary);
          padding-bottom: var(--space-20);
        }

        .policy-header {
          height: var(--navbar-height);
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--border-subtle);
        }

        .policy-logo {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          text-decoration: none;
        }

        .policy-logo-icon {
          font-size: 1.5rem;
        }

        .policy-logo-text {
          font-size: var(--text-lg);
          font-weight: 800;
        }

        .policy-main {
          max-width: 760px;
          margin-top: var(--space-12);
        }

        .policy-title {
          font-size: var(--text-4xl);
          margin-bottom: var(--space-2);
        }

        .policy-meta {
          color: var(--text-muted);
          font-size: var(--text-sm);
          margin-bottom: var(--space-8);
        }

        .policy-content h2 {
          font-size: var(--text-lg);
          font-weight: 700;
          margin-top: var(--space-8);
          margin-bottom: var(--space-3);
          color: var(--text-primary);
        }

        .policy-content p {
          font-size: var(--text-sm);
          color: var(--text-secondary);
          line-height: var(--leading-relaxed);
          margin-bottom: var(--space-4);
        }

        .policy-content ul {
          list-style: disc;
          padding-left: var(--space-6);
          margin-bottom: var(--space-6);
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }

        .policy-content li {
          margin-bottom: var(--space-2);
          line-height: var(--leading-normal);
        }
      `}</style>
    </div>
  )
}
