import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getScoreColor, formatScore, getTrustLevelLabel, getScoreEmoji } from '@astacut/shared';

interface ScoreDisplayProps {
  score: number;
}

export default function ScoreDisplay({ score }: ScoreDisplayProps) {
  const color = getScoreColor(score);
  const label = getTrustLevelLabel(score);
  const emoji = getScoreEmoji(score);

  return (
    <View style={[styles.container, { backgroundColor: color + '20' }]}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={[styles.score, { color }]}>
        {formatScore(score)}
      </Text>
      <Text style={[styles.label, { color }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 16,
    marginVertical: 16,
  },
  emoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  score: {
    fontSize: 56,
    fontWeight: 'bold',
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
    textTransform: 'uppercase',
  },
});
