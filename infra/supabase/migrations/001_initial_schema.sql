-- Initial schema for Astacut
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Core claims table
CREATE TABLE claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    text_hash TEXT UNIQUE NOT NULL,
    text_content TEXT NOT NULL,
    category TEXT, -- 'politics', 'health', 'science', etc.
    verified_status TEXT CHECK (verified_status IN ('true', 'false', 'unknown', 'misleading')),
    confidence_score INTEGER CHECK (confidence_score >= 0 AND confidence_score <= 100),
    first_seen_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    check_count INTEGER DEFAULT 0,
    upvote_count INTEGER DEFAULT 0,
    downvote_count INTEGER DEFAULT 0
);

-- Sources table
CREATE TABLE sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id UUID REFERENCES claims(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    url TEXT,
    reliability_score INTEGER CHECK (reliability_score >= 0 AND reliability_score <= 100),
    published_at TIMESTAMP
);

-- Images table
CREATE TABLE images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phash TEXT UNIQUE NOT NULL,
    url TEXT,
    claim_id UUID REFERENCES claims(id),
    first_seen_at TIMESTAMP DEFAULT NOW(),
    source_url TEXT,
    context TEXT,
    status TEXT CHECK (status IN ('known_fake', 'known_real', 'modified', 'unknown')) DEFAULT 'unknown'
);

-- Domains table
CREATE TABLE domains (
    domain TEXT PRIMARY KEY,
    trust_score INTEGER CHECK (trust_score >= 0 AND trust_score <= 100),
    first_seen_at TIMESTAMP DEFAULT NOW(),
    report_count INTEGER DEFAULT 0,
    category TEXT
);

-- Indexes for performance
CREATE INDEX idx_claims_text_hash ON claims (text_hash);
CREATE INDEX idx_claims_verified_status ON claims (verified_status);
CREATE INDEX idx_claims_category ON claims (category);
CREATE INDEX idx_claims_confidence ON claims (confidence_score);
CREATE INDEX idx_images_phash ON images (phash);
CREATE INDEX idx_domains_trust ON domains (trust_score);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_claims_updated_at BEFORE UPDATE ON claims
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
