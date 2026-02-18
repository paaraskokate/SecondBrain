import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { showConfirmDialog } from '@/src/components/confirm-dialog';
import { EmptyState } from '@/src/components/empty-state';
import { NoteCard } from '@/src/components/note-card';
import { useFoldersStore } from '@/src/stores/folders-store';
import { useNotesStore } from '@/src/stores/notes-store';
import { useNavigation } from '@react-navigation/native';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { ActionSheetIOS, FlatList, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

export default function NotesScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { notes, isLoading, loadNotes, deleteNote, togglePin, toggleArchive } = useNotesStore();
  const { folders, loadFolders } = useFoldersStore();

  const rootFolders = folders.filter(f => f.parent_id === null);

  useFocusEffect(
    useCallback(() => {
      loadNotes();
      loadFolders();
    }, [])
  );

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={() => router.push('/note/create')}
          style={{ marginRight: 16 }}>
          <IconSymbol name="plus" size={24} color={colors.tint} />
        </Pressable>
      ),
    });
  }, [navigation, colors.tint]);

  const handleLongPress = (noteId: string) => {
    const note = notes.find(n => n.id === noteId);
    if (!note) return;

    const pinLabel = note.is_pinned ? 'Unpin' : 'Pin';
    const options = [pinLabel, 'Archive', 'Delete', 'Cancel'];
    const destructiveButtonIndex = 2;
    const cancelButtonIndex = 3;

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        { options, destructiveButtonIndex, cancelButtonIndex },
        (buttonIndex) => {
          if (buttonIndex === 0) {
            togglePin(noteId).then(() => loadNotes());
          } else if (buttonIndex === 1) {
            toggleArchive(noteId).then(() => loadNotes());
          } else if (buttonIndex === 2) {
            showConfirmDialog({
              title: 'Delete Note',
              message: 'This action cannot be undone.',
              confirmText: 'Delete',
              destructive: true,
              onConfirm: () => deleteNote(noteId),
            });
          }
        }
      );
    } else {
      showConfirmDialog({
        title: 'Note Options',
        message: `Choose an action for "${note.title || 'Untitled'}"`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: () => deleteNote(noteId),
      });
    }
  };

  const ListHeader = () => (
    <>
      {rootFolders.length > 0 && (
        <View style={styles.foldersSection}>
          <ThemedText style={[styles.sectionTitle, { color: colors.muted }]}>
            FOLDERS
          </ThemedText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.foldersRow}>
            {rootFolders.map(folder => (
              <Pressable
                key={folder.id}
                onPress={() => router.push(`/folder/${folder.id}`)}
                style={[styles.folderChip, { backgroundColor: folder.color + '1A', borderColor: folder.color + '33' }]}>
                <IconSymbol name="folder.fill" size={16} color={folder.color} />
                <ThemedText style={[styles.folderChipText, { color: folder.color }]} numberOfLines={1}>
                  {folder.name}
                </ThemedText>
                <ThemedText style={[styles.folderChipCount, { color: folder.color }]}>
                  {folder.note_count}
                </ThemedText>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}
      {notes.length > 0 && (
        <ThemedText style={[styles.sectionTitle, { color: colors.muted, marginTop: rootFolders.length > 0 ? 16 : 0 }]}>
          ALL NOTES
        </ThemedText>
      )}
    </>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={<ListHeader />}
        renderItem={({ item }) => (
          <NoteCard
            note={item}
            onPress={() => router.push(`/note/${item.id}`)}
            onLongPress={() => handleLongPress(item.id)}
          />
        )}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon="doc.text"
              title="No notes yet"
              subtitle="Tap + to create your first note"
            />
          ) : null
        }
        contentContainerStyle={styles.list}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        refreshing={isLoading}
        onRefresh={() => { loadNotes(); loadFolders(); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: 16,
  },
  foldersSection: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  foldersRow: {
    gap: 8,
    paddingBottom: 4,
  },
  folderChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
    borderWidth: 1,
  },
  folderChipText: {
    fontSize: 14,
    fontWeight: '500',
    maxWidth: 100,
  },
  folderChipCount: {
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.7,
  },
});
