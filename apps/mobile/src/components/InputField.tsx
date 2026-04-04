import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';

interface InputFieldProps {
  onSubmit: (text: string) => void;
  placeholder?: string;
  loading?: boolean;
  value?: string;
  onChangeText?: (text: string) => void;
  autoClearOnSubmit?: boolean;
  buttonLabel?: string;
  autoFocus?: boolean;
}

export default function InputField({
  onSubmit,
  placeholder = 'Text eingeben...',
  loading = false,
  value,
  onChangeText,
  autoClearOnSubmit = true,
  buttonLabel = 'Prüfen',
  autoFocus = false,
}: InputFieldProps) {
  const [internalText, setInternalText] = useState('');
  const text = value ?? internalText;
  const setText = onChangeText ?? setInternalText;

  const handleSubmit = () => {
    if (text.trim()) {
      onSubmit(text.trim());
      if (autoClearOnSubmit && value === undefined) {
        setInternalText('');
      }
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={text}
        onChangeText={setText}
        placeholder={placeholder}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
        editable={!loading}
        autoFocus={autoFocus}
      />
      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={loading || !text.trim()}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Prüfe...' : buttonLabel}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    minHeight: 120,
  },
  button: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
