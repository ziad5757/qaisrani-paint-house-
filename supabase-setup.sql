-- ============================================================
--  QAISRANI PAINT HOUSE - SUPABASE TABLE SETUP
--  Run this SQL in your Supabase dashboard (SQL Editor)
-- ============================================================

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    display_name TEXT,
    role TEXT NOT NULL CHECK (role IN ('manager', 'editor')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ
);

-- Insert default users (change passwords after first login!)
INSERT INTO users (username, password_hash, display_name, role) VALUES
('manager', 'manager123', 'Manager', 'manager'),
('editor', 'editor123', 'Editor', 'editor')
ON CONFLICT DO NOTHING;

-- 2. STOCK ITEMS TABLE
CREATE TABLE IF NOT EXISTS stock_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    type_id TEXT NOT NULL,          -- e.g., "breeze-interior", "q-exterior"
    color_code TEXT NOT NULL,       -- e.g., "1145", "8902"
    size_name TEXT NOT NULL,         -- e.g., "Quarter", "Gallon", "Drum"
    quantity INTEGER NOT NULL DEFAULT 0,
    purchase_price REAL DEFAULT 0,
    sale_price REAL DEFAULT 0,
    min_stock INTEGER DEFAULT 5,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ
);

-- Enable Row Level Security
ALTER TABLE stock_items ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read
CREATE POLICY "Anyone can read" ON stock_items FOR SELECT USING (true);
-- Anyone with auth token can insert/update/delete
CREATE POLICY "All can insert" ON stock_items FOR INSERT WITH CHECK (true);
CREATE POLICY "All can update" ON stock_items FOR UPDATE USING (true);
CREATE POLICY "All can delete" ON stock_items FOR DELETE USING (true);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_stock_lookup ON stock_items(type_id, color_code, size_name);

-- 3. TRANSACTIONS TABLE
CREATE TABLE IF NOT EXISTS transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    stock_item_id UUID REFERENCES stock_items(id) ON DELETE SET NULL,
    txn_type TEXT NOT NULL CHECK (txn_type IN ('in', 'out', 'sale')),
    quantity INTEGER NOT NULL,
    note TEXT,
    customer_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read" ON transactions FOR SELECT USING (true);
CREATE POLICY "All can insert" ON transactions FOR INSERT WITH CHECK (true);
CREATE INDEX IF NOT EXISTS idx_txn_stock ON transactions(stock_item_id);

-- 4. INVOICES TABLE
CREATE TABLE IF NOT EXISTS invoices (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    invoice_number TEXT UNIQUE NOT NULL,
    date DATE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT,
    customer_address TEXT,
    items JSONB NOT NULL DEFAULT '[]',
    subtotal REAL NOT NULL DEFAULT 0,
    discount REAL DEFAULT 0,
    total REAL NOT NULL DEFAULT 0,
    created_by TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read" ON invoices FOR SELECT USING (true);
CREATE POLICY "All can insert" ON invoices FOR INSERT WITH CHECK (true);
CREATE INDEX IF NOT EXISTS inv_num_idx ON invoices(invoice_number);
CREATE INDEX IF NOT EXISTS inv_date_idx ON invoices(created_at);

-- ============================================================
-- DONE! Your database is ready.
-- Now add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env
-- ============================================================
