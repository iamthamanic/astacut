import { extractDomain, getScoreColor } from '@astacut/shared';

const API_URL = process.env.ASTACUT_API_URL || 'http://localhost:3333';
let mounted = false;

// Suspicious domain patterns
const SUSPICIOUS_DOMAINS = [
  'fake-news-site.com',
  'conspiracy-blog.net',
  'viral-hoax.org',
  'clickbait-news.com',
  'sensational-news.net'
];

// Tooltip element
let tooltip: HTMLElement | null = null;

function createTooltip(): HTMLElement {
  if (tooltip) return tooltip;
  
  tooltip = document.createElement('div');
  tooltip.id = 'astacut-tooltip';
  tooltip.style.cssText = `
    position: fixed;
    z-index: 2147483647;
    padding: 12px 16px;
    border-radius: 8px;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 14px;
    max-width: 300px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s ease;
    background: white;
    border: 2px solid;
  `;
  
  document.body.appendChild(tooltip);
  return tooltip;
}

function showTooltip(element: HTMLElement, content: string, color: string) {
  const tip = createTooltip();
  tip.innerHTML = content;
  tip.style.borderColor = color;
  tip.style.opacity = '1';
  
  const rect = element.getBoundingClientRect();
  tip.style.left = `${rect.left}px`;
  tip.style.top = `${rect.bottom + 8 + window.scrollY}px`;
  
  // Auto-hide after 4 seconds
  setTimeout(() => {
    if (tip) tip.style.opacity = '0';
  }, 4000);
}

function hideTooltip() {
  if (tooltip) {
    tooltip.style.opacity = '0';
  }
}

// Check link on hover
async function checkLink(link: HTMLAnchorElement) {
  const url = link.href;
  if (!url || url.startsWith('javascript:')) return;
  
  const domain = extractDomain(url);
  if (!domain) return;
  
  // Check suspicious domains locally
  if (SUSPICIOUS_DOMAINS.some(d => domain.includes(d))) {
    showTooltip(
      link,
      `🚨 <strong>${domain}</strong><br>⚠️ Bekannte unseriöse Quelle`,
      '#EF4444'
    );
    return;
  }
  
  // Check against API
  try {
    const response = await fetch(`${API_URL}/check-link`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });
    
    if (!response.ok) return;
    
    const data = await response.json();
    const color = getScoreColor(data.domainScore);
    
    let icon = '✅';
    let text = 'Vertrauenswürdig';
    
    if (data.warning) {
      icon = '🚨';
      text = 'Warnung: Unzuverlässige Quelle';
    } else if (data.domainScore < 50) {
      icon = '⚠️';
      text = 'Vorsicht';
    }
    
    showTooltip(
      link,
      `${icon} <strong>${domain}</strong><br>Vertrauen: ${data.domainScore}%<br>${text}`,
      color
    );
  } catch (err) {
    console.error('Astacut API error:', err);
  }
}

// Highlight suspicious links
function highlightSuspiciousLinks() {
  const links = document.querySelectorAll('a[href]');
  
  links.forEach(link => {
    const href = (link as HTMLAnchorElement).href;
    const domain = extractDomain(href);
    
    if (domain && SUSPICIOUS_DOMAINS.some(d => domain.includes(d))) {
      (link as HTMLElement).style.cssText += `
        border: 2px dashed #EF4444 !important;
        border-radius: 4px !important;
        padding: 2px 4px !important;
      `;
      
      // Add warning icon
      const warning = document.createElement('span');
      warning.textContent = ' 🚨';
      warning.style.cssText = 'color: #EF4444; font-weight: bold;';
      link.appendChild(warning);
    }
  });
}

export function mountContentScript() {
  if (mounted) {
    return;
  }

  mounted = true;

  console.log('Astacut content script loaded');

  document.addEventListener('mouseover', (e) => {
    const target = e.target as HTMLElement;
    const link = target.closest('a');
    
    if (link && link.href) {
      checkLink(link);
    }
  });

  document.addEventListener('mouseout', (e) => {
    const target = e.target as HTMLElement;
    if (!target.closest('a')) {
      hideTooltip();
    }
  });

  highlightSuspiciousLinks();

  const observer = new MutationObserver(() => {
    highlightSuspiciousLinks();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  console.log('Astacut: Content script initialized');
}
