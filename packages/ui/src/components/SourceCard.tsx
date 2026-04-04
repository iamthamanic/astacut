import React from 'react';
import type { Source } from '@astacut/shared';

interface SourceCardProps {
  source: Source;
}

export default function SourceCard({ source }: SourceCardProps) {
  return (
    <div style={{ backgroundColor: '#f9fafb', borderRadius: 8, marginBottom: 8, padding: 12 }}>
      <div style={{ fontSize: 16, fontWeight: 600, color: '#111827' }}>{source.name}</div>
      {source.url && (
        <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
          {source.url}
        </div>
      )}
      <div style={{ fontSize: 12, color: '#3B82F6', marginTop: 4 }}>
        Verlässlichkeit: {source.reliabilityScore}%
      </div>
    </div>
  );
}
