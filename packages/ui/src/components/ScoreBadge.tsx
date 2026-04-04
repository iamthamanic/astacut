import React from 'react';
import { getScoreColor, formatScore, getTrustLevelLabel } from '@astacut/shared';

interface ScoreBadgeProps {
  score: number;
  size?: 'small' | 'medium' | 'large';
}

export default function ScoreBadge({ score, size = 'medium' }: ScoreBadgeProps) {
  const color = getScoreColor(score);
  const label = getTrustLevelLabel(score);
  
  const sizes = {
    small: { fontSize: 16, padding: 8 },
    medium: { fontSize: 24, padding: 16 },
    large: { fontSize: 36, padding: 24 },
  };

  return (
    <div style={{ textAlign: 'center', padding: sizes[size].padding, borderRadius: 12, backgroundColor: color + '20' }}>
      <div style={{ fontSize: sizes[size].fontSize, fontWeight: 'bold', color }}>
        {formatScore(score)}
      </div>
      <div style={{ marginTop: 8, fontSize: sizes[size].fontSize * 0.5, fontWeight: 600, color }}>
        {label}
      </div>
    </div>
  );
}
