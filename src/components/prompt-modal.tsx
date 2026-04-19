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
import { Colors, Simplibrutalism } from '@/constants/theme';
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
  const brutalStyles = Simplibrutalism[colorScheme];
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
            style={[styles.modal, brutalStyles, { backgroundColor: colors.cardBackground }]}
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
                  borderColor: colors.text,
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
                  { borderColor: colors.text },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <ThemedText style={[styles.buttonText, { color: colors.text }]}>
                  {cancelText}
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={handleConfirm}
                style={({ pressed }) => [
                  styles.button,
                  { backgroundColor: colors.drawerNewNoteButton, borderColor: colors.text },
                  pressed && { opacity: 0.85 },
                  !value.trim() && { opacity: 0.5 },
                ]}
                disabled={!value.trim()}
              >
                <ThemedText style={[styles.buttonText, { color: colors.drawerNewNoteText, fontWeight: '700' }]}>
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
    padding: 24,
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
    borderRadius: 16,
    borderWidth: 2,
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
    height: 48,
    borderRadius: 16,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
