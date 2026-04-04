import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { apiClient } from '@astacut/api';
import type { InspectedLinkResult } from '@astacut/shared';
import { getSocialPlatformLabel, getSocialPostTypeLabel } from '@astacut/shared';

interface BrowserTabInfo {
  url?: string;
  title?: string;
}

function Popup() {
  const [pageInfo, setPageInfo] = useState({ url: '', title: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<InspectedLinkResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // Get current tab info
    const chromeTabs = (globalThis as typeof globalThis & {
      chrome?: {
        tabs?: {
          query: (
            queryInfo: { active: boolean; currentWindow: boolean },
            callback: (tabs: BrowserTabInfo[]) => void
          ) => void;
        };
      };
    }).chrome?.tabs;

    if (!chromeTabs) {
      return;
    }

    chromeTabs.query({ active: true, currentWindow: true }, (tabs: BrowserTabInfo[]) => {
      const tab = tabs[0];
      if (tab) {
        setPageInfo({ url: tab.url || '', title: tab.title || '' });
      }
    });
  }, []);

  const checkCurrentPage = async () => {
    if (!pageInfo.url) return;
    
    setLoading(true);
    setError('');
    
    try {
      const data = await apiClient.inspectLink({ url: pageInfo.url });
      setResult(data);
    } catch (err) {
      setError('API nicht erreichbar. Stelle sicher, dass der Server läuft.');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return '#10B981';
    if (score >= 30) return '#F59E0B';
    return '#EF4444';
  };

  return (
    <div style={{ width: 320, padding: 16, fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ margin: '0 0 12px 0', fontSize: 20 }}>⚡ Astacut</h1>
      
      <p style={{ margin: '0 0 16px 0', color: '#666', fontSize: 14 }}>
        Faktencheck-Tool für Links
      </p>

      {pageInfo.url && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>Aktuelle Seite:</div>
          <div style={{ fontSize: 14, color: '#333', wordBreak: 'break-all' }}>
            {pageInfo.title}
          </div>
        </div>
      )}

      <button
        onClick={checkCurrentPage}
        disabled={loading}
        style={{
          width: '100%',
          padding: 12,
          background: loading ? '#ccc' : '#3B82F6',
          color: 'white',
          border: 'none',
          borderRadius: 8,
          cursor: loading ? 'not-allowed' : 'pointer',
          fontSize: 14,
          fontWeight: 600
        }}
      >
        {loading ? 'Prüfe...' : 'Seite prüfen'}
      </button>

      {error && (
        <div style={{ marginTop: 12, padding: 12, background: '#FEE2E2', borderRadius: 8, color: '#DC2626', fontSize: 13 }}>
          {error}
        </div>
      )}

      {result && !loading && (
        <div style={{ marginTop: 16, padding: 16, borderRadius: 8, border: `2px solid ${getScoreColor(result.trustCheck.domainScore)}`, background: '#f9fafb' }}>
          <div style={{ fontSize: 24, fontWeight: 'bold', color: getScoreColor(result.trustCheck.domainScore), marginBottom: 8 }}>
            {result.trustCheck.domainScore}%
          </div>
          <div style={{ fontSize: 14, marginBottom: 4 }}>
            <strong>{result.trustCheck.domain}</strong>
          </div>
          <div style={{ fontSize: 13, color: '#666' }}>
            {result.trustCheck.warning ? '⚠️ Warnung: Unzuverlässige Quelle' : '✅ Vertrauenswürdige Quelle'}
          </div>
          <div style={{ marginTop: 8, display: 'inline-flex', padding: '6px 10px', borderRadius: 999, background: result.cacheStatus === 'hit' ? '#DCFCE7' : '#DBEAFE', fontSize: 12, fontWeight: 700, color: '#1F2937' }}>
            {result.cacheStatus === 'hit' ? 'Cache-Treffer' : 'Frisch analysiert'}
          </div>
          <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #e5e7eb', fontSize: 13, color: '#374151' }}>
            <div><strong>Plattform:</strong> {getSocialPlatformLabel(result.resolution.platform)}</div>
            <div><strong>Typ:</strong> {getSocialPostTypeLabel(result.resolution.postType)}</div>
            <div><strong>Post-ID:</strong> {result.resolution.postId || 'Nicht erkannt'}</div>
            <div><strong>Account:</strong> {result.resolution.accountHandle || 'Noch offen'}</div>
            {result.redirected && <div><strong>Redirect:</strong> Finale URL aufgelöst</div>}
            {result.metadata?.title && <div><strong>Titel:</strong> {result.metadata.title}</div>}
            {result.metadata?.author && <div><strong>Autor:</strong> {result.metadata.author}</div>}
          </div>
          <div style={{ fontSize: 12, color: '#999', marginTop: 8, wordBreak: 'break-all' }}>
            {result.resolution.canonicalUrl}
          </div>
          <div style={{ fontSize: 12, color: '#999', marginTop: 8, borderTop: '1px solid #e5e7eb', paddingTop: 8 }}>
            {result.trustCheck.explanation}
          </div>
          {result.fetchError && (
            <div style={{ marginTop: 8, padding: 12, background: '#FEE2E2', borderRadius: 8, color: '#991B1B', fontSize: 12 }}>
              {result.fetchError}
            </div>
          )}
          {result.resolution.warnings.length > 0 && (
            <div style={{ marginTop: 8, padding: 12, background: '#FEF3C7', borderRadius: 8, color: '#92400E', fontSize: 12 }}>
              {result.resolution.warnings.map((warning: string) => (
                <div key={warning}>{warning}</div>
              ))}
            </div>
          )}
        </div>
      )}

      <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #e5e7eb', fontSize: 12, color: '#999' }}>
        Überfahre Links auf Seiten, um Warnungen zu sehen
      </div>
    </div>
  );
}

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <Popup />
    </React.StrictMode>
  );
}
