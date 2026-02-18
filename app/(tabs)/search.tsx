import React from 'react';
import { ActivityIndicator, FlatList, Keyboard, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SearchBar } from '@/src/components/search-bar';
import { NoteCard } from '@/src/components/note-card';
import { EmptyState } from '@/src/components/empty-state';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSearch } from '@/src/hooks/use-search';

export default function SearchScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const router = useRouter();
  const { results, isSearching, filters, updateFilters } = useSearch();

  const hasAnyFilter = filters.query.trim() || filters.tag_ids.length > 0 || filters.folder_id;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SearchBar
        query={filters.query}
        onQueryChange={(text) => updateFilters({ query: text })}
        selectedTagIds={filters.tag_ids}
        onTagToggle={(tagId) => {
          const next = filters.tag_ids.includes(tagId)
            ? filters.tag_ids.filter(id => id !== tagId)
            : [...filters.tag_ids, tagId];
          updateFilters({ tag_ids: next });
        }}
        selectedFolderId={filters.folder_id}
        onFolderSelect={(folderId) => updateFilters({ folder_id: folderId })}
      />

      {isSearching ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.tint} />
        </View>
      ) : !hasAnyFilter ? (
        <EmptyState
          icon="magnifyingglass"
          title="Search your notes"
          subtitle="Search by title, content, tags, or folders"
        />
      ) : results.length === 0 ? (
        <EmptyState
          icon="doc.text"
          title="No notes found"
          subtitle="Try a different search term or filter"
        />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <NoteCard
              note={item}
              onPress={() => router.push(`/note/${item.id}`)}
            />
          )}
          contentContainerStyle={styles.list}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          onScrollBeginDrag={Keyboard.dismiss}
        />
      )}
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
  list: {
    padding: 16,
    paddingTop: 8,
  },
});
