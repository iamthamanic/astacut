-- Canonical social post resolution + cached link inspections

CREATE TABLE social_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    raw_url TEXT NOT NULL,
    final_url TEXT NOT NULL,
    canonical_url TEXT NOT NULL UNIQUE,
    domain TEXT NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('instagram', 'tiktok', 'x', 'youtube', 'facebook', 'unknown')),
    post_type TEXT NOT NULL CHECK (post_type IN ('post', 'reel', 'video', 'status', 'watch', 'short', 'unknown')),
    post_id TEXT,
    account_handle TEXT,
    account_resolved_via TEXT CHECK (account_resolved_via IN ('url', 'metadata') OR account_resolved_via IS NULL),
    is_social_post BOOLEAN NOT NULL DEFAULT FALSE,
    metadata_title TEXT,
    metadata_description TEXT,
    metadata_site_name TEXT,
    metadata_author TEXT,
    metadata_image_url TEXT,
    metadata_canonical_url TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE link_inspections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    social_post_id UUID REFERENCES social_posts(id) ON DELETE CASCADE,
    request_url TEXT NOT NULL,
    final_url TEXT NOT NULL,
    redirected BOOLEAN NOT NULL DEFAULT FALSE,
    fetch_succeeded BOOLEAN NOT NULL DEFAULT TRUE,
    fetch_error TEXT,
    domain TEXT NOT NULL,
    domain_score INTEGER NOT NULL CHECK (domain_score >= 0 AND domain_score <= 100),
    warning BOOLEAN NOT NULL DEFAULT FALSE,
    explanation TEXT NOT NULL,
    warnings JSONB NOT NULL DEFAULT '[]'::jsonb,
    fetched_at TIMESTAMP NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_social_posts_platform_post_id ON social_posts(platform, post_id);
CREATE INDEX idx_social_posts_account ON social_posts(platform, account_handle);
CREATE INDEX idx_link_inspections_social_post ON link_inspections(social_post_id);
CREATE INDEX idx_link_inspections_domain_score ON link_inspections(domain_score);
CREATE INDEX idx_link_inspections_expires_at ON link_inspections(expires_at);

CREATE TRIGGER update_social_posts_updated_at BEFORE UPDATE ON social_posts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
