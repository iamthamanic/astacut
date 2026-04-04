import React from 'react';
import { getScoreColor, getScoreEmoji } from '@astacut/shared';

interface TrustIndicatorProps {
  score: number;
  showEmoji?: boolean;
}

export default function TrustIndicator({ score, showEmoji = true }: TrustIndicatorProps) {
  const color = getScoreColor(score);
  const emoji = getScoreEmoji(score);
  
  const label = score > 70 ? 'Vertrauenswürdig' : score > 30 ? 'Vorsicht' : 'Nicht vertrauenswürdig';
  
  return (
    <div style={{ display: 'flex', alignItems: 'center', padding: '6px 12px', borderRadius: '16px', backgroundColor: color + '15' }}>
      {showEmoji && <span style={{ fontSize: '16px', marginRight: '6px' }}>{emoji}</span>}
      <span style={{ fontSize: '14px', fontWeight: 600, color }}>
        {label}
      </span>
    </div>
  );
}
