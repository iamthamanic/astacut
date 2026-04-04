import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import InputField from '../components/InputField';
import InspectionResultCard from '../components/InspectionResultCard';
import { checkText, inspectLink } from '../services/api';
import { useApp, type AppResult } from '../context/AppContext';

type PanelState = 'closed' | 'compose' | 'result';

const EXAMPLES = [
  {
    label: 'Instagram Reel',
    value: 'https://www.instagram.com/reel/C8abc123/',
  },
  {
    label: 'X Status',
    value: 'https://x.com/openai/status/1911111111111111111',
  },
  {
    label: 'TikTok Video',
    value: 'https://www.tiktok.com/@astacut/video/7490012345678901234',
  },
];

function looksLikeUrl(input: string): boolean {
  return /^([a-z][a-z0-9+.-]*:\/\/)?([\w-]+\.)+[a-z]{2,}/i.test(input.trim());
}

function RecentItem({
  item,
  onPress,
}: {
  item: AppResult;
  onPress: () => void;
}) {
  const title =
    item.kind === 'link'
      ? item.data.metadata?.title ||
        item.data.resolution.accountHandle ||
        item.data.resolution.canonicalUrl
      : item.data.similarClaims[0]?.textContent || item.data.explanation;

  return (
    <TouchableOpacity style={styles.recentCard} onPress={onPress}>
      <Text style={styles.recentKind}>{item.kind === 'link' ? 'LINK' : 'TEXT'}</Text>
      <Text style={styles.recentTitle} numberOfLines={2}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const {
    currentResult,
    history,
    loading,
    error,
    setCurrentResult,
    addToHistory,
    setLoading,
    setError,
    clearError,
  } = useApp();
  const [panelState, setPanelState] = useState<PanelState>(
    currentResult ? 'result' : 'closed'
  );
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (currentResult) {
      setPanelState('result');
      return;
    }

    setPanelState((previous) => (previous === 'result' ? 'compose' : previous));
  }, [currentResult]);

  const openPanel = () => {
    clearError();
    setPanelState(currentResult ? 'result' : 'compose');
  };

  const closePanel = () => {
    clearError();
    setPanelState('closed');
  };

  const resetForNewCheck = () => {
    clearError();
    setCurrentResult(null);
    setDraft('');
    setPanelState('compose');
  };

  const handleCheck = async (input: string) => {
    setLoading(true);
    setError(null);

    try {
      const result =
        looksLikeUrl(input)
          ? ({ kind: 'link', data: await inspectLink(input) } as const)
          : ({ kind: 'text', data: await checkText(input) } as const);

      setDraft(input);
      setCurrentResult(result);
      addToHistory(result);
      setPanelState('result');
    } catch {
      setError('Fehler beim Prüfen. Bitte versuche es erneut.');
      setPanelState('compose');
    } finally {
      setLoading(false);
    }
  };

  const renderComposeState = () => (
    <>
      <View style={styles.panelHeader}>
        <Text style={styles.panelTitle}>Astacut prüfen</Text>
        <Text style={styles.panelSubtitle}>
          Link einfügen, URL analysieren, Metadaten lesen, Ergebnis direkt im Panel sehen.
        </Text>
      </View>

      <InputField
        onSubmit={handleCheck}
        value={draft}
        onChangeText={setDraft}
        placeholder="Fuege einen Post-Link ein oder schreibe einen Text..."
        loading={loading}
        autoClearOnSubmit={false}
        autoFocus
        buttonLabel="Analyse starten"
      />

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Schnellstart</Text>
        <View style={styles.exampleList}>
          {EXAMPLES.map((example) => (
            <TouchableOpacity
              key={example.label}
              style={styles.exampleChip}
              onPress={() => {
                setDraft(example.value);
                setPanelState('compose');
                clearError();
              }}
            >
              <Text style={styles.exampleChipLabel}>{example.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {history.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Letzte Checks</Text>
          <View style={styles.recentList}>
            {history.slice(0, 3).map((item, index) => (
              <RecentItem
                key={`${item.kind}-${index}`}
                item={item}
                onPress={() => {
                  setCurrentResult(item);
                  setPanelState('result');
                  clearError();
                }}
              />
            ))}
          </View>
        </View>
      ) : null}
    </>
  );

  const renderResultState = () => {
    if (!currentResult) {
      return renderComposeState();
    }

    return (
      <>
        <View style={styles.panelHeader}>
          <Text style={styles.panelTitle}>Analyse-Ergebnis</Text>
          <Text style={styles.panelSubtitle}>
            Genau der dritte Zustand aus deinem Mockup: offen bleiben, lesen, neuer Check starten.
          </Text>
        </View>

        <ScrollView
          style={styles.resultScroll}
          contentContainerStyle={styles.resultContent}
          showsVerticalScrollIndicator={false}
        >
          <InspectionResultCard result={currentResult} />
        </ScrollView>

        <View style={styles.resultActions}>
          <TouchableOpacity style={styles.secondaryButton} onPress={resetForNewCheck}>
            <Text style={styles.secondaryButtonText}>Neuer Check</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryButton} onPress={closePanel}>
            <Text style={styles.primaryButtonText}>Schließen</Text>
          </TouchableOpacity>
        </View>
      </>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.feed}
        contentContainerStyle={styles.feedContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <Text style={styles.heroEyebrow}>IN-APP MOCKUP</Text>
          <Text style={styles.heroTitle}>Seitlicher Launcher für Social-Checks</Text>
          <Text style={styles.heroText}>
            Noch kein echtes Android-Systemoverlay, aber derselbe Frontend-Flow:
            Handle an der Seite, Panel ausfahren, Link prüfen, Ergebnis offen halten.
          </Text>
        </View>

        {[0, 1, 2].map((index) => (
          <View key={index} style={styles.feedCard}>
            <View style={styles.feedImage} />
            <View style={styles.feedMeta}>
              <View style={styles.feedLineWide} />
              <View style={styles.feedLine} />
              <View style={styles.feedLineShort} />
            </View>
          </View>
        ))}
      </ScrollView>

      {panelState !== 'closed' ? (
        <Pressable style={styles.backdrop} onPress={closePanel} />
      ) : null}

      <View pointerEvents="box-none" style={styles.overlayLayer}>
        <TouchableOpacity
          style={[styles.handle, panelState !== 'closed' && styles.handleActive]}
          onPress={() => {
            if (panelState === 'closed') {
              openPanel();
            } else {
              closePanel();
            }
          }}
        >
          <Text style={styles.handleLabel}>{panelState === 'closed' ? 'ASTA' : '×'}</Text>
        </TouchableOpacity>

        {panelState !== 'closed' ? (
          <View style={styles.panel}>
            {panelState === 'compose' ? renderComposeState() : renderResultState()}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  feed: {
    flex: 1,
  },
  feedContent: {
    paddingTop: 72,
    paddingHorizontal: 20,
    paddingBottom: 80,
    gap: 18,
  },
  heroCard: {
    backgroundColor: '#E0ECFF',
    borderRadius: 28,
    padding: 22,
    borderWidth: 1,
    borderColor: '#B6CCFF',
  },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    color: '#475569',
    marginBottom: 8,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 32,
  },
  heroText: {
    marginTop: 12,
    fontSize: 15,
    lineHeight: 22,
    color: '#334155',
  },
  feedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  feedImage: {
    height: 220,
    borderRadius: 20,
    backgroundColor: '#D7C5FF',
    marginBottom: 14,
  },
  feedMeta: {
    gap: 10,
  },
  feedLineWide: {
    height: 14,
    borderRadius: 999,
    backgroundColor: '#CBD5E1',
    width: '84%',
  },
  feedLine: {
    height: 14,
    borderRadius: 999,
    backgroundColor: '#E2E8F0',
    width: '70%',
  },
  feedLineShort: {
    height: 14,
    borderRadius: 999,
    backgroundColor: '#E2E8F0',
    width: '48%',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.28)',
  },
  overlayLayer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    pointerEvents: 'box-none',
  },
  handle: {
    position: 'absolute',
    left: 10,
    top: '38%',
    width: 54,
    height: 124,
    borderRadius: 18,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
    shadowColor: '#312E81',
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  handleActive: {
    backgroundColor: '#0F172A',
  },
  handleLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    transform: [{ rotate: '-90deg' }],
    letterSpacing: 1.2,
  },
  panel: {
    position: 'absolute',
    left: 0,
    top: 52,
    bottom: 34,
    width: '86%',
    backgroundColor: '#F8FAFC',
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingTop: 28,
    paddingHorizontal: 18,
    paddingBottom: 20,
    shadowColor: '#0F172A',
    shadowOpacity: 0.14,
    shadowRadius: 24,
    shadowOffset: { width: 8, height: 12 },
    elevation: 18,
  },
  panelHeader: {
    marginBottom: 12,
  },
  panelTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
  },
  panelSubtitle: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
  },
  section: {
    marginTop: 18,
    gap: 10,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  exampleList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  exampleChip: {
    backgroundColor: '#DBEAFE',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  exampleChipLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  recentList: {
    gap: 10,
  },
  recentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  recentKind: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    marginBottom: 4,
  },
  recentTitle: {
    fontSize: 14,
    color: '#0F172A',
    lineHeight: 20,
  },
  errorBox: {
    marginTop: 8,
    backgroundColor: '#FEE2E2',
    borderRadius: 16,
    padding: 12,
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 13,
    lineHeight: 19,
  },
  resultScroll: {
    flex: 1,
    marginTop: 6,
  },
  resultContent: {
    paddingBottom: 16,
  },
  resultActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#E2E8F0',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '700',
  },
});
