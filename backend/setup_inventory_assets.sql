-- Create the new inventory_assets table
CREATE TABLE IF NOT EXISTS inventory_assets (
    id SERIAL PRIMARY KEY,
    asset_name TEXT NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    depot TEXT NOT NULL,
    unit TEXT NOT NULL,
    critical_threshold INTEGER DEFAULT 0,
    quantity INTEGER DEFAULT 0,
    price NUMERIC(10, 2) DEFAULT 0.00,
    embedding JSONB
);
