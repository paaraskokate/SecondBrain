import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useEffect, useRef, useState } from 'react';
import {
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    TextInput,
    View,
    type NativeSyntheticEvent,
    type TextInputSelectionChangeEventData,
} from 'react-native';

interface NoteEditorProps {
  title: string;
  content: string;
  onTitleChange: (text: string) => void;
  onContentChange: (text: string) => void;
  autoFocusContent?: boolean;
  autoFocusTitle?: boolean;
}

interface ToolbarAction {
  label: string;
  prefix: string;
  suffix: string;
  isLinePrefix?: boolean;
}

const TOOLBAR_ACTIONS: ToolbarAction[] = [
  { label: 'B', prefix: '**', suffix: '**' },
  { label: 'I', prefix: '_', suffix: '_' },
  { label: 'H1', prefix: '# ', suffix: '', isLinePrefix: true },
  { label: 'H2', prefix: '## ', suffix: '', isLinePrefix: true },
  { label: '•', prefix: '- ', suffix: '', isLinePrefix: true },
  { label: '1.', prefix: '1. ', suffix: '', isLinePrefix: true },
  { label: '`', prefix: '`', suffix: '`' },
  { label: '```', prefix: '```\n', suffix: '\n```' },
  { label: '>', prefix: '> ', suffix: '', isLinePrefix: true },
  { label: '[ ]', prefix: '- [ ] ', suffix: '', isLinePrefix: true },
  { label: '[[', prefix: '[[', suffix: ']]' },
  { label: '🔗', prefix: '[', suffix: '](url)' },
];

export function NoteEditor({
  title,
  content,
  onTitleChange,
  onContentChange,
  autoFocusContent,
  autoFocusTitle,
}: NoteEditorProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const contentRef = useRef<TextInput>(null);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleSelectionChange = (
    e: NativeSyntheticEvent<TextInputSelectionChangeEventData>
  ) => {
    setSelection(e.nativeEvent.selection);
  };

  const handleToolbarAction = (action: ToolbarAction) => {
    const { start, end } = selection;
    const selectedText = content.substring(start, end);

    let newContent: string;
    let newCursorPos: number;

    if (action.isLinePrefix) {
      const lineStart = content.lastIndexOf('\n', start - 1) + 1;
      newContent =
        content.substring(0, lineStart) +
        action.prefix +
        content.substring(lineStart);
      newCursorPos = start + action.prefix.length;
    } else if (selectedText) {
      newContent =
        content.substring(0, start) +
        action.prefix +
        selectedText +
        action.suffix +
        content.substring(end);
      newCursorPos = end + action.prefix.length + action.suffix.length;
    } else {
      newContent =
        content.substring(0, start) +
        action.prefix +
        action.suffix +
        content.substring(start);
      newCursorPos = start + action.prefix.length;
    }

    onContentChange(newContent);

    setTimeout(() => {
      setSelection({ start: newCursorPos, end: newCursorPos });
      contentRef.current?.setNativeProps({
        selection: { start: newCursorPos, end: newCursorPos },
      });
    }, 50);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled">
        <TextInput
          style={[styles.titleInput, { color: colors.text }]}
          placeholder="Note title"
          placeholderTextColor={colors.muted}
          value={title}
          onChangeText={onTitleChange}
          returnKeyType="next"
          onSubmitEditing={() => contentRef.current?.focus()}
          autoFocus={autoFocusTitle}
        />
        <TextInput
          ref={contentRef}
          style={[styles.contentInput, { color: colors.text }]}
          placeholder="Start writing in markdown..."
          placeholderTextColor={colors.muted}
          value={content}
          onChangeText={onContentChange}
          onSelectionChange={handleSelectionChange}
          selection={selection}
          multiline
          textAlignVertical="top"
          scrollEnabled={false}
          autoFocus={autoFocusContent}
        />
      </ScrollView>
      <View
        style={[
          styles.toolbar,
          {
            borderTopColor: colors.cardBorder,
            backgroundColor: colors.background,
            paddingBottom: Platform.OS === 'android' ? Math.max(8, keyboardHeight > 0 ? 8 : 8) : 8,
          },
        ]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.toolbarContent}
          keyboardShouldPersistTaps="always">
          {TOOLBAR_ACTIONS.map((action) => (
            <Pressable
              key={action.label}
              onPress={() => handleToolbarAction(action)}
              style={[styles.toolbarButton, { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder }]}>
              <ThemedText style={styles.toolbarButtonText}>
                {action.label}
              </ThemedText>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 60,
  },
  titleInput: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    padding: 0,
  },
  contentInput: {
    fontSize: 16,
    lineHeight: 24,
    minHeight: 300,
    padding: 0,
    fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
  },
  toolbar: {
    borderTopWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  toolbarContent: {
    gap: 6,
    alignItems: 'center',
  },
  toolbarButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    minWidth: 36,
    alignItems: 'center',
  },
  toolbarButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
