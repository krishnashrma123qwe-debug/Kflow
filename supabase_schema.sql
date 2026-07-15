-- =========================================================================
-- ContentForge AI — Supabase Database Schema & Security Policies
-- Copy and paste this entire script into the SQL Editor in your Supabase dashboard
-- =========================================================================

-- Clean up existing triggers, functions, and tables to allow clean re-runs
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user cascade;
drop table if exists public.usage_logs cascade;
drop table if exists public.subscriptions cascade;
drop table if exists public.templates cascade;
drop table if exists public.content cascade;
drop table if exists public.users cascade;

-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- ── 1. USERS PROFILE TABLE ──
-- Extends the default Supabase auth.users table
create table public.users (
  id uuid references auth.users on delete cascade primary key,
  email text not null unique,
  full_name text,
  avatar_url text,
  plan_tier text not null default 'free' check (plan_tier in ('free', 'starter', 'pro', 'business')),
  credits_remaining int not null default 50 check (credits_remaining >= 0),
  credits_monthly_limit int not null default 50 check (credits_monthly_limit >= 0),
  brand_voice text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.users enable row level security;

-- RLS Policies for users
create policy "Users can view their own profile" 
  on public.users for select 
  using (auth.uid() = id);

create policy "Users can update their own profile" 
  on public.users for update 
  using (auth.uid() = id);


-- ── 2. CONTENT TABLE ──
-- Stores all generated text copy and scheduled calendar items
create table public.content (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  title text not null,
  content_body text not null,
  content_type text not null, -- e.g., 'tweet', 'blog-outline', 'email'
  platform text not null default 'general', -- e.g., 'twitter', 'linkedin', 'blog'
  tone text not null default 'professional',
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published')),
  scheduled_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.content enable row level security;

-- RLS Policies for content
create policy "Users can insert their own content" 
  on public.content for insert 
  with check (auth.uid() = user_id);

create policy "Users can view their own content" 
  on public.content for select 
  using (auth.uid() = user_id);

create policy "Users can update their own content" 
  on public.content for update 
  using (auth.uid() = user_id);

create policy "Users can delete their own content" 
  on public.content for delete 
  using (auth.uid() = user_id);


-- ── 3. SAVED CUSTOM TEMPLATES TABLE ──
-- Allows premium users to save their own prompts
create table public.templates (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  name text not null,
  category text not null,
  prompt_template text not null,
  is_public boolean not null default false,
  usage_count int not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.templates enable row level security;

-- RLS Policies for templates
create policy "Users can insert their own custom templates" 
  on public.templates for insert 
  with check (auth.uid() = user_id);

create policy "Users can view their own or public templates" 
  on public.templates for select 
  using (auth.uid() = user_id or is_public = true);

create policy "Users can update their own templates" 
  on public.templates for update 
  using (auth.uid() = user_id);

create policy "Users can delete their own templates" 
  on public.templates for delete 
  using (auth.uid() = user_id);


-- ── 4. SUBSCRIPTIONS TABLE ──
-- Integrates with LemonSqueezy webhook data
create table public.subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  plan_tier text not null,
  payment_provider_id text unique, -- LemonSqueezy subscription ID
  status text not null, -- e.g., 'active', 'paused', 'cancelled', 'past_due'
  current_period_start timestamp with time zone,
  current_period_end timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.subscriptions enable row level security;

-- RLS Policies for subscriptions
create policy "Users can view their own subscriptions" 
  on public.subscriptions for select 
  using (auth.uid() = user_id);


-- ── 5. USAGE LOGS TABLE ──
-- Analytics tracking credit spending
create table public.usage_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  action_type text not null, -- e.g., 'generate_content', 'repurpose_content'
  credits_used int not null default 0,
  tokens_used int,
  ai_model text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.usage_logs enable row level security;

-- RLS Policies for logs
create policy "Users can view their own usage logs" 
  on public.usage_logs for select 
  using (auth.uid() = user_id);


-- =========================================================================
-- ── AUTOMATION TRIGGERS: PROFILE SYNCHRONIZATION ──
-- Automatically inserts a new record into public.users when a user signs up
-- =========================================================================

-- Trigger function
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, full_name, avatar_url, plan_tier, credits_remaining, credits_monthly_limit)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', 'New Creator'),
    new.raw_user_meta_data->>'avatar_url',
    'free',
    50, -- 50 free credits
    50
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger execution
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
