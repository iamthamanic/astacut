import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { apiClient } from '@astacut/api';

function Popup() {
  const [pageInfo, setPageInfo] = useState({ url: '', title: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // Get current tab info
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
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
      const data = await apiClient.checkLink({ url: pageInfo.url });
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
        <div style={{ marginTop: 16, padding: 16, borderRadius: 8, border: `2px solid ${getScoreColor(result.domainScore)}`, background: '#f9fafb' }}>
          <div style={{ fontSize: 24, fontWeight: 'bold', color: getScoreColor(result.domainScore), marginBottom: 8 }}>
            {result.domainScore}%
          </div>
          <div style={{ fontSize: 14, marginBottom: 4 }}>
            <strong>{result.domain}</strong>
          </div>
          <div style={{ fontSize: 13, color: '#666' }}>
            {result.warning ? '⚠️ Warnung: Unzuverlässige Quelle' : '✅ Vertrauenswürdige Quelle'}
          </div>
          <div style={{ fontSize: 12, color: '#999', marginTop: 8, borderTop: '1px solid #e5e7eb', paddingTop: 8 }}>
            {result.explanation}
          </div>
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
