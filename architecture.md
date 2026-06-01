# SocialSeller — Architecture & Data Model (Stage 2)

## 1. SYSTEM ARCHITECTURE

SocialSeller is designed as a secure, mobile-first Web Application leveraging Next.js App Router (combining React Server Components for highly optimized initial rendering and React Client Components for interactive dashboard items) backed by Supabase as a robust BaaS (Database, Auth, Storage, and Row-Level Security).

```mermaid
graph TD
    %% Clients & Presentation Layer
    subgraph Clients["Clients (Mobile-First Dashboard)"]
        MobileClient["Mobile/Web Browser (React Client Components)"]
    end

    %% Application Layer
    subgraph NextJS["Next.js App Router (Vercel/Hosting)"]
        RSC["React Server Components (SSR & Static Render)"]
        RouteHandlers["API Route Handlers (Secure Server-Side Backend)"]
        Middleware["Security Middleware (Session Verification)"]
    end

    %% Platform Services (Supabase)
    subgraph SupabasePlatform["Supabase Platform (BaaS)"]
        SupaAuth["Supabase Auth (JWT Validation)"]
        SupaDB[("PostgreSQL Database (Engine)")]
        SupaStorage["Supabase Storage (Product Images)"]
    end

    %% External Interfaces & APIs
    subgraph ExternalAPIs["External Services"]
        Claude["Anthropic Claude API (AI Engine)"]
        SSLCommerz["SSLCommerz Gateway (Payments)"]
        CourierAPI["Courier Systems (Mocked - Pathao/Steadfast)"]
        SocialMock["Social Chat Simulator (FB/WhatsApp Simulator)"]
    end

    %% Client and Next.js connections
    MobileClient <-->|HTTPS / JSON / WSS| RSC
    MobileClient <-->|API Requests| RouteHandlers
    RSC -->|Client Side SDK Hydration| SupaAuth

    %% Next.js to Supabase connections
    RouteHandlers -->|Supabase Node Client| SupaDB
    RouteHandlers -->|Supabase Node Client| SupaStorage
    RSC -->|Dynamic Server Fetching| SupaDB

    %% Internal Route Handler to External calls
    RouteHandlers -->|Claude SDK (Server Only)| Claude
    RouteHandlers -->|HTTPS Webhooks / POST| SSLCommerz
    RouteHandlers -->|HTTPS REST API| CourierAPI
    RouteHandlers -->|Chat Event Hydration| SocialMock

    %% Database Listeners / Triggers
    SupaDB <-->|Postgres SQL / RLS Policies| SupaAuth
```

### Request Flows:

#### (a) Request Flow: Placing an Order
```mermaid
sequenceDiagram
    autonumber
    actor Seller
    participant UI as Chat Inbox UI (Client)
    participant Route as Next.js API Route (/api/orders)
    participant DB as Supabase PostgreSQL
    participant Courier as Courier API (Steadfast/Pathao)

    Seller->>UI: Enter shipping details & click "Book Order"
    UI->>Route: POST /api/orders { seller_id, customer_details, items }
    activate Route
    Route->>DB: Check inventory availability (SELECT quantity FROM stock)
    DB-->>Route: Return stock level
    alt Stock Available
        Route->>DB: Insert Order and Order Items (Transactional write)
        Route->>DB: Decrement Inventory stock (UPDATE stock)
        Route->>Courier: Book dispatch (mocked request with inside/outside Dhaka charges)
        Courier-->>Route: Return Tracking ID and Delivery Fee
        Route->>DB: Create shipping delivery record linked to order
        Route-->>UI: 201 Created (Order confirmed + checkout link)
    else Out of Stock
        Route-->>UI: 400 Bad Request (Item out of stock)
    end
    deactivate Route
```

