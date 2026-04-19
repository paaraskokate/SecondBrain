import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { useNote } from '@/src/hooks/use-note';
import { useNotesStore } from '@/src/stores/notes-store';
import { useEditorStore } from '@/src/stores/editor-store';
import * as TagsRepo from '@/src/database/tags-repository';
import { NoteEditor } from '@/src/components/note-editor';
import { MarkdownPreview } from '@/src/components/markdown-preview';
import { TagChip } from '@/src/components/tag-chip';
import { TagPicker } from '@/src/components/tag-picker';
import { FolderPicker } from '@/src/components/folder-picker';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { BacklinksList } from '@/src/components/backlinks-list';
import { showConfirmDialog } from '@/src/components/confirm-dialog';
import * as FoldersRepo from '@/src/database/folders-repository';
import type { Tag, FolderWithCount } from '@/src/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const navigation = useNavigation();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const insets = useSafeAreaInsets();
  const { note, isLoading, reload } = useNote(id);
  const { updateNote, deleteNote, togglePin } = useNotesStore();
  const {
    mode,
    toggleMode,
    currentTitle,
    currentContent,
    hasUnsavedChanges,
    setTitle,
    setContent,
    markSaved,
    initFromNote,
    reset,
  } = useEditorStore();

  const [noteTags, setNoteTags] = useState<Tag[]>([]);
  const [noteFolder, setNoteFolder] = useState<FolderWithCount | null>(null);
  const [showTagPicker, setShowTagPicker] = useState(false);
  const [showFolderPicker, setShowFolderPicker] = useState(false);

  useEffect(() => {
    if (note) {
      initFromNote(note.title, note.content);
      TagsRepo.getTagsForNote(note.id).then(setNoteTags);
      if (note.folder_id) {
        FoldersRepo.getFolderById(note.folder_id).then(setNoteFolder);
      } else {
        setNoteFolder(null);
      }
    }
    return () => {
      reset();
    };
  }, [note?.id]);

  // Auto-save with debounce
  useEffect(() => {
    if (!hasUnsavedChanges || !note) return;
    const timer = setTimeout(async () => {
      await updateNote({
        id: note.id,
        title: currentTitle,
        content: currentContent,
      });
      markSaved();
    }, 1000);
    return () => clearTimeout(timer);
  }, [currentTitle, currentContent, hasUnsavedChanges]);

  const handleDelete = () => {
    if (!note) return;
    showConfirmDialog({
      title: 'Delete Note',
      message: 'This action cannot be undone.',
      confirmText: 'Delete',
      destructive: true,
      onConfirm: async () => {
        await deleteNote(note.id);
        router.back();
      },
    });
  };

  const handleTogglePin = async () => {
    if (!note) return;
    await togglePin(note.id);
    reload();
  };

  const handleTagsDone = async (tagIds: string[]) => {
    if (!note) return;
    await TagsRepo.setNoteTags(note.id, tagIds);
    const updatedTags = await TagsRepo.getTagsForNote(note.id);
    setNoteTags(updatedTags);
  };

  const handleFolderSelect = async (folderId: string | null) => {
    if (!note) return;
    await updateNote({ id: note.id, folder_id: folderId });
    if (folderId) {
      const folder = await FoldersRepo.getFolderById(folderId);
      setNoteFolder(folder);
    } else {
      setNoteFolder(null);
    }
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      title: mode === 'edit' ? 'Editing' : 'Note',
      headerRight: () => (
        <View style={styles.headerRight}>
          <Pressable onPress={toggleMode} style={styles.headerButton}>
            <IconSymbol
              name={mode === 'edit' ? 'eye' : 'pencil'}
              size={22}
              color={colors.tint}
            />
          </Pressable>
          <Pressable onPress={handleTogglePin} style={styles.headerButton}>
            <IconSymbol
              name={note?.is_pinned ? 'pin.fill' : 'pin'}
              size={22}
              color={note?.is_pinned ? colors.tint : colors.icon}
            />
          </Pressable>
          <Pressable onPress={handleDelete} style={styles.headerButton}>
            <IconSymbol name="trash" size={22} color={colors.destructive} />
          </Pressable>
        </View>
      ),
    });
  }, [navigation, mode, note?.is_pinned, colors]);

  if (isLoading || !note) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  const MetaSection = () => (
    <View style={styles.metaSection}>
      <View style={styles.tagsRow}>
        {noteTags.map(tag => (
          <TagChip key={tag.id} tag={tag} small />
        ))}
        <Pressable
          onPress={() => setShowTagPicker(true)}
          style={[styles.addButton, { borderColor: colors.cardBorder }]}>
          <IconSymbol name="tag" size={14} color={colors.muted} />
          <ThemedText style={[styles.addButtonText, { color: colors.muted }]}>
            {noteTags.length > 0 ? 'Edit' : 'Add tags'}
          </ThemedText>
        </Pressable>
      </View>
      <Pressable
        onPress={() => setShowFolderPicker(true)}
        style={[styles.folderRow, { borderColor: colors.cardBorder }]}>
        <IconSymbol name="folder" size={14} color={colors.muted} />
        <ThemedText style={[styles.folderText, { color: noteFolder ? colors.text : colors.muted }]}>
          {noteFolder ? noteFolder.name : 'No folder'}
        </ThemedText>
        <IconSymbol name="chevron.right" size={12} color={colors.muted} />
      </Pressable>
    </View>
  );

  if (mode === 'edit') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.editMeta}>
          <MetaSection />
        </View>
        <NoteEditor
          title={currentTitle}
          content={currentContent}
          onTitleChange={setTitle}
          onContentChange={setContent}
        />
        <TagPicker
          visible={showTagPicker}
          selectedTagIds={noteTags.map(t => t.id)}
          onDone={handleTagsDone}
          onClose={() => setShowTagPicker(false)}
        />
        <FolderPicker
          visible={showFolderPicker}
          selectedFolderId={note.folder_id}
          onSelect={handleFolderSelect}
          onClose={() => setShowFolderPicker(false)}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 16 }]}>
        <MetaSection />
        <ThemedText style={styles.previewTitle}>
          {currentTitle || 'Untitled'}
        </ThemedText>
        <MarkdownPreview content={currentContent} />
        <BacklinksList
          noteId={note.id}
          onNavigateToNote={(noteId) => router.push(`/note/${noteId}`)}
        />
      </ScrollView>
      <TagPicker
        visible={showTagPicker}
        selectedTagIds={noteTags.map(t => t.id)}
        onDone={handleTagsDone}
        onClose={() => setShowTagPicker(false)}
      />
      <FolderPicker
        visible={showFolderPicker}
        selectedFolderId={note.folder_id}
        onSelect={handleFolderSelect}
        onClose={() => setShowFolderPicker(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  editMeta: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerButton: {
    padding: 8,
  },
  previewTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
  },
  metaSection: {
    marginBottom: 12,
    gap: 8,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  addButtonText: {
    fontSize: 12,
  },
  folderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  folderText: {
    fontSize: 13,
  },
});
