# PostgreSQL Setup für Astacut

## Option A: PostgreSQL auf VPS (Hostinger)

### 1. PostgreSQL installieren

```bash
# Auf VPS (als root)
apt update
apt install -y postgresql postgresql-contrib

# PostgreSQL Service starten
systemctl start postgresql
systemctl enable postgresql

# Status prüfen
systemctl status postgresql
```

### 2. Datenbank und User erstellen

```bash
# Als postgres user
sudo -u postgres psql

# In psql:
CREATE DATABASE astacut;
CREATE USER astacut_user WITH ENCRYPTED PASSWORD 'DEIN_PASSWORT_HIER';
GRANT ALL PRIVILEGES ON DATABASE astacut TO astacut_user;

# Verbindung testen
\c astacut
GRANT ALL ON SCHEMA public TO astacut_user;
```

### 3. pgvector Extension (für Vektor-Suche)

```bash
# pgvector Extension installieren
apt install -y postgresql-17-pgvector

# In psql:
\c astacut
CREATE EXTENSION vector;
```

### 4. Remote Access konfigurieren (für Cloudflare Workers)

```bash
# postgresql.conf
echo "listen_addresses = '*'" >> /etc/postgresql/17/main/postgresql.conf

# pg_hba.conf (für Cloudflare Workers IP-Ranges)
echo "host    astacut    astacut_user    0.0.0.0/0    scram-sha-256" >> /etc/postgresql/17/main/pg_hba.conf

# PostgreSQL neu starten
systemctl restart postgresql
```

### 5. Firewall (Port 5432 öffnen)

```bash
# UFW
ufw allow 5432/tcp

# Oder Hostinger Firewall Panel nutzen
```

### 6. Schema erstellen

```sql
-- Mit astacut_user verbinden
psql -h localhost -U astacut_user -d astacut

-- Claims Tabelle
CREATE TABLE claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    text_hash TEXT UNIQUE NOT NULL,
    text_content TEXT NOT NULL,
    embedding VECTOR(384),
    category TEXT,
    verified_status TEXT CHECK (verified_status IN ('true', 'false', 'unknown', 'misleading')),
    confidence_score INTEGER CHECK (confidence_score >= 0 AND confidence_score <= 100),
    first_seen_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    check_count INTEGER DEFAULT 0,
    upvote_count INTEGER DEFAULT 0,
    downvote_count INTEGER DEFAULT 0
);

-- Sources Tabelle
CREATE TABLE sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id UUID REFERENCES claims(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    url TEXT,
    reliability_score INTEGER,
    published_at TIMESTAMP
);

-- Accounts Tabelle
CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    platform TEXT NOT NULL,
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

-- Post Checks Tabelle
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

-- Domains Tabelle
CREATE TABLE domains (
    domain TEXT PRIMARY KEY,
    trust_score INTEGER CHECK (trust_score >= 0 AND trust_score <= 100),
    first_seen_at TIMESTAMP DEFAULT NOW(),
    report_count INTEGER DEFAULT 0,
    category TEXT
);

-- Images Tabelle
CREATE TABLE images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phash TEXT UNIQUE NOT NULL,
    url TEXT,
    claim_id UUID REFERENCES claims(id),
    first_seen_at TIMESTAMP DEFAULT NOW(),
    source_url TEXT,
    context TEXT
);

-- Indexes
CREATE INDEX idx_claims_text_hash ON claims(text_hash);
CREATE INDEX idx_claims_status ON claims(verified_status);
CREATE INDEX idx_accounts_platform_handle ON accounts(platform, account_handle);
CREATE INDEX idx_accounts_trust_score ON accounts(trust_score);
CREATE INDEX idx_domains_trust ON domains(trust_score);

-- Vektor-Index für Ähnlichkeitssuche
CREATE INDEX idx_claims_embedding ON claims USING ivfflat (embedding vector_cosine_ops);

-- Trigger für Account Trust Score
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
```

### 7. Seed Data (Beispieldaten)

```sql
-- Claims einfügen
INSERT INTO claims (text_hash, text_content, category, verified_status, confidence_score) VALUES
('a1b2c3d4e5f6', 'Die Erde ist eine Kugel und nicht flach', 'science', 'true', 99),
('c3d4e5f6g7h8', 'Impfungen verursachen Autismus', 'health', 'false', 5),
('d4e5f6g7h8i9', '5G-Technologie verbreitet Viren', 'technology', 'false', 3);

-- Domains einfügen
INSERT INTO domains (domain, trust_score, category) VALUES
('wikipedia.org', 92, 'encyclopedia'),
('nasa.gov', 98, 'government'),
('who.int', 95, 'health'),
('factcheck.org', 90, 'fact-checking'),
('fake-news-site.com', 15, 'fake'),
('conspiracy-blog.net', 10, 'conspiracy');

-- Accounts einfügen
INSERT INTO accounts (platform, account_handle, account_name, trust_score, total_posts, false_posts, verified_posts, flagged) VALUES
('twitter', 'elonmusk', 'Elon Musk', 65, 100, 20, 65, false),
('twitter', 'realdonaldtrump', 'Donald Trump', 25, 500, 300, 100, true),
('facebook', 'conspiracy.hunter', 'Conspiracy Hunter', 10, 50, 40, 5, true);
```

---

## Verbindung von Cloudflare Workers

```typescript
// wrangler.toml
[[hyperdrive]]
binding = "HYPERDRIVE"
id = "your-hyperdrive-id"

// In Worker
import { Client } from 'pg';

export default {
  async fetch(request, env) {
    const client = new Client({
      connectionString: env.HYPERDRIVE.connectionString
    });
    
    await client.connect();
    
    const result = await client.query('SELECT * FROM claims WHERE text_hash = $1', [hash]);
    
    await client.end();
    
    return new Response(JSON.stringify(result.rows));
  }
}
```

---

## Alternative: Direkt von VPS

Falls Cloudflare Workers zu kompliziert, kann die API auch direkt auf dem VPS laufen:

```bash
# Node.js API Server auf VPS
cd /data/.openclaw/workspace/astacut
pnpm install
pnpm --filter api start  # Port 3333
```

---

## Kosten

| Komponente | Kosten |
|------------|--------|
| PostgreSQL auf VPS | 0€ (inkludiert in Hostinger) |
| pgvector Extension | 0€ |
| API Server auf VPS | 0€ |
| Cloudflare Workers | Free tier |
| **Gesamt** | **0€/Monat** |

---

## Nächste Schritte

1. [ ] PostgreSQL auf VPS installieren
2. [ ] Datenbank erstellen
3. [ ] Schema anwenden
4. [ ] Seed Data einfügen
5. [ ] Cloudflare Workers mit DB verbinden
6. [ ] API Endpunkte updaten

**Bereit zum Ausführen?**