#### (b) Request Flow: Generating an AI Product Post
```mermaid
sequenceDiagram
    autonumber
    actor Seller
    participant UI as AI Post Assistant UI (Client)
    participant Route as Next.js API Route (/api/ai/generate-post)
    participant Claude as Anthropic Claude API

    Seller->>UI: Enter product keywords & select tone (e.g., "Cotton, Red, Price 1200 TK")
    UI->>Route: POST /api/ai/generate-post { product_id, keywords, tone }
    activate Route
    Route->>Route: Construct structured, secure system prompt (prevent injects)
    Route->>Claude: Invoke ChatCompletion (Claude API Call)
    activate Claude
    Claude-->>Route: Return JSON payload with Bilingual Post (Bangla + English)
    deactivate Claude
    Route-->>UI: Return bilingual post content to client
    deactivate Route
    UI->>Seller: Display editable post text + copy-to-clipboard
```

#### (c) Request Flow: Recording a Payment (bKash SMS Parser)
```mermaid
sequenceDiagram
    autonumber
    actor Seller
    participant UI as Payment Panel (Client)
    participant Route as Next.js API Route (/api/payments/verify-sms)
    participant DB as Supabase PostgreSQL

    Seller->>UI: Paste bKash SMS (e.g., "You have received Tk 150... TrxID 8K39SJ29")
    UI->>Route: POST /api/payments/verify-sms { sms_text, order_id }
    activate Route
    Route->>Route: Parse SMS using regex (extract transaction type, amount, TrxID)
    Route->>DB: Verify TrxID is unique (SELECT FROM payments WHERE trx_id = parsed_trx_id)
    DB-->>Route: TrxID not used yet
    Route->>DB: INSERT into payments (status: verified, amount: 15000)
    Route->>DB: UPDATE order (advance_paid_poisha = 15000, status: paid/partial)
    Route-->>UI: 200 OK (Payment successfully linked and confirmed)
    deactivate Route
```

---

## 2. DATA MODEL (FULL DATABASE SCHEMA)

### Entity-Relationship Summary

*   **Profiles & Users:** Every user has a database entry in `profiles` referencing Supabase `auth.users`. Permissions are governed by their `role` attribute.
*   **Inventory Pipeline:** A `product` has many `product_images`. A `product` matches exactly one record in `inventory_stock` which stores physical quantities.
*   **Order Pipeline:** An `order` is created by a `seller` for a `buyer` (optional client profile, defaults to manual records in `orders` via name/phone), optionally referred by a `reseller`.
*   **Order Composition:** An `order` holds multiple `order_items` representing a snapshot of purchased items and their historical unit cost.
*   **Payment & Security Pipeline:** An `order` has one-to-many payments, allowing partial advance payments (bKash/Nagad TrxIDs) and final Cash-on-Delivery collections.
*   **Shipping & Dispatch:** An `order` contains one `shipping_deliveries` record, mapping it to a target `courier` status, tracking number, and dynamic delivery cost rules.
*   **Reseller Pipeline:** A commission relationship is established in the `resellers` join table (connecting a reseller to a parent seller). When a reseller places an order on behalf of their customer, a tracking entry is stored in `reseller_orders` showing markup earnings and payout statuses.
*   **AI generation & Social Pipeline:** High-speed listings are logged under `ai_generated_posts`. A transaction-focused Unified Inbox is structured using `messages_conversations` and associated `messages`.

### Complete SQL CREATE Statements (PostgreSQL DDL)

