import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import InputField from '../components/InputField';
import { checkText, inspectLink } from '../services/api';
import { useApp } from '../context/AppContext';
import { useNavigation } from '@react-navigation/native';

export default function HomeScreen() {
  const navigation = useNavigation();
  const { setCurrentResult, setLoading, setError, loading } = useApp();

  const handleCheck = async (input: string) => {
    setLoading(true);
    setError(null);

    try {
      let result;
      if (input.startsWith('http://') || input.startsWith('https://')) {
        result = { kind: 'link' as const, data: await inspectLink(input) };
      } else {
        result = { kind: 'text' as const, data: await checkText(input) };
      }
      setCurrentResult(result);
      navigation.navigate('Result' as never);
    } catch (err) {
      setError('Fehler beim Prüfen. Bitte versuche es erneut.');
    } finally {
      setLoading(false);
    }
  };

  const handleExamplePress = (value: string) => {
    void handleCheck(value);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>⚡ Astacut</Text>
        <Text style={styles.subtitle}>Faktencheck-Tool</Text>
      </View>

      <View style={styles.examples}>
        <Text style={styles.examplesTitle}>Testbeispiele:</Text>
        <Text style={styles.example} onPress={() => handleExamplePress('Die Erde ist eine Kugel')}>
          ✅ "Die Erde ist eine Kugel"
        </Text>
        <Text style={styles.example} onPress={() => handleExamplePress('Impfungen verursachen Autismus')}>
          🚫 "Impfungen verursachen Autismus"
        </Text>
        <Text style={styles.example} onPress={() => handleExamplePress('https://www.instagram.com/reel/C8abc123/')}>
          📎 Instagram Reel Link
        </Text>
        <Text style={styles.example} onPress={() => handleExamplePress('https://x.com/openai/status/1911111111111111111')}>
          📎 X Status Link
        </Text>
      </View>

      <InputField
        onSubmit={handleCheck}
        placeholder="Gib Text ein oder fuege einen Link ein..."
        loading={loading}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    padding: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  examples: {
    padding: 16,
  },
  examplesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  example: {
    fontSize: 14,
    color: '#3B82F6',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
});
