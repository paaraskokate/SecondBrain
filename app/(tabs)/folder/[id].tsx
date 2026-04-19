import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { showConfirmDialog } from '@/src/components/confirm-dialog';
import { EmptyState } from '@/src/components/empty-state';
import { FolderItem } from '@/src/components/folder-item';
import { NoteCard } from '@/src/components/note-card';
import * as FoldersRepo from '@/src/database/folders-repository';
import { useFoldersStore } from '@/src/stores/folders-store';
import { useNotesStore } from '@/src/stores/notes-store';
import type { FolderWithCount } from '@/src/types';
import { useNavigation } from '@react-navigation/native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    StyleSheet,
    View,
} from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { AnimatedPressable } from '@/src/components/animated-pressable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function FolderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const navigation = useNavigation();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const insets = useSafeAreaInsets();
  const { notes, isLoading, loadNotesByFolder, deleteNote } = useNotesStore();
  const { folders, loadFolders, createFolder, deleteFolder: removeFolderStore } = useFoldersStore();

  const [folder, setFolder] = useState<FolderWithCount | null>(null);
  const subfolders = folders.filter(f => f.parent_id === id);

  useFocusEffect(
    useCallback(() => {
      loadNotesByFolder(id);
      loadFolders();
      FoldersRepo.getFolderById(id).then(setFolder);
    }, [id])
  );

  useEffect(() => {
    if (folder) {
      navigation.setOptions({
        title: folder.name,
        headerRight: () => (
          <View style={styles.headerRight}>
            <AnimatedPressable onPress={handleAddSubfolder} style={styles.headerButton} scaleTo={0.8}>
              <IconSymbol name="folder" size={20} color={colors.tint} />
            </AnimatedPressable>
            <AnimatedPressable onPress={() => router.push('/note/create')} style={styles.headerButton} scaleTo={0.8}>
              <IconSymbol name="plus" size={22} color={colors.tint} />
            </AnimatedPressable>
            <AnimatedPressable onPress={handleDeleteFolder} style={styles.headerButton} scaleTo={0.8}>
              <IconSymbol name="trash" size={20} color={colors.destructive} />
            </AnimatedPressable>
          </View>
        ),
      });
    }
  }, [folder, navigation, colors]);

  const handleAddSubfolder = () => {
    Alert.prompt(
      'New Subfolder',
      'Enter folder name',
      async (name) => {
        if (name?.trim()) {
          await createFolder({ name: name.trim(), parent_id: id });
          loadFolders();
        }
      }
    );
  };

  const handleDeleteFolder = () => {
    showConfirmDialog({
      title: 'Delete Folder',
      message: 'Notes in this folder will become unfiled. Subfolders will also be deleted.',
      confirmText: 'Delete',
      destructive: true,
      onConfirm: async () => {
        await removeFolderStore(id);
        router.back();
      },
    });
  };

  const handleLongPress = (noteId: string) => {
    showConfirmDialog({
      title: 'Delete Note',
      message: 'Are you sure you want to delete this note?',
      confirmText: 'Delete',
      destructive: true,
      onConfirm: () => deleteNote(noteId),
    });
  };

  const ListHeader = () => (
    <>
      {subfolders.length > 0 && (
        <View style={styles.subfoldersSection}>
          <ThemedText style={[styles.sectionTitle, { color: colors.muted }]}>
            SUBFOLDERS
          </ThemedText>
          {subfolders.map((sub, index) => (
            <Animated.View key={sub.id} layout={LinearTransition.springify()}>
              <FolderItem
                folder={sub}
                onPress={() => router.push(`/folder/${sub.id}`)}
              />
            </Animated.View>
          ))}
        </View>
      )}
      {notes.length > 0 && (
        <ThemedText style={[styles.sectionTitle, { color: colors.muted, marginTop: subfolders.length > 0 ? 16 : 0 }]}>
          NOTES
        </ThemedText>
      )}
    </>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        itemLayoutAnimation={LinearTransition.springify()}
        ListHeaderComponent={<ListHeader />}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.springify().damping(18).stiffness(120).delay(Math.min(index, 15) * 50)} layout={LinearTransition.springify()}>
            <NoteCard
              note={item}
              onPress={() => router.push(`/note/${item.id}`)}
              onLongPress={() => handleLongPress(item.id)}
            />
          </Animated.View>
        )}
        ListEmptyComponent={
          !isLoading && subfolders.length === 0 ? (
            <EmptyState
              icon="folder"
              title="Empty folder"
              subtitle="Add notes or subfolders to this folder"
            />
          ) : null
        }
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 16 }]}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        refreshing={isLoading}
        onRefresh={() => { loadNotesByFolder(id); loadFolders(); }}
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerButton: {
    padding: 8,
  },
  subfoldersSection: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
});