```sql
-- SOCIALSELLER DATABASE DDL (MVP SCOPE)
-- Ensure money values are in Poisha (1 Taka = 100 Poisha)

-- 1. ENUMS CREATION
CREATE TYPE user_role AS ENUM ('seller', 'customer', 'reseller', 'admin');
CREATE TYPE order_source AS ENUM ('facebook_live', 'facebook_messenger', 'whatsapp', 'manual', 'reseller_portal');
CREATE TYPE order_status AS ENUM ('pending', 'advance_pending', 'paid', 'shipped', 'completed', 'cancelled', 'returned');
CREATE TYPE payment_status AS ENUM ('pending', 'verified', 'failed');
CREATE TYPE delivery_status AS ENUM ('booked', 'picked_up', 'in_transit', 'delivered', 'returned');
CREATE TYPE payout_status AS ENUM ('unpaid', 'paid');

-- 2. PROFILES TABLE (Linked directly to Supabase Auth UUIDs)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    role user_role NOT NULL DEFAULT 'seller',
    store_name VARCHAR(255), -- Only applicable to sellers
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. PRODUCTS TABLE
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    sku VARCHAR(100) NOT NULL,
    price_poisha INTEGER NOT NULL CHECK (price_poisha >= 0),            -- Retail price (e.g. 1200 TK = 120000 Poisha)
    reseller_price_poisha INTEGER NOT NULL CHECK (reseller_price_poisha >= 0), -- Base reseller price
    cost_price_poisha INTEGER NOT NULL CHECK (cost_price_poisha >= 0),    -- Cost price for profit margins
    status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'draft', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (seller_id, sku) -- Prevent duplicate SKUs for the same seller
);

-- 4. PRODUCT IMAGES TABLE
CREATE TABLE product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. INVENTORY STOCK TABLE
CREATE TABLE inventory_stock (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE UNIQUE,
    quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    low_stock_threshold INTEGER NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. ORDERS TABLE
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
    buyer_id UUID REFERENCES profiles(id) ON DELETE SET NULL, -- Null if customer not registered in db
    reseller_id UUID REFERENCES profiles(id) ON DELETE SET NULL, -- Null if not a reseller-sourced order
    source order_source NOT NULL DEFAULT 'manual',
    status order_status NOT NULL DEFAULT 'pending',
    
    -- Monetary totals stored in poisha
    total_price_poisha INTEGER NOT NULL CHECK (total_price_poisha >= 0),
    advance_paid_poisha INTEGER NOT NULL DEFAULT 0 CHECK (advance_paid_poisha >= 0),
    cod_amount_poisha INTEGER NOT NULL DEFAULT 0 CHECK (cod_amount_poisha >= 0),
    
    -- Shipping specific information
    shipping_name VARCHAR(255) NOT NULL,
    shipping_phone VARCHAR(20) NOT NULL,
    shipping_address TEXT NOT NULL,
    shipping_city VARCHAR(100) NOT NULL, -- inside Dhaka vs. outside Dhaka rules driven
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. ORDER ITEMS TABLE
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price_poisha INTEGER NOT NULL CHECK (price_poisha >= 0), -- Captured price at checkout
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. PAYMENTS TABLE
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    amount_poisha INTEGER NOT NULL CHECK (amount_poisha > 0),
    payment_method VARCHAR(50) NOT NULL CHECK (payment_method IN ('bkash', 'nagad', 'sslcommerz', 'cod', 'card')),
    transaction_id VARCHAR(100), -- bKash TrxID or Nagad TrxID or SSLCommerz ID
    status payment_status NOT NULL DEFAULT 'pending',
    verified_by UUID REFERENCES profiles(id) ON DELETE SET NULL, -- Seller uuid who approved
    raw_sms_payload TEXT, -- Stored parsed SMS for diagnostics
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(transaction_id) -- TrxIDs must be unique to avoid double validation
);

-- 9. COURIERS TABLE
CREATE TABLE couriers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE, -- Pathao, Steadfast, RedX, SA Paribahan
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. SHIPPING DELIVERIES TABLE
CREATE TABLE shipping_deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE UNIQUE,
    courier_id UUID NOT NULL REFERENCES couriers(id) ON DELETE RESTRICT,
    tracking_number VARCHAR(100),
    shipping_status delivery_status NOT NULL DEFAULT 'booked',
    delivery_charge_poisha INTEGER NOT NULL DEFAULT 0 CHECK (delivery_charge_poisha >= 0),
    weight_grams INTEGER NOT NULL DEFAULT 500 CHECK (weight_grams > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. MESSAGES CONVERSATIONS TABLE
CREATE TABLE messages_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    customer_phone VARCHAR(20) NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    platform VARCHAR(50) NOT NULL CHECK (platform IN ('facebook', 'whatsapp', 'in_app')),
    last_message_content TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(seller_id, customer_phone, platform)
);

-- 12. MESSAGES TABLE
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES messages_conversations(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES profiles(id) ON DELETE SET NULL, -- Null if customer or system
    sender_type VARCHAR(50) NOT NULL CHECK (sender_type IN ('seller', 'customer', 'system')),
    content TEXT NOT NULL,
    is_ai_assisted BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. RESELLERS TABLE (Join relationship setting margins)
CREATE TABLE resellers (
    id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    parent_seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    approved BOOLEAN NOT NULL DEFAULT false,
    commission_percentage INTEGER NOT NULL DEFAULT 10 CHECK (commission_percentage >= 0 AND commission_percentage <= 100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(id, parent_seller_id)
);

-- 14. RESELLER ORDERS TABLE
CREATE TABLE reseller_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE UNIQUE,
    reseller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
    markup_amount_poisha INTEGER NOT NULL DEFAULT 0 CHECK (markup_amount_poisha >= 0),
    commission_earned_poisha INTEGER NOT NULL DEFAULT 0 CHECK (commission_earned_poisha >= 0),
    payout_status payout_status NOT NULL DEFAULT 'unpaid',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. AI GENERATED POSTS TABLE
CREATE TABLE ai_generated_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    prompt_keywords TEXT NOT NULL,
    bilingual_content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. HELPER TRIGGERS FOR TIMESTAMPS UPDATE
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_timestamp_profiles BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_products BEFORE UPDATE ON products FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_orders BEFORE UPDATE ON orders FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_payments BEFORE UPDATE ON payments FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_shipping BEFORE UPDATE ON shipping_deliveries FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_conversations BEFORE UPDATE ON messages_conversations FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_reseller_orders BEFORE UPDATE ON reseller_orders FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
```

