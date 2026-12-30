# IRONCORE FITNESS — Gym Management & WhatsApp Automation System

Production-ready Next.js + TypeScript + Tailwind CSS + Supabase + WhatsApp Business Cloud API platform.

## 1. Environment Setup

Copy `.env.example` to `.env.local` and fill in your credentials:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `WHATSAPP_ACCESS_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`
- `WHATSAPP_VERIFY_TOKEN`
- `CRON_SECRET`

> **Demo Mode:** If Supabase or WhatsApp credentials are not configured yet, the app automatically runs in a clearly labeled **Demo Mode** so you can explore the Admin, Trainer, and Member portals immediately.

## 2. Supabase Database Setup

Run the SQL migrations in order inside the Supabase SQL Editor:
1. `supabase/migrations/001_schema.sql` — 15 normalized tables, triggers, indexes, member ID sequence (`ICF-1001+`).
2. `supabase/migrations/002_rls.sql` — Row Level Security policies for Admin, Trainer, and Member + storage buckets (`avatars`, `meal-photos`, `upi-qr`).
3. `supabase/migrations/003_seed_defaults.sql` — Default `gym_settings`, `automation_settings`, `whatsapp_templates`, and `auth.users` profile trigger.

## 3. WhatsApp Business Cloud API Webhook

Configure your Meta App webhook URL to:
`https://your-domain.vercel.app/api/whatsapp/webhook`

- Verify Token: must match `WHATSAPP_VERIFY_TOKEN`
- Subscribe to `messages` field to receive member breakfast, lunch, and dinner food photos directly into Supabase Storage.

## 4. Vercel Deployment

Push to GitHub and import into Vercel. `vercel.json` schedules `/api/cron/automations` in UTC aligned with `Asia/Kolkata` (IST).
