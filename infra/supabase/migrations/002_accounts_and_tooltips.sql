-- Account Rating System + Tooltips

-- Accounts table with trust rating
CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    platform TEXT NOT NULL, -- 'twitter', 'facebook', 'instagram', 'tiktok', etc.
    account_handle TEXT NOT NULL,
    account_name TEXT,
    profile_url TEXT,
    trust_score INTEGER DEFAULT 50 CHECK (trust_score >= 0 AND trust_score <= 100),
    total_posts INTEGER DEFAULT 0,
    false_posts INTEGER DEFAULT 0,
    misleading_posts INTEGER DEFAULT 0,
    verified_posts INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    flagged BOOLEAN DEFAULT FALSE,
    flag_reason TEXT,
    UNIQUE(platform, account_handle)
);

-- Post checks linked to accounts
CREATE TABLE post_checks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id UUID REFERENCES accounts(id) ON DELETE CASCADE,
    post_url TEXT,
    post_content TEXT,
    platform TEXT NOT NULL,
    check_result JSONB,
    score INTEGER,
    status TEXT CHECK (status IN ('true', 'false', 'misleading', 'unknown')),
    checked_at TIMESTAMP DEFAULT NOW()
);

-- Tooltip explanations table
CREATE TABLE tooltip_explanations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    short_explanation TEXT NOT NULL,
    detailed_explanation TEXT,
    icon TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Insert default tooltips
INSERT INTO tooltip_explanations (key, title, short_explanation, detailed_explanation, icon) VALUES
('score_verified', 'Verifiziert', 'Diese Information ist vertrauenswürdig', 'Der Score liegt bei 70-100%. Mehrere unabhängige, vertrauenswürdige Quellen bestätigen diese Information. Die Aussage entspricht den wissenschaftlichen Erkenntnissen oder offiziellen Daten.', '✅'),
('score_warning', 'Vorsicht', 'Überprüfen Sie diese Information', 'Der Score liegt bei 30-69%. Die Information ist teilweise korrekt, aber möglicherweise unvollständig oder kontextlos. Es gibt widersprüchliche Quellen.', '⚠️'),
('score_false', 'Falsch', 'Diese Information ist nicht korrekt', 'Der Score liegt bei 0-29%. Mehrere vertrauenswürdige Quellen widerlegen diese Information. Es handelt sich möglicherweise um Desinformation oder Falschmeldungen.', '🚫'),
('account_flagged', 'Markierter Account', 'Dieser Account verbreitet häufig Falschinformationen', 'Dieser Account wurde automatisch markiert, weil mehr als 50% seiner geprüften Posts als falsch oder irreführend eingestuft wurden. Seien Sie besonders kritisch.', '🚩'),
('account_trusted', 'Vertrauenswürdiger Account', 'Dieser Account hat eine gute Reputation', 'Mehr als 70% der geprüften Posts dieses Accounts wurden als verifiziert eingestuft. Die Quelle ist zuverlässig.', '⭐');

-- Indexes for performance
CREATE INDEX idx_accounts_platform_handle ON accounts(platform, account_handle);
CREATE INDEX idx_accounts_trust_score ON accounts(trust_score);
CREATE INDEX idx_accounts_flagged ON accounts(flagged);
CREATE INDEX idx_post_checks_account ON post_checks(account_id);
CREATE INDEX idx_post_checks_platform ON post_checks(platform);

-- Trigger to update account trust score
CREATE OR REPLACE FUNCTION update_account_trust_score()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE accounts 
    SET 
        total_posts = total_posts + 1,
        false_posts = CASE WHEN NEW.status = 'false' THEN false_posts + 1 ELSE false_posts END,
        misleading_posts = CASE WHEN NEW.status = 'misleading' THEN misleading_posts + 1 ELSE misleading_posts END,
        verified_posts = CASE WHEN NEW.status = 'true' THEN verified_posts + 1 ELSE verified_posts END,
        trust_score = GREATEST(0, LEAST(100, 
            50 + (verified_posts * 10) - (false_posts * 15) - (misleading_posts * 5)
        )),
        flagged = (false_posts > total_posts * 0.5 AND total_posts > 5),
        updated_at = NOW()
    WHERE id = NEW.account_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_account_stats
AFTER INSERT ON post_checks
FOR EACH ROW
EXECUTE FUNCTION update_account_trust_score();
