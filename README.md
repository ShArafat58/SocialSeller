# 🛍️ SocialSeller

> **AI-powered social commerce platform for Bangladeshi home-based Facebook & WhatsApp sellers.**
> Manage orders, inventory, payments, shipping, resellers & AI-generated bilingual (বাংলা / English) product posts — all from one mobile-first dashboard.

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Claude AI](https://img.shields.io/badge/Claude_AI-D97757?style=for-the-badge&logo=anthropic&logoColor=white)

---

## ✨ Overview

Thousands of Bangladeshi sellers run their entire business from a Facebook page or WhatsApp — taking orders in comments and DMs, tracking stock and payments by hand, and writing every product post manually. **SocialSeller** brings all of that into one smart dashboard, with an AI assistant that writes bilingual posts and customer replies.

---

## 🚀 Features

- 📊 **Seller Dashboard** — revenue, MFS advances, low-stock alerts & active resellers at a glance
- 📦 **Inventory Management** — stock counts with low-stock warnings
- 🧾 **Order Management** — capture & track orders (pending → confirmed → shipped → delivered)
- 💰 **Payment Tracking** — bKash / Nagad / COD / card, with SMS receipt matching
- 🚚 **Shipping Coordination** — courier assignment & delivery charges (inside/outside Dhaka)
- 🤖 **AI Product Posts** — auto-generate polished বাংলা & English Facebook posts
- 💬 **AI Customer Replies** — natural, polite bilingual reply suggestions
- 👥 **Reseller Management** — assign products & track reseller margins
- 🌐 **Bilingual UI** — instant বাংলা / English toggle

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js (App Router) + React + TypeScript |
| Styling | Tailwind CSS |
| Database / Auth / Storage | Supabase (PostgreSQL) |
| AI | Anthropic Claude API |
| Payments | SSLCommerz (bKash / Nagad / COD / card) |
| Deployment | Netlify |
| Built with | Antigravity (AI coding agent) |

---

## ⚡ Getting Started

### Prerequisites
- Node.js 18+
- A free [Supabase](https://supabase.com) project
- An [Anthropic Claude API](https://console.anthropic.com) key (for AI features)

### 1. Clone
```bash
git clone https://github.com/ShArafat58/SocialSeller.git
cd SocialSeller
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
Copy `.env.example` to `.env.local` and fill in your keys:
```bash
cp .env.example .env.local
```
```env
NEXT_PUBLIC_SUPABASE_URL=https://<your-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ANTHROPIC_API_KEY=your-claude-key
```
> Use the Supabase **Project URL** (base URL only) from Project Settings → API.

### 4. Set up the database
Open **Supabase → SQL Editor**, paste the migration from the `/supabase` folder, and run it to create all tables & RLS policies.

### 5. Run the app
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) 🚀

---

## 🔑 Demo Login

| Email | Password |
|---|---|
| `demo@seller.com` | `1234` |

> Create this user in **Supabase → Authentication → Users** (Auto Confirm ✅), or click **"Instant Demo Quickstart"** on the login page.

---

## 🧠 The 5-Stage AI Prompt Workflow

This product was built using a structured 5-stage AI prompt workflow:

1. **Vision & Problem Framing** — product requirements & personas
2. **Architecture & Stack Decisions** — system design & database schema
3. **Core Build Sequence** — real, runnable code for every feature
4. **Quality, Edge Cases & Resilience** — validation, security & build verification
5. **Launch & Demo Strategy** — deployment, seed data & demo script

---

## 🗂️ Project Structure
app/          → routes & pages (dashboard, login, api)
lib/          → Supabase & Claude clients
supabase/     → SQL migrations
types/        → TypeScript types

---

## 👤 Author

**ShArafat58** · Built for the Vibe Coding Competition 🇧🇩

---

⭐ If you like this project, give it a star!
