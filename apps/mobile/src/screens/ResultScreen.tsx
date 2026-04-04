import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import ScoreDisplay from '../components/ScoreDisplay';
import { useApp } from '../context/AppContext';
import { useNavigation } from '@react-navigation/native';
import { getScoreExplanation, getSocialPlatformLabel, getSocialPostTypeLabel } from '@astacut/shared';

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailCard}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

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

  const isTextResult = currentResult.kind === 'text';
  const score = isTextResult ? currentResult.data.score : currentResult.data.trustCheck.domainScore;
  const explanation = isTextResult
    ? currentResult.data.explanation
    : currentResult.data.trustCheck.explanation;

  return (
    <ScrollView style={styles.container}>
      <ScoreDisplay score={score} />

      <View style={styles.details}>
        <Text style={styles.explanation}>
          {explanation || getScoreExplanation(score)}
        </Text>

        {!isTextResult && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Link-Aufloesung</Text>
            <DetailRow
              label="Plattform"
              value={getSocialPlatformLabel(currentResult.data.resolution.platform)}
            />
            <DetailRow
              label="Typ"
              value={getSocialPostTypeLabel(currentResult.data.resolution.postType)}
            />
            <DetailRow
              label="Post-ID"
              value={currentResult.data.resolution.postId || 'Nicht erkannt'}
            />
            <DetailRow
              label="Account"
              value={currentResult.data.resolution.accountHandle || 'Muss spaeter aus Metadaten kommen'}
            />
            <DetailRow
              label="Canonical URL"
              value={currentResult.data.resolution.canonicalUrl}
            />
            {currentResult.data.resolution.warnings.length > 0 && (
              <View style={styles.warningBox}>
                <Text style={styles.warningTitle}>Hinweise</Text>
                {currentResult.data.resolution.warnings.map((warning) => (
                  <Text key={warning} style={styles.warningText}>
                    • {warning}
                  </Text>
                ))}
              </View>
            )}
          </View>
        )}

        {isTextResult && currentResult.data.sources && currentResult.data.sources.length > 0 && (
          <View style={styles.sources}>
            <Text style={styles.sourcesTitle}>Quellen:</Text>
            {currentResult.data.sources.slice(0, 5).map((source) => (
              <View key={source.id} style={styles.source}>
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  explanation: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
    marginBottom: 24,
  },
  detailCard: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  detailValue: {
    fontSize: 14,
    color: '#111827',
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
  warningBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  warningTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 6,
  },
  warningText: {
    fontSize: 13,
    color: '#92400E',
    marginBottom: 4,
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
