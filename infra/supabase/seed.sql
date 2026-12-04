-- Seed data for Astacut MVP
-- Sample claims for testing

-- Insert some verified claims
-- text_hash values must match packages/shared hashText(text_content)
INSERT INTO claims (text_hash, text_content, category, verified_status, confidence_score) VALUES
('0000477326e6', 'Die Erde ist eine Kugel und nicht flach', 'science', 'true', 99),
('00004c0409d4', 'Die NASA hat die Mondlandung 1969 durchgeführt', 'science', 'true', 98),
('0000651376a8', 'Impfungen verursachen Autismus', 'health', 'false', 5),
('0000149360fa', '5G-Technologie verbreitet Viren', 'technology', 'false', 3),
('00001395476b', 'Trinkwasser in Deutschland ist sicher', 'health', 'true', 95);

-- Insert sources
INSERT INTO sources (claim_id, name, url, reliability_score) 
SELECT 
    id,
    CASE 
        WHEN text_content LIKE '%Erde%' THEN 'Wikipedia'
        WHEN text_content LIKE '%NASA%' THEN 'NASA Archives'
        WHEN text_content LIKE '%Impf%' THEN 'WHO'
        WHEN text_content LIKE '%5G%' THEN 'Bundesnetzagentur'
        ELSE 'FactCheck.org'
    END,
    CASE 
        WHEN text_content LIKE '%Erde%' THEN 'https://en.wikipedia.org/wiki/Earth'
        WHEN text_content LIKE '%NASA%' THEN 'https://www.nasa.gov/mission_pages/apollo/apollo11.html'
        WHEN text_content LIKE '%Impf%' THEN 'https://www.who.int/news-room/fact-sheets/detail/vaccines-and-autism'
        ELSE 'https://www.factcheck.org'
    END,
    CASE 
        WHEN text_content LIKE '%Erde%' THEN 95
        WHEN text_content LIKE '%NASA%' THEN 98
        WHEN text_content LIKE '%Impf%' THEN 95
        WHEN text_content LIKE '%5G%' THEN 92
        ELSE 90
    END
FROM claims;

-- Insert trusted domains
INSERT INTO domains (domain, trust_score, category) VALUES
('wikipedia.org', 92, 'encyclopedia'),
('nasa.gov', 98, 'government'),
('who.int', 95, 'health'),
('factcheck.org', 90, 'fact_checking'),
('reuters.com', 93, 'news'),
('bbc.com', 91, 'news'),
('apnews.com', 92, 'news');

-- Insert untrusted patterns (for demo)
INSERT INTO domains (domain, trust_score, category) VALUES
('fake-news-site.com', 15, 'fake_news'),
('conspiracy-blog.net', 10, 'conspiracy'),
('viral-hoax.org', 8, 'hoax');
