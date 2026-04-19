import React, { useCallback, useState, useEffect } from 'react';
import {
  Keyboard,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { AnimatedPressable } from '@/src/components/animated-pressable';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { NoteCard } from '@/src/components/note-card';
import { EmptyState } from '@/src/components/empty-state';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useNotesStore } from '@/src/stores/notes-store';
import { showConfirmDialog } from '@/src/components/confirm-dialog';
import * as TagsRepo from '@/src/database/tags-repository';
import type { TagWithCount } from '@/src/database/tags-repository';
import * as NotesRepo from '@/src/database/notes-repository';
import type { Note } from '@/src/types';
import { SafeAreaView } from 'react-native-safe-area-context';

type TabType = 'results' | 'tags';

export default function SearchScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const router = useRouter();
  const { deleteNote, toggleFavorite } = useNotesStore();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Note[]>([]);
  const [tagsWithCounts, setTagsWithCounts] = useState<TagWithCount[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('results');
  const [selectedTagIds, setSelectedTagIds] = useState<Set<string>>(new Set());
  const [tagFilteredNotes, setTagFilteredNotes] = useState<Note[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadTags();
    }, [])
  );

  const loadTags = async () => {
    const tags = await TagsRepo.getTagsWithNoteCounts();
    setTagsWithCounts(tags);
  };

  // Text search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      const notes = await NotesRepo.searchNotes(query);
      setResults(notes);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Tag filter — search when selected tags change
  useEffect(() => {
    if (selectedTagIds.size === 0) {
      setTagFilteredNotes([]);
      return;
    }
    NotesRepo.searchNotesWithFilters('', Array.from(selectedTagIds), null, false)
      .then(setTagFilteredNotes);
  }, [selectedTagIds]);


  const handleDelete = (noteId: string) => {
    showConfirmDialog({
      title: 'Delete Note',
      message: 'This action cannot be undone.',
      confirmText: 'Delete',
      destructive: true,
      onConfirm: async () => {
        await deleteNote(noteId);
        if (query.trim()) {
          const notes = await NotesRepo.searchNotes(query);
          setResults(notes);
        }
        if (selectedTagIds.size > 0) {
          const notes = await NotesRepo.searchNotesWithFilters('', Array.from(selectedTagIds), null, false);
          setTagFilteredNotes(notes);
        }
      },
    });
  };

  const handleTagToggle = (tagId: string) => {
    setSelectedTagIds(prev => {
      const next = new Set(prev);
      if (next.has(tagId)) {
        next.delete(tagId);
      } else {
        next.add(tagId);
      }
      return next;
    });
  };

  const clearTagSelection = () => {
    setSelectedTagIds(new Set());
    setTagFilteredNotes([]);
  };

  const totalTags = tagsWithCounts.length;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
        <ThemedText style={[styles.headerTitle, { color: colors.text }]}>Search</ThemedText>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchInputRow, { backgroundColor: colors.searchBackground, borderColor: colors.cardBorder }]}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search notes by title, content, or tags..."
            placeholderTextColor={colors.muted}
            value={query}
            onChangeText={(text) => {
              setQuery(text);
              setActiveTab('results');
            }}
            autoCapitalize="none"
            autoCorrect={false}
            clearButtonMode="while-editing"
          />
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsRow}>
        <AnimatedPressable
          onPress={() => setActiveTab('results')}
          scaleTo={0.95}
          style={[
            styles.tab,
            {
              backgroundColor: activeTab === 'results' ? colors.text : 'transparent',
              borderColor: activeTab === 'results' ? colors.text : colors.cardBorder,
            },
          ]}
        >
          <ThemedText
            style={[
              styles.tabText,
              { color: activeTab === 'results' ? colors.background : colors.muted },
            ]}
          >
            Search Results ({results.length})
          </ThemedText>
        </AnimatedPressable>
        <AnimatedPressable
          onPress={() => setActiveTab('tags')}
          scaleTo={0.95}
          style={[
            styles.tab,
            {
              backgroundColor: activeTab === 'tags' ? colors.text : 'transparent',
              borderColor: activeTab === 'tags' ? colors.text : colors.cardBorder,
            },
          ]}
        >
          <ThemedText
            style={[
              styles.tabText,
              { color: activeTab === 'tags' ? colors.background : colors.muted },
            ]}
          >
            Browse by Tags ({totalTags})
          </ThemedText>
        </AnimatedPressable>
      </View>

      {/* Content */}
      {activeTab === 'tags' ? (
        <Animated.FlatList
          data={tagFilteredNotes}
          keyExtractor={(item) => item.id}
          itemLayoutAnimation={LinearTransition.springify()}
          ListHeaderComponent={
            <View style={styles.tagsSection}>
              {/* Tag Header */}
              <View style={styles.tagsSectionHeader}>
                <ThemedText style={[styles.tagsSectionTitle, { color: colors.text }]}>
                  {selectedTagIds.size > 0
                    ? `Filtering by ${selectedTagIds.size} tag${selectedTagIds.size > 1 ? 's' : ''}`
                    : 'Select tags to filter notes'}
                </ThemedText>
                {selectedTagIds.size > 0 && (
                  <AnimatedPressable onPress={clearTagSelection} hitSlop={8}>
                    <ThemedText style={[styles.clearText, { color: colors.tint }]}>
                      Clear all
                    </ThemedText>
                  </AnimatedPressable>
                )}
              </View>

              {/* Tags Grid */}
              <View style={styles.tagsGrid}>
                {tagsWithCounts.map(tag => {
                  const isSelected = selectedTagIds.has(tag.id);
                  return (
                    <AnimatedPressable
                      key={tag.id}
                      onPress={() => handleTagToggle(tag.id)}
                      scaleTo={0.95}
                      style={[
                        styles.tagPill,
                        {
                          backgroundColor: isSelected ? tag.color + '20' : colors.searchBackground,
                          borderColor: isSelected ? tag.color : colors.cardBorder,
                        },
                      ]}
                    >
                      <View style={[styles.tagColorDot, { backgroundColor: tag.color }]} />
                      <ThemedText
                        style={[
                          styles.tagPillText,
                          { color: isSelected ? tag.color : colors.text },
                          isSelected && styles.tagPillTextActive,
                        ]}
                      >
                        {tag.name}
                      </ThemedText>
                      <View style={[styles.tagCountBadge, { backgroundColor: isSelected ? tag.color + '25' : colors.cardBorder + '80' }]}>
                        <ThemedText
                          style={[
                            styles.tagCountText,
                            { color: isSelected ? tag.color : colors.muted },
                          ]}
                        >
                          {tag.note_count}
                        </ThemedText>
                      </View>
                    </AnimatedPressable>
                  );
                })}
              </View>

              {/* Results header when filtering */}
              {selectedTagIds.size > 0 && (
                <View style={[styles.filteredHeader, { borderTopColor: colors.cardBorder }]}>
                  <ThemedText style={[styles.filteredTitle, { color: colors.text }]}>
                    Matching Notes ({tagFilteredNotes.length})
                  </ThemedText>
                </View>
              )}
            </View>
          }
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInDown.springify().damping(18).stiffness(120).delay(Math.min(index, 15) * 50)} layout={LinearTransition.springify()}>
              <View style={styles.noteCardWrapper}>
                <NoteCard
                  note={item}
                  onPress={() => router.push(`/note/${item.id}`)}
                  onToggleFavorite={toggleFavorite}
                  onDelete={handleDelete}
                />
              </View>
            </Animated.View>
          )}
          ListEmptyComponent={
            selectedTagIds.size > 0 ? (
              <EmptyState
                icon="tag"
                title="No matching notes"
                subtitle="Try selecting different tags"
              />
            ) : null
          }
          contentContainerStyle={styles.tagsList}
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <Animated.FlatList
          data={results}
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
            <EmptyState
              icon="magnifyingglass"
              title={query.trim() ? 'No notes found' : 'Search your notes'}
              subtitle={query.trim() ? 'Try a different search term' : 'Type to search by title, content, or tags'}
            />
          }
          contentContainerStyle={styles.list}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          onScrollBeginDrag={Keyboard.dismiss}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  headerTitle: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  searchInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    height: 48,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    height: 48,
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 16,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  // Tags section
  tagsSection: {
    paddingBottom: 8,
  },
  tagsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  tagsSectionTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  clearText: {
    fontSize: 14,
    fontWeight: '600',
  },
  tagsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  tagColorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  tagPillText: {
    fontSize: 14,
    fontWeight: '500',
  },
  tagPillTextActive: {
    fontWeight: '700',
  },
  tagCountBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 22,
    alignItems: 'center',
  },
  tagCountText: {
    fontSize: 11,
    fontWeight: '700',
  },
  filteredHeader: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  filteredTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  noteCardWrapper: {
    paddingHorizontal: 0,
  },
  tagsList: {
    paddingHorizontal: 20,
    paddingTop: 0,
  },
  list: {
    padding: 16,
    paddingTop: 0,
  },
});
