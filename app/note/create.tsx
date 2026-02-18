import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { NoteEditor } from '@/src/components/note-editor';
import { useNotesStore } from '@/src/stores/notes-store';
import { useNavigation } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

export default function CreateNoteScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams<{ prefillTitle?: string }>();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { createNote } = useNotesStore();

  const [title, setTitle] = useState(params.prefillTitle ?? '');
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim() && !content.trim()) return;
    setIsSaving(true);
    try {
      await createNote({
        title: title.trim() || 'Untitled',
        content: content,
      });
      router.back();
    } catch {
      setIsSaving(false);
    }
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={handleSave}
          disabled={isSaving}
          style={{ marginRight: 16 }}>
          <ThemedText style={{ color: colors.tint, fontSize: 17, fontWeight: '600' }}>
            {isSaving ? 'Saving...' : 'Save'}
          </ThemedText>
        </Pressable>
      ),
    });
  }, [navigation, title, content, isSaving, colors.tint]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <NoteEditor
        title={title}
        content={content}
        onTitleChange={setTitle}
        onContentChange={setContent}
        autoFocusContent={!!params.prefillTitle}
        autoFocusTitle={!params.prefillTitle}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
