import React from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { TagChip } from './tag-chip';
import { Colors, Simplibrutalism } from '@/constants/theme';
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
  const brutalStyles = Simplibrutalism[colorScheme];
  const { tags } = useTagsStore();
  const { folders } = useFoldersStore();

  return (
    <View style={styles.container}>
      <View style={[styles.inputContainer, brutalStyles, { backgroundColor: colors.searchBackground }]}>
        <IconSymbol name="magnifyingglass" size={18} color={colors.textSecondary} />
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
                  backgroundColor: selectedFolderId === folder.id ? folder.color + '40' : colors.cardBackground,
                  borderColor: selectedFolderId === folder.id ? folder.color : colors.cardBorder,
                  borderWidth: 2,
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
    height: 48,
  },
  input: {
    flex: 1,
    fontSize: 16,
    height: 48,
  },
  filtersRow: {
    gap: 6,
    paddingBottom: 4,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 16,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '500',
    maxWidth: 80,
  },
});