---

## 3. AUTH & SECURITY MODEL

SocialSeller utilizes **Supabase Auth** with JSON Web Tokens (JWT) for secure authentication. User attributes are securely written down inside PostgreSQL database tables, using strict **Row Level Security (RLS)**.

### User Role Authorization Mapping:
*   **Seller:** Full CRUD permissions on their own store assets (products, inventory, conversations, payments, orders).
*   **Customer:** Read-only access to products and self-sourced orders/invoices.
*   **Reseller:** Read access to the shared parent seller's product catalog; write access to orders created on behalf of their customers.
*   **Admin:** Complete platform health diagnostics, subscription configurations, and global usage analytics.

### Example Row Level Security (RLS) Policies

```sql
-- Enable Row Level Security on core sensitive tables
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- 1. ORDERS RLS POLICIES

-- Policy: A Seller can read and write all orders mapped to their own profile.
CREATE POLICY seller_manage_own_orders ON orders
    FOR ALL
    USING (auth.uid() = seller_id)
    WITH CHECK (auth.uid() = seller_id);

-- Policy: A Reseller can only view and create orders they generated themselves.
CREATE POLICY reseller_manage_booked_orders ON orders
    FOR ALL
    USING (auth.uid() = reseller_id)
    WITH CHECK (auth.uid() = reseller_id);

-- Policy: A Customer can only view their own invoice details.
CREATE POLICY customer_view_own_orders ON orders
    FOR SELECT
    USING (auth.uid() = buyer_id);


-- 2. PAYMENTS RLS POLICIES

-- Policy: A Seller can fully view and update payments linked to their orders.
CREATE POLICY seller_manage_payments ON payments
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM orders
            WHERE orders.id = payments.order_id
            AND orders.seller_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM orders
            WHERE orders.id = payments.order_id
            AND orders.seller_id = auth.uid()
        )
    );

-- Policy: A Reseller can check payment status of their self-booked orders.
CREATE POLICY reseller_view_payments ON payments
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM orders
            WHERE orders.id = payments.order_id
            AND orders.reseller_id = auth.uid()
        )
    );
```

---

## 4. INTEGRATIONS DESIGN

### 1. Anthropic Claude API Integration
*   **Server-Side Execution Only:** The Claude API is kept inside Next.js Route Handlers (`/api/ai/*`) to protect secret tokens and limit resource usage.
*   **Handling Bilingual Responses (English/Bangla):** Claude receives a strong system instruction that demands output formatted in a predictable JSON structure containing: `title`, `bangla_post`, `english_post`, and `banglish_hashtags`.

