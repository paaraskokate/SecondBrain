import React, { useCallback } from 'react';
import { Platform, StyleSheet, View, Image } from 'react-native';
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
import { useFoldersStore } from '@/src/stores/folders-store';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AllNotesScreen() {
  const router = useRouter();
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


  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
        <Image 
          source={require('@/assets/images/logo.png')} 
          style={{ width: 44, height: 44, borderRadius: 12 }}
          resizeMode="contain" 
        />
        <View style={styles.headerTextContainer}>
          <ThemedText style={[styles.headerTitle, { color: colors.text }]}>Notes</ThemedText>
          <ThemedText style={[styles.headerSubtitle, { color: colors.muted }]}>
            {notes.length} total notes
          </ThemedText>
        </View>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          <AnimatedPressable 
            onPress={() => {
              const { Appearance } = require('react-native');
              Appearance.setColorScheme(colorScheme === 'dark' ? 'light' : 'dark');
            }} 
            style={styles.menuButton} 
            hitSlop={12} 
            scaleTo={0.9}
          >
            <IconSymbol name={colorScheme === 'dark' ? 'sun.max' : 'moon.fill'} size={24} color={colors.tint} />
          </AnimatedPressable>
          <AnimatedPressable onPress={() => router.push('/note/create')} style={styles.menuButton} hitSlop={12} scaleTo={0.9}>
            <IconSymbol name="plus" size={26} color={colors.tint} />
          </AnimatedPressable>
        </View>
      </View>

      {/* Notes List */}
      <Animated.FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        itemLayoutAnimation={LinearTransition.springify()}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.springify().damping(18).stiffness(120).delay(Math.min(index, 15) * 50)} layout={LinearTransition.springify()}>
            <NoteCard
              note={item}
              onPress={() => router.push(`/note/${item.id}`)}
              onToggleFavorite={toggleFavorite}
              onDelete={handleDelete}
            />
          </Animated.View>
        )}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon="doc.text"
              title="No notes yet"
              subtitle="Tap the + icon to create your first note"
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
