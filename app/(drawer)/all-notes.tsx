import React, { useCallback } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { NoteCard } from '@/src/components/note-card';
import { EmptyState } from '@/src/components/empty-state';
import { showConfirmDialog } from '@/src/components/confirm-dialog';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useNotesStore } from '@/src/stores/notes-store';
import { useFoldersStore } from '@/src/stores/folders-store';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AllNotesScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { notes, isLoading, loadNotes, deleteNote, toggleFavorite } = useNotesStore();
  const { loadFolders } = useFoldersStore();

  useFocusEffect(
    useCallback(() => {
      loadNotes();
      loadFolders();
    }, [])
  );

  const handleDelete = (noteId: string) => {
    showConfirmDialog({
      title: 'Delete Note',
      message: 'This action cannot be undone.',
      confirmText: 'Delete',
      destructive: true,
      onConfirm: () => deleteNote(noteId),
    });
  };

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
        <Pressable onPress={openDrawer} style={styles.menuButton} hitSlop={12}>
          <IconSymbol name="line.3.horizontal" size={26} color={colors.text} />
        </Pressable>
        <View style={styles.headerTextContainer}>
          <ThemedText style={[styles.headerTitle, { color: colors.text }]}>Notes</ThemedText>
          <ThemedText style={[styles.headerSubtitle, { color: colors.muted }]}>
            {notes.length} total notes
          </ThemedText>
        </View>
      </View>

      {/* Notes List */}
      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <NoteCard
            note={item}
            onPress={() => router.push(`/note/${item.id}`)}
            onToggleFavorite={toggleFavorite}
            onDelete={handleDelete}
          />
        )}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon="doc.text"
              title="No notes yet"
              subtitle="Tap + New Note in the sidebar to create your first note"
            />
          ) : null
        }
        contentContainerStyle={styles.list}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        refreshing={isLoading}
        onRefresh={() => { loadNotes(); loadFolders(); }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    gap: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  list: {
    padding: 16,
    paddingTop: 12,
  },
});