```typescript
// Example Server-Side prompt template structure inside Next.js App Router
const systemPrompt = `
  You are an expert copywriter specializing in Bangladeshi social commerce. 
  You generate engaging product captions that resonate with home buyers who purchase through Facebook Live.
  Return your output strictly as a JSON object with keys: "bangla_body", "english_body", and "banglish_call_to_action".
  Do not include markdown outside the JSON block.
  Always make descriptions sound warm and professional. Respect pricing (e.g., in BDT / Taka) and color/size specifications.
`;
```

### 2. SSLCommerz Payment Flow
*   SSLCommerz acts as the secondary payment processing provider. When a customer demands checkout via Cards, bKash, or Nagad dynamically using a checkout link, the system initializes SSLCommerz.

```mermaid
sequenceDiagram
    autonumber
    participant Cust as Customer
    participant App as Next.js Server
    participant Gateway as SSLCommerz Engine
    participant DB as Supabase DB

    Cust->>App: Clicks automated checkout link
    App->>Gateway: Initialize Session POST /gw/payment { total_amount, tran_id }
    Gateway-->>App: Return Gateway URL
    App-->>Cust: Redirect customer to SSLCommerz Secure UI
    Cust->>Gateway: Select MFS/Card & complete payment
    Gateway->>App: HTTP POST /api/payments/webhook { status: VALID, tran_id, val_id }
    activate App
    App->>Gateway: Validate transaction (IPN Check)
    Gateway-->>App: Confirmed Authentic
    App->>DB: Update order status to 'paid', insert payment 'verified'
    deactivate App
    Gateway-->>Cust: Redirect to Success landing URL
```

### 3. Courier Logistics Design (Pathao/Steadfast/RedX)
*   **MVP Scope (v1):** Handled via a beautiful dashboard layout where delivery targets (Inside Dhaka vs. Outside Dhaka) dynamically calculate rates (e.g. 60 BDT vs 120 BDT). The system produces copyable customer shipping data blocks. In the UI, a **Mock Courier Booking Trigger** simulates booking packages and returns random tracking IDs like `ST-92839283` or `PT-81928392`.
*   **API-Ready DB Structure:** The `shipping_deliveries` table holds `tracking_number` and `delivery_charge_poisha`, which will maps directly to live payloads in Future phases.

### 4. Facebook/WhatsApp Ingestion Layer
*   To bypass Facebook Graph API verification delays for home-based micro-businesses, the MVP uses a **Chat Simulator**.
*   The `messages_conversations` table structures input with a `platform` enum column supporting `facebook`, `whatsapp`, and `in_app` to categorize conversational context streams seamlessly.

---

## 5. KEY TRADE-OFF DECISIONS

### (1) Supabase BaaS vs. Express.js / Dedicated Backend Node Monolith
*   **Decision:** Build frontend and backend together on Next.js utilizing Supabase for core services.
*   **Alternative:** Spin up a separate Node.js Express API server on Heroku/Render + a separate PostgreSQL server.
*   **Reasoning:** Home-based sellers want quick system updates, and we need to minimize production server overhead. Supabase provides ready-to-use Auth, PostgreSQL database storage, and instant Row-Level Security, allowing our product team to focus heavily on bilingual UI elements and AI parsing features.

### (2) Server-Side Claude API Orchestration vs. Direct Client-Side Calls
*   **Decision:** Keep Claude SDK imports strictly within Next.js Route Handlers (`/app/api/*`).
*   **Alternative:** Run Claude SDK directly inside the React Client Components of mobile web browsers.
*   **Reasoning:** Direct client calls expose premium Claude API credentials to the customer's browser inspection tool and open the merchant up to high financial liabilities if bad actors exhaust API quotas. Server-side wrapper logic enforces authorization checks on each prompt.

### (3) Storing Money values as Integer Poisha vs. Standard Floats (Decimals)
*   **Decision:** Store all transactions, products, and dynamic logistics costs as integer Poisha (`1 Taka = 100 Poisha`).
*   **Alternative:** Use standard `FLOAT` or `DECIMAL` columns in SQL tables.
*   **Reasoning:** Float decimal rounding leads to calculations anomalies over time (e.g., `1200.00` BDT minus `150.50` advance could round to `.49999999` in memory), throwing off invoices. Storing as integer Poisha ensures math operations are absolutely accurate.

