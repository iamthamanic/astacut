import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Card, Button, Divider } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getScoreColor, getTrustLevelLabel, formatScore } from '@astacut/shared';
import type { CheckTextResponse } from '@astacut/shared';

export default function CheckResultScreen() {
  const router = useRouter();
  const { result } = useLocalSearchParams<{ result: string }>();
  
  const data: CheckTextResponse = JSON.parse(result || '{}');
  const scoreColor = getScoreColor(data.score);
  const trustLabel = getTrustLevelLabel(data.score);

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <View style={[styles.scoreContainer, { backgroundColor: scoreColor + '20' }]}>
            <Text variant="displayLarge" style={[styles.score, { color: scoreColor }]}>
              {formatScore(data.score)}
            </Text>
            <Text variant="titleLarge" style={[styles.trustLabel, { color: scoreColor }]}>
              {trustLabel}
            </Text>
          </View>

          <Text variant="bodyLarge" style={styles.explanation}>
            {data.explanation}
          </Text>

          <Divider style={styles.divider} />

          <Text variant="titleMedium" style={styles.sectionTitle}>
            Quellen
          </Text>

          {data.sources && data.sources.length > 0 ? (
            data.sources.map((source) => (
              <Card key={source.id} style={styles.sourceCard}>
                <Card.Content>
                  <Text variant="titleSmall">{source.name}</Text>
                  {source.url && (
                    <Text variant="bodySmall" style={styles.sourceUrl}>
                      {source.url}
                    </Text>
                  )}
                </Card.Content>
              </Card>
            ))
          ) : (
            <Text variant="bodyMedium" style={styles.noSources}>
              Keine zusätzlichen Quellen verfügbar
            </Text>
          )}
        </Card.Content>
      </Card>

      <View style={styles.buttons}>
        <Button 
          mode="contained" 
          onPress={() => router.back()}
          style={styles.button}
        >
          Weiteren Text prüfen
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  card: {
    flex: 1,
  },
  scoreContainer: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 12,
    marginBottom: 16,
  },
  score: {
    fontWeight: 'bold',
  },
  trustLabel: {
    marginTop: 8,
    fontWeight: '600',
  },
  explanation: {
    textAlign: 'center',
    marginBottom: 16,
    color: '#374151',
  },
  divider: {
    marginVertical: 16,
  },
  sectionTitle: {
    marginBottom: 12,
    fontWeight: '600',
  },
  sourceCard: {
    marginBottom: 8,
    backgroundColor: '#f9fafb',
  },
  sourceUrl: {
    color: '#6B7280',
    marginTop: 4,
  },
  noSources: {
    textAlign: 'center',
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  buttons: {
    marginTop: 16,
  },
  button: {
    marginBottom: 8,
  },
});
