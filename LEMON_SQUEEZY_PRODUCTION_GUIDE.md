# 🍋 Lemon Squeezy Production Setup Guide for Kflow-ai

This guide shows you how to connect your real **Lemon Squeezy** store to accept live payments, handle recurring subscriptions, and automatically refill user credits.

---

## 1. Create Products in Lemon Squeezy

1. Log in to [lemonsqueezy.com](https://app.lemonsqueezy.com/).
2. Go to **Store → Products → Add Product**.
3. Create your 3 subscription tiers:

| Product Name | Billing | Price | Credits Refill |
|---|---|---|---|
| **Starter Plan** | Monthly ($29/mo) or Annual ($276/yr) | $29 / $276 | 500 Credits |
| **Pro Plan** | Monthly ($49/mo) or Annual ($468/yr) | $49 / $468 | 2,000 Credits |
| **Business Plan** | Monthly ($99/mo) or Annual ($948/yr) | $99 / $948 | 10,000 Credits |

4. For each product, click **Share / Checkout Link** and copy the URL (e.g. `https://kflow.lemonsqueezy.com/buy/12345-abcde`).

---

## 2. Add URLs to Environment Variables

Add these to your `.env` (locally) and **Vercel Project Settings → Environment Variables**:

```env
# Lemon Squeezy Checkout URLs
VITE_LEMONSQUEEZY_STARTER_MONTHLY_URL="https://yourstore.lemonsqueezy.com/buy/variant_starter_monthly"
VITE_LEMONSQUEEZY_STARTER_ANNUAL_URL="https://yourstore.lemonsqueezy.com/buy/variant_starter_annual"

VITE_LEMONSQUEEZY_PRO_MONTHLY_URL="https://yourstore.lemonsqueezy.com/buy/variant_pro_monthly"
VITE_LEMONSQUEEZY_PRO_ANNUAL_URL="https://yourstore.lemonsqueezy.com/buy/variant_pro_annual"

VITE_LEMONSQUEEZY_BUSINESS_MONTHLY_URL="https://yourstore.lemonsqueezy.com/buy/variant_biz_monthly"
VITE_LEMONSQUEEZY_BUSINESS_ANNUAL_URL="https://yourstore.lemonsqueezy.com/buy/variant_biz_annual"
```

---

## 3. Set Up Webhook for Auto-Refills (Production Backend)

When a customer pays, Lemon Squeezy sends a notification to your webhook endpoint to automatically update their plan and credits in your Supabase database.

1. In Lemon Squeezy Dashboard, go to **Settings → Webhooks → Add Webhook**.
2. **Callback URL**: `https://kflow-ai-app.vercel.app/api/lemon-webhook`
3. **Secret**: Enter any secure string (e.g. `kflow_webhook_secret_998811`).
4. **Events to Listen For**:
   - `subscription_created`
   - `subscription_updated`
   - `subscription_cancelled`
   - `subscription_expired`
5. Click **Save Webhook**.

6. Add the secret and your Supabase service key to **Vercel Environment Variables**:
   - `LEMONSQUEEZY_WEBHOOK_SECRET="kflow_webhook_secret_998811"`
   - `SUPABASE_SERVICE_ROLE_KEY="your_supabase_service_role_key"`

---

## 4. How It Works Live

- When a logged-in user clicks **"Choose Pro Plan"**, the frontend automatically passes `checkout[email]` and `checkout[custom][user_id]` into the Lemon Squeezy checkout.
- The user enters their credit card, Apple Pay, or PayPal.
- Lemon Squeezy charges the customer and sends the webhook to `/api/lemon-webhook`.
- The webhook automatically updates `public.users` in Supabase (`plan_tier = 'pro'`, `credits_remaining = 2000`) and logs the active subscription in `public.subscriptions`.
- The user's dashboard immediately reflects **Pro Plan** with **2,000 Credits**!
