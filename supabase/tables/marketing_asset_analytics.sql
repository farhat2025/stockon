CREATE TABLE marketing_asset_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id UUID REFERENCES marketing_assets(id),
    download_date DATE NOT NULL,
    partner_type TEXT,
    downloads_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);