### (4) Manual Courier SMS/Data Copying in MVP vs. Automated Pathao/Steadfast API Integrations
*   **Decision:** Implement smart, dynamic calculations inside the dashboard combined with Mock booking confirmation triggers.
*   **Alternative:** Enforce hard integration with Pathao/Steadfast sandbox webhooks in version 1.
*   **Reasoning:** Small Facebook Live sellers frequently lack official trade licenses (e.g. "Trade License" required to open a merchant API account with Pathao/Steadfast). Standard mock automation gives them instant validation support, and they can copy unified address strings into standard consumer portals.

### (5) Monolithic Next.js + Supabase vs. Distributed Microservices
*   **Decision:** Deliver a clean Next.js application with a Supabase PostgreSQL database.
*   **Alternative:** Split inventory, notifications, messaging, and chat parsing into separate Docker microservices.
*   **Reasoning:** Microservices introduce operational overhead, database syncing latency, and complex setups. A monolithic Next.js repository keeps our team nimble, maximizes code sharing of TypeScript types, and makes the system simple to deploy.

---

## 6. SCALABILITY & FOLDER STRUCTURE

### Scalability Strategy:
1.  **Supabase Connection Pooling:** Enforce connection pooling (using Supabase's built-in PgBouncer/Supavisor transaction pooler) to handle spikes in traffic during Facebook Live sessions when hundreds of buyers check their links concurrently.
2.  **Strategic Database Indexes:**
    *   `CREATE INDEX idx_products_seller ON products(seller_id);` (speeds up product inventory fetches).
    *   `CREATE INDEX idx_orders_seller ON orders(seller_id);` (speeds up invoice dashboard lookups).
    *   `CREATE INDEX idx_payments_order ON payments(order_id);` (speeds up payment checks).
    *   `CREATE INDEX idx_messages_conversation ON messages(conversation_id);` (renders chats instantly).
3.  **Caching Strategy:** Utilize Next.js Server Components with structured `revalidate` intervals for products, ensuring instant page-load speeds for catalog views without hammering the database.

### Project Directory Structure:
```
/
├── app/                        # Next.js App Router root
│   ├── layout.tsx              # Root HTML wrapper
│   ├── page.tsx                # SocialSeller marketing/login landing page
│   ├── api/                    # Server-side Route Handlers (API Backend)
│   │   ├── orders/             # Order creation & booking (/api/orders)
│   │   ├── payments/           # SMS parsing & bKash checks (/api/payments/verify-sms)
│   │   ├── ai/                 # Claude API post & reply integrations
│   │   └── courier/            # Mock Pathao & Steadfast integrations
│   ├── dashboard/              # Protected Multi-tenant Panel
│   │   ├── layout.tsx          # Dashboard sidebar & top navigation
│   │   ├── page.tsx            # Main Analytics Overview (Seller home)
│   │   ├── inbox/              # Unified Messaging Inbox (Chat simulator)
│   │   ├── inventory/          # Product list, sizes, edit stock
│   │   ├── orders/             # Order table, checkout links, status
│   │   └── resellers/          # Reseller network approval, margins
│   ├── catalog/                # Customer Public Catalog View
│   └── checkout/               # Secure Customer Payment Page (SSLCommerz)
├── components/                 # Shared React UI components (Tailwind style)
│   ├── ui/                     # Premium buttons, dialog boxes, inputs
│   ├── charts/                 # Dashboard sales graph components
│   └── chat/                   # Chat bubble elements & sidebar
├── lib/                        # Third-party wrappers
│   ├── supabase/               # Supabase JS client configuration
│   └── claude/                 # Anthropic SDK client configurations
├── types/                      # Shared TypeScript interface definitions
│   └── database.types.ts       # Supabase-generated Postgres types
├── public/                     # Static media and assets
├── tailwind.config.js          # Premium style tokens
└── package.json
```

---

Stage 2 complete. Ready for Stage 3: Backend Implementation & Secure API Design.
