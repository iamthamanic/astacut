import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import ScoreDisplay from '../components/ScoreDisplay';
import { useApp } from '../context/AppContext';
import { useNavigation } from '@react-navigation/native';
import { getScoreExplanation } from '@astacut/shared';

export default function ResultScreen() {
  const navigation = useNavigation();
  const { currentResult } = useApp();

  if (!currentResult) {
    return (
      <View style={styles.empty}>
        <Text>Kein Ergebnis verfügbar</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Home' as never)}>
          <Text style={styles.backButton}>Zurück</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Type guard for text vs link result
  const isTextResult = 'score' in currentResult && 'status' in currentResult;
  const score = isTextResult ? currentResult.score : (currentResult as any).domainScore || 50;

  return (
    <ScrollView style={styles.container}>
      <ScoreDisplay score={score} />

      <View style={styles.details}>
        <Text style={styles.explanation}>
          {getScoreExplanation(score)}
        </Text>

        {'sources' in currentResult && currentResult.sources && currentResult.sources.length > 0 && (
          <View style={styles.sources}>
            <Text style={styles.sourcesTitle}>Quellen:</Text>
            {currentResult.sources.slice(0, 5).map((source: any, index: number) => (
              <View key={index} style={styles.source}>
                <Text style={styles.sourceName}>{source.name}</Text>
                {source.url && (
                  <Text style={styles.sourceUrl} numberOfLines={1}>
                    {source.url}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('Home' as never)}
      >
        <Text style={styles.buttonText}>Weiteren Text prüfen</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  details: {
    padding: 16,
  },
  explanation: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
    marginBottom: 24,
  },
  sources: {
    marginTop: 16,
  },
  sourcesTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  source: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sourceName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  sourceUrl: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  backButton: {
    color: '#3B82F6',
    marginTop: 16,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#3B82F6',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
