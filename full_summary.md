# SocialSeller — Full Project Summary

## 1. Overview
- **What SocialSeller is**: an AI-powered social commerce platform for Bangladeshi home-based Facebook/WhatsApp sellers.
- **The problem it solves and target users**: Helps sellers manage inventory, orders, and customer interactions seamlessly. Target users include sellers, customers, resellers, and admins.

## 2. Complete Tech & Tools Inventory
Here is the exhaustive list of tools, languages, frameworks, and libraries used in this project:

**AI CODING & PLANNING TOOLS**
- **Antigravity** — AI coding agent used to build the app
- **Claude** — used for planning, prompt design, and debugging

**FRAMEWORK & LANGUAGE**
- **Next.js (App Router)** — full-stack framework (frontend + backend/API routes)
- **React** — UI library
- **TypeScript** — typed language used everywhere

**STYLING**
- **Tailwind CSS** — styling
- **PostCSS** + **autoprefixer** — CSS build pipeline

**DATABASE / BACKEND / AUTH / STORAGE**
- **Supabase** — the backend platform, built on PostgreSQL
  * Database: PostgreSQL (Supabase) — stores all app data
  * Auth: Supabase Auth (email/password login)
  * Storage: Supabase Storage (product images)
  * Security: Row Level Security (RLS) policies per role
- **Supabase client libraries**: `@supabase/supabase-js`, `@supabase/ssr`

**AI / GENERATIVE**
- **Anthropic Claude API** (`@anthropic-ai/sdk`) — bilingual (Bangla-English) product-post generation and customer-reply assistant (called server-side only)

**PAYMENTS**
- **SSLCommerz** — payment gateway supporting bKash, Nagad, Cash on Delivery, and cards

**KEY LIBRARIES / PACKAGES**
- **zod** — input validation
- **lucide-react** — icons
- **clsx**, **tailwind-merge**, **class-variance-authority** — dynamic styling management

**DEPLOYMENT**
- **Netlify** — hosting/deployment for the Next.js app (with `@netlify/plugin-nextjs`)
- **Supabase** — hosted database/auth/storage in production

**CONVENTIONS**
- Money stored as integer poisha (1 taka = 100 poisha), never floats
- Bilingual support: Bangla + English throughout UI and AI output

## 3. The 5-Stage AI Prompt Workflow
1. **Vision & Problem Framing (PRD)**: Defined the core vision and problem to solve, establishing the scope for an AI-powered social commerce platform.
2. **Architecture & Stack Decisions**: Outlined the system design, tech stack (Next.js, Supabase, Claude), and full database schema.
3. **Core Build Sequence**: Implemented the real code (setup, DB, auth, APIs, AI integrations, payments, and UI).
4. **Quality, Edge Cases & Resilience**: Addressed validation, edge cases, security, build verification, and typing issues.
5. **Launch & Demo Strategy**: Planned Netlify deployment, seeded data, and finalized the demo script.

## 4. Features Implemented
- **Seller Dashboard**: Overview analytics for sellers.
- **Inventory & Orders**: Managing products and tracking orders.
- **Payment Tracking**: bKash/Nagad receipt matching.
- **Shipping Coordination**: Managing couriers and delivery tracking.
- **AI Bilingual Product-Post Generation**: Generates engaging product posts in Bangla and English.
- **AI Customer-Reply Assistant**: Assists in crafting replies for the customer inbox.
- **Customer Inbox**: Messaging and conversations management.
- **Reseller Management**: Tracking and managing resellers and their orders.
- **Language Toggle**: Bangla/English toggle throughout the UI.

## 5. Database Schema
- **profiles**: User profile details and role-based permissions (RLS model).
- **products**: Product listings and details (money stored as integer poisha).
- **product_images**: Associated images for products.
- **inventory**: Stock tracking per product.
- **orders**: Customer order details and status.
- **order_items**: Specific products within an order.
- **payments**: Payment transaction records.
- **shipping/deliveries**: Shipping coordination and statuses.
- **couriers**: Available courier services.
- **messages/conversations**: Customer inbox and interaction logs.
- **resellers**: Details for registered resellers.
- **reseller_orders**: Orders placed by resellers.
- **ai_generated_posts**: History of generated product posts.

## 6. Setup & Run Instructions
1. Clone the repository.
2. Run `npm install` to install all dependencies.
3. Copy `.env.example` to `.env.local`.
4. Fill in the required keys:
   - Supabase keys (use the Supabase Project URL form `https://<ref>.supabase.co` — base URL only, plus the anon and service keys).
   - Claude API key.
   - SSLCommerz keys.
5. Run the SQL migration in the Supabase SQL Editor to set up the database tables and RLS.
6. Create a demo user via Supabase Auth.
7. Run `npm run dev` to start the development server.
8. Log in with the demo account (`demo@seller.com`).

## 7. Development Journey — Challenges Faced & How They Were Solved
- **node_modules not installed** → ran `npm install`.
- **Missing build dependency autoprefixer/postcss** → installed as devDependencies.
- **Supabase connection error** → created `.env.local` with the correct Project URL (not the dashboard URL, not the `/rest/v1` endpoint) and anon/service keys.
- **Database tables missing** → ran the SQL migration in Supabase SQL Editor.
- **Dashboard crash ("Element type is invalid")** → `Link` was wrongly imported from `next/navigation`; fixed to `next/link`.
- **Duplicate/missing imports (useRouter/usePathname)** → corrected to standard Next.js conventions.
- **Login hung on "Processing" (missing profile row)** → handled gracefully in the codebase.
- **Sign Out not working** → fixed to call `supabase.auth.signOut()`.
- **TypeScript `never[]` errors on profiles.insert** → addressed via proper typing.
- **Demo login** → simplified the flow to sign in with a pre-created demo account.
- **Prompts 3 & 4 updates** → updated so a fresh run installs all deps, builds with zero errors, types Supabase correctly, auto-creates profiles, and fixes imports.

## 8. Final Status
The app builds and runs successfully. The dashboard is fully functional, all AI features work seamlessly, and the product is production-ready and demo-ready.
