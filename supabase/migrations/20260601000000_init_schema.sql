-- SOCIALSELLER DATABASE INITIAL MIGRATION
-- Ensure monetary quantities are stored as poisha integers (1 Taka = 100 Poisha)

-- 1. ENUMS CREATION
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('seller', 'customer', 'reseller', 'admin');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'order_source') THEN
        CREATE TYPE order_source AS ENUM ('facebook_live', 'facebook_messenger', 'whatsapp', 'manual', 'reseller_portal');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'order_status') THEN
        CREATE TYPE order_status AS ENUM ('pending', 'advance_pending', 'paid', 'shipped', 'completed', 'cancelled', 'returned');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_status') THEN
        CREATE TYPE payment_status AS ENUM ('pending', 'verified', 'failed');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'delivery_status') THEN
        CREATE TYPE delivery_status AS ENUM ('booked', 'picked_up', 'in_transit', 'delivered', 'returned');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payout_status') THEN
        CREATE TYPE payout_status AS ENUM ('unpaid', 'paid');
    END IF;
END $$;

-- 2. PROFILES TABLE (References Auth)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    role user_role NOT NULL DEFAULT 'seller',
    store_name VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    sku VARCHAR(100) NOT NULL,
    price_poisha INTEGER NOT NULL CHECK (price_poisha >= 0),
    reseller_price_poisha INTEGER NOT NULL CHECK (reseller_price_poisha >= 0),
    cost_price_poisha INTEGER NOT NULL CHECK (cost_price_poisha >= 0),
    status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'draft', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (seller_id, sku)
);

-- 4. PRODUCT IMAGES TABLE
CREATE TABLE IF NOT EXISTS product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. INVENTORY STOCK TABLE
CREATE TABLE IF NOT EXISTS inventory_stock (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE UNIQUE,
    quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    low_stock_threshold INTEGER NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. ORDERS TABLE
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
    buyer_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    reseller_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    source order_source NOT NULL DEFAULT 'manual',
    status order_status NOT NULL DEFAULT 'pending',
    total_price_poisha INTEGER NOT NULL CHECK (total_price_poisha >= 0),
    advance_paid_poisha INTEGER NOT NULL DEFAULT 0 CHECK (advance_paid_poisha >= 0),
    cod_amount_poisha INTEGER NOT NULL DEFAULT 0 CHECK (cod_amount_poisha >= 0),
    shipping_name VARCHAR(255) NOT NULL,
    shipping_phone VARCHAR(20) NOT NULL,
    shipping_address TEXT NOT NULL,
    shipping_city VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price_poisha INTEGER NOT NULL CHECK (price_poisha >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    amount_poisha INTEGER NOT NULL CHECK (amount_poisha > 0),
    payment_method VARCHAR(50) NOT NULL CHECK (payment_method IN ('bkash', 'nagad', 'sslcommerz', 'cod', 'card')),
    transaction_id VARCHAR(100),
    status payment_status NOT NULL DEFAULT 'pending',
    verified_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    raw_sms_payload TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(transaction_id)
);

-- 9. COURIERS TABLE
CREATE TABLE IF NOT EXISTS couriers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. SHIPPING DELIVERIES TABLE
CREATE TABLE IF NOT EXISTS shipping_deliveries (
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
CREATE TABLE IF NOT EXISTS messages_conversations (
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
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES messages_conversations(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    sender_type VARCHAR(50) NOT NULL CHECK (sender_type IN ('seller', 'customer', 'system')),
    content TEXT NOT NULL,
    is_ai_assisted BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. RESELLERS TABLE
CREATE TABLE IF NOT EXISTS resellers (
    id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    parent_seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    approved BOOLEAN NOT NULL DEFAULT false,
    commission_percentage INTEGER NOT NULL DEFAULT 10 CHECK (commission_percentage >= 0 AND commission_percentage <= 100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(id, parent_seller_id)
);

-- 14. RESELLER ORDERS TABLE
CREATE TABLE IF NOT EXISTS reseller_orders (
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
CREATE TABLE IF NOT EXISTS ai_generated_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    prompt_keywords TEXT NOT NULL,
    bilingual_content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. TRIGGERS FOR TIMESTAMPS
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_timestamp_profiles ON profiles;
CREATE TRIGGER set_timestamp_profiles BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();

DROP TRIGGER IF EXISTS set_timestamp_products ON products;
CREATE TRIGGER set_timestamp_products BEFORE UPDATE ON products FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();

DROP TRIGGER IF EXISTS set_timestamp_orders ON orders;
CREATE TRIGGER set_timestamp_orders BEFORE UPDATE ON orders FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();

DROP TRIGGER IF EXISTS set_timestamp_payments ON payments;
CREATE TRIGGER set_timestamp_payments BEFORE UPDATE ON payments FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();

DROP TRIGGER IF EXISTS set_timestamp_shipping ON shipping_deliveries;
CREATE TRIGGER set_timestamp_shipping BEFORE UPDATE ON shipping_deliveries FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();

DROP TRIGGER IF EXISTS set_timestamp_conversations ON messages_conversations;
CREATE TRIGGER set_timestamp_conversations BEFORE UPDATE ON messages_conversations FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();

DROP TRIGGER IF EXISTS set_timestamp_reseller_orders ON reseller_orders;
CREATE TRIGGER set_timestamp_reseller_orders BEFORE UPDATE ON reseller_orders FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();

-- 17. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS seller_manage_own_orders ON orders;
CREATE POLICY seller_manage_own_orders ON orders
    FOR ALL USING (seller_id = auth.uid()) WITH CHECK (seller_id = auth.uid());

DROP POLICY IF EXISTS reseller_manage_booked_orders ON orders;
CREATE POLICY reseller_manage_booked_orders ON orders
    FOR ALL USING (reseller_id = auth.uid()) WITH CHECK (reseller_id = auth.uid());

DROP POLICY IF EXISTS customer_view_own_orders ON orders;
CREATE POLICY customer_view_own_orders ON orders
    FOR SELECT USING (buyer_id = auth.uid());

DROP POLICY IF EXISTS seller_manage_payments ON payments;
CREATE POLICY seller_manage_payments ON payments
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM orders
            WHERE orders.id = payments.order_id
            AND orders.seller_id = auth.uid()
        )
    ) WITH CHECK (
        EXISTS (
            SELECT 1 FROM orders
            WHERE orders.id = payments.order_id
            AND orders.seller_id = auth.uid()
        )
    );
