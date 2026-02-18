import React from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { TagChip } from './tag-chip';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTagsStore } from '@/src/stores/tags-store';
import { useFoldersStore } from '@/src/stores/folders-store';

interface SearchBarProps {
  query: string;
  onQueryChange: (text: string) => void;
  selectedTagIds: string[];
  onTagToggle: (tagId: string) => void;
  selectedFolderId: string | null;
  onFolderSelect: (folderId: string | null) => void;
}

export function SearchBar({
  query,
  onQueryChange,
  selectedTagIds,
  onTagToggle,
  selectedFolderId,
  onFolderSelect,
}: SearchBarProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { tags } = useTagsStore();
  const { folders } = useFoldersStore();

  return (
    <View style={styles.container}>
      <View style={[styles.inputContainer, { backgroundColor: colors.searchBackground }]}>
        <IconSymbol name="magnifyingglass" size={18} color={colors.muted} />
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholder="Search notes..."
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={onQueryChange}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
      </View>

      {(tags.length > 0 || folders.length > 0) && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersRow}
          keyboardShouldPersistTaps="always">
          {folders.map(folder => (
            <Pressable
              key={folder.id}
              onPress={() => onFolderSelect(selectedFolderId === folder.id ? null : folder.id)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: selectedFolderId === folder.id ? folder.color + '33' : colors.cardBackground,
                  borderColor: selectedFolderId === folder.id ? folder.color : colors.cardBorder,
                },
              ]}>
              <IconSymbol name="folder.fill" size={12} color={selectedFolderId === folder.id ? folder.color : colors.muted} />
              <ThemedText
                style={[
                  styles.filterChipText,
                  { color: selectedFolderId === folder.id ? folder.color : colors.text },
                ]}
                numberOfLines={1}>
                {folder.name}
              </ThemedText>
            </Pressable>
          ))}
          {tags.map(tag => (
            <TagChip
              key={tag.id}
              tag={tag}
              selected={selectedTagIds.includes(tag.id)}
              onPress={() => onTagToggle(tag.id)}
              small
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    height: 40,
  },
  input: {
    flex: 1,
    fontSize: 16,
    height: 40,
  },
  filtersRow: {
    gap: 6,
    paddingBottom: 4,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '500',
    maxWidth: 80,
  },
});
