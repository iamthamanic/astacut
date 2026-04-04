import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  getScoreExplanation,
  getSocialPlatformLabel,
  getSocialPostTypeLabel,
  type Source,
} from '@astacut/shared';
import type { AppResult } from '../context/AppContext';
import ScoreDisplay from './ScoreDisplay';

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailCard}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function SourceList({ sources }: { sources: Source[] }) {
  if (sources.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Quellen</Text>
      {sources.slice(0, 5).map((source) => (
        <View key={source.id} style={styles.sourceCard}>
          <Text style={styles.sourceName}>{source.name}</Text>
          {source.url ? (
            <Text style={styles.sourceUrl} numberOfLines={1}>
              {source.url}
            </Text>
          ) : null}
        </View>
      ))}
    </View>
  );
}

export default function InspectionResultCard({ result }: { result: AppResult }) {
  const isTextResult = result.kind === 'text';
  const score = isTextResult ? result.data.score : result.data.trustCheck.domainScore;
  const explanation = isTextResult
    ? result.data.explanation
    : result.data.trustCheck.explanation || getScoreExplanation(score);

  return (
    <View style={styles.container}>
      <ScoreDisplay score={score} />

      <Text style={styles.explanation}>{explanation}</Text>

      {!isTextResult ? (
        <>
          <View style={styles.cacheBadgeRow}>
            <View
              style={[
                styles.cacheBadge,
                result.data.cacheStatus === 'hit' ? styles.cacheBadgeHit : styles.cacheBadgeMiss,
              ]}
            >
              <Text style={styles.cacheBadgeText}>
                {result.data.cacheStatus === 'hit' ? 'Cache-Treffer' : 'Frisch analysiert'}
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Link-Analyse</Text>
            <DetailRow
              label="Plattform"
              value={getSocialPlatformLabel(result.data.resolution.platform)}
            />
            <DetailRow
              label="Typ"
              value={getSocialPostTypeLabel(result.data.resolution.postType)}
            />
            <DetailRow
              label="Post-ID"
              value={result.data.resolution.postId || 'Nicht erkannt'}
            />
            <DetailRow
              label="Account"
              value={result.data.resolution.accountHandle || 'Noch offen'}
            />
            <DetailRow label="Domain" value={result.data.trustCheck.domain} />
            {result.data.redirected ? (
              <DetailRow label="Redirect" value="Ja, finaler Link wurde aufgeloest" />
            ) : null}
            <DetailRow label="Canonical URL" value={result.data.resolution.canonicalUrl} />
          </View>

          {result.data.metadata ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Metadaten</Text>
              {result.data.metadata.title ? (
                <DetailRow label="Titel" value={result.data.metadata.title} />
              ) : null}
              {result.data.metadata.author ? (
                <DetailRow label="Autor" value={result.data.metadata.author} />
              ) : null}
              {result.data.metadata.siteName ? (
                <DetailRow label="Quelle" value={result.data.metadata.siteName} />
              ) : null}
              {result.data.metadata.description ? (
                <DetailRow label="Beschreibung" value={result.data.metadata.description} />
              ) : null}
            </View>
          ) : null}

          {result.data.fetchError ? (
            <View style={styles.warningBox}>
              <Text style={styles.warningTitle}>Fetch-Hinweis</Text>
              <Text style={styles.warningText}>{result.data.fetchError}</Text>
            </View>
          ) : null}

          {result.data.resolution.warnings.length > 0 ? (
            <View style={styles.warningBox}>
              <Text style={styles.warningTitle}>Hinweise</Text>
              {result.data.resolution.warnings.map((warning) => (
                <Text key={warning} style={styles.warningText}>
                  • {warning}
                </Text>
              ))}
            </View>
          ) : null}
        </>
      ) : (
        <SourceList sources={result.data.sources} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 18,
  },
  explanation: {
    fontSize: 15,
    lineHeight: 22,
    color: '#334155',
  },
  section: {
    gap: 8,
  },
  cacheBadgeRow: {
    flexDirection: 'row',
  },
  cacheBadge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cacheBadgeHit: {
    backgroundColor: '#DCFCE7',
  },
  cacheBadgeMiss: {
    backgroundColor: '#DBEAFE',
  },
  cacheBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  detailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: '#0F172A',
  },
  sourceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sourceName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  sourceUrl: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  warningBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 14,
    padding: 12,
    gap: 6,
  },
  warningTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
  },
  warningText: {
    fontSize: 13,
    color: '#92400E',
  },
});
