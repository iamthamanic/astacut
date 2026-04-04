import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Share as NativeShare } from 'react-native';
import { Text, Button, Card, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { apiClient } from '@astacut/api';
import { checkText } from '../services/api';

export default function HomeScreen() {
  const router = useRouter();
  const [sharedText, setSharedText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Handle shared content from other apps
  useEffect(() => {
    // This would be handled by expo-sharing in a real implementation
    // For MVP, we simulate receiving shared text
    const handleShare = async () => {
      try {
        // In real app: use expo-sharing to receive shared content
        // For demo: allow manual text input
      } catch (error) {
        console.error('Share error:', error);
      }
    };
    handleShare();
  }, []);

  const handleCheckText = async (text: string) => {
    setLoading(true);
    try {
      const result = await checkText(text);
      router.push({
        pathname: '/check',
        params: { result: JSON.stringify(result) }
      });
    } catch (error) {
      console.error('Check error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="headlineLarge" style={styles.title}>
            ⚡ Astacut
          </Text>
          <Text variant="bodyLarge" style={styles.subtitle}>
            Faktencheck-Tool gegen Falschinformationen
          </Text>
          
          <Text variant="bodyMedium" style={styles.description}>
            Teile Text, Bilder oder Links aus anderen Apps mit Astacut, um sie auf Vertrauenswürdigkeit zu prüfen.
          </Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Testbeispiele:
          </Text>
          
          {loading ? (
            <ActivityIndicator animating={true} size="large" />
          ) : (
            <View style={styles.buttons}>
              <Button
                mode="contained"
                onPress={() => handleCheckText('Die Erde ist eine Kugel')}
                style={styles.button}
              >
                ✅ "Die Erde ist eine Kugel"
              </Button>
              
              <Button
                mode="contained"
                onPress={() => handleCheckText('Impfungen verursachen Autismus')}
                style={styles.button}
                buttonColor="#EF4444"
              >
                🚫 "Impfungen verursachen Autismus"
              </Button>
              
              <Button
                mode="contained"
                onPress={() => handleCheckText('5G-Technologie verbreitet Viren')}
                style={styles.button}
                buttonColor="#EF4444"
              >
                🚫 "5G verbreitet Viren"
              </Button>
            </View>
          )}
        </Card.Content>
      </Card>

      <Text variant="bodySmall" style={styles.footer}>
        Version 1.0.0 MVP
      </Text>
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
    marginBottom: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: 'bold',
  },
  subtitle: {
    textAlign: 'center',
    color: '#6B7280',
    marginBottom: 16,
  },
  description: {
    textAlign: 'center',
    color: '#374151',
  },
  sectionTitle: {
    marginBottom: 16,
    fontWeight: '600',
  },
  buttons: {
    gap: 12,
  },
  button: {
    marginBottom: 8,
  },
  footer: {
    textAlign: 'center',
    color: '#9CA3AF',
    marginTop: 'auto',
  },
});
