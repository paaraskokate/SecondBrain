import React, { useState, useRef, useEffect } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface PromptModalProps {
  visible: boolean;
  title: string;
  message?: string;
  placeholder?: string;
  defaultValue?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: (value: string) => void;
  onCancel: () => void;
}

export function PromptModal({
  visible,
  title,
  message,
  placeholder = '',
  defaultValue = '',
  confirmText = 'Save',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
}: PromptModalProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const [value, setValue] = useState(defaultValue);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (visible) {
      setValue(defaultValue);
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [visible, defaultValue]);

  const handleConfirm = () => {
    if (value.trim()) {
      onConfirm(value.trim());
      setValue('');
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable style={styles.overlay} onPress={onCancel}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable
            style={[styles.modal, { backgroundColor: colors.cardBackground, shadowColor: '#000' }]}
            onPress={(e) => e.stopPropagation?.()}
          >
            <ThemedText style={[styles.title, { color: colors.text }]}>{title}</ThemedText>
            {message && (
              <ThemedText style={[styles.message, { color: colors.muted }]}>{message}</ThemedText>
            )}
            <TextInput
              ref={inputRef}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.searchBackground,
                  borderColor: colors.cardBorder,
                },
              ]}
              placeholder={placeholder}
              placeholderTextColor={colors.muted}
              value={value}
              onChangeText={setValue}
              onSubmitEditing={handleConfirm}
              autoCapitalize="words"
              returnKeyType="done"
            />
            <View style={styles.buttonRow}>
              <Pressable
                onPress={onCancel}
                style={({ pressed }) => [
                  styles.button,
                  styles.cancelButton,
                  { borderColor: colors.cardBorder },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <ThemedText style={[styles.buttonText, { color: colors.muted }]}>
                  {cancelText}
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={handleConfirm}
                style={({ pressed }) => [
                  styles.button,
                  styles.confirmButton,
                  { backgroundColor: colors.tint },
                  pressed && { opacity: 0.85 },
                  !value.trim() && { opacity: 0.5 },
                ]}
                disabled={!value.trim()}
              >
                <ThemedText style={[styles.buttonText, { color: '#FFF', fontWeight: '700' }]}>
                  {confirmText}
                </ThemedText>
              </Pressable>
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modal: {
    width: 340,
    maxWidth: '100%',
    borderRadius: 18,
    padding: 24,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 6,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  input: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 16,
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  confirmButton: {},
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
