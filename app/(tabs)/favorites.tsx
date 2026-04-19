import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { AnimatedPressable } from '@/src/components/animated-pressable';
import { useFocusEffect, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { NoteCard } from '@/src/components/note-card';
import { EmptyState } from '@/src/components/empty-state';
import { showConfirmDialog } from '@/src/components/confirm-dialog';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useNotesStore } from '@/src/stores/notes-store';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function FavoritesScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { favorites, isLoading, loadFavoriteNotes, deleteNote, toggleFavorite } = useNotesStore();

  useFocusEffect(
    useCallback(() => {
      loadFavoriteNotes();
    }, [])
  );

  const handleDelete = (noteId: string) => {
    showConfirmDialog({
      title: 'Delete Note',
      message: 'This action cannot be undone.',
      confirmText: 'Delete',
      destructive: true,
      onConfirm: async () => {
        await deleteNote(noteId);
        loadFavoriteNotes();
      },
    });
  };

  const handleToggleFavorite = async (id: string) => {
    await toggleFavorite(id);
    loadFavoriteNotes();
  };


  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
        <View style={styles.headerTextContainer}>
          <ThemedText style={[styles.headerTitle, { color: colors.text }]}>Favorites</ThemedText>
          <ThemedText style={[styles.headerSubtitle, { color: colors.muted }]}>
            {favorites.length} favorite notes
          </ThemedText>
        </View>
      </View>

      {/* Favorites List */}
      <Animated.FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        itemLayoutAnimation={LinearTransition.springify()}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.springify().damping(18).stiffness(120).delay(Math.min(index, 15) * 50)} layout={LinearTransition.springify()}>
            <NoteCard
              note={item}
              onPress={() => router.push(`/note/${item.id}`)}
              onToggleFavorite={handleToggleFavorite}
              onDelete={handleDelete}
            />
          </Animated.View>
        )}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon="star"
              title="No favorites yet"
              subtitle="Tap the star icon on any note to add it to your favorites"
            />
          ) : null
        }
        contentContainerStyle={styles.list}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        refreshing={isLoading}
        onRefresh={loadFavoriteNotes}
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
