import React, { useState, useEffect } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { TagChip } from './tag-chip';
import { Colors, Simplibrutalism } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTagsStore } from '@/src/stores/tags-store';
import type { Tag } from '@/src/types';

const PRESET_COLORS = [
  '#3B82F6', '#EF4444', '#22C55E', '#F59E0B',
  '#8B5CF6', '#EC4899', '#06B6D4', '#F97316',
];

interface TagPickerProps {
  visible: boolean;
  selectedTagIds: string[];
  onDone: (tagIds: string[]) => void;
  onClose: () => void;
}

export function TagPicker({ visible, selectedTagIds, onDone, onClose }: TagPickerProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const brutalStyles = Simplibrutalism[colorScheme];
  const { tags, loadTags, createTag } = useTagsStore();
  const [selected, setSelected] = useState<string[]>(selectedTagIds);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(PRESET_COLORS[0]);

  useEffect(() => {
    if (visible) {
      loadTags();
      setSelected(selectedTagIds);
    }
  }, [visible]);

  const toggleTag = (tagId: string) => {
    setSelected(prev =>
      prev.includes(tagId)
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
  };

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return;
    const id = await createTag({ name: newTagName.trim(), color: newTagColor });
    setSelected(prev => [...prev, id]);
    setNewTagName('');
  };

  const handleDone = () => {
    onDone(selected);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="formSheet"
      onRequestClose={onClose}>
      <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <Pressable onPress={onClose}>
            <ThemedText style={{ color: colors.tint }}>Cancel</ThemedText>
          </Pressable>
          <ThemedText style={styles.headerTitle}>Tags</ThemedText>
          <Pressable onPress={handleDone}>
            <ThemedText style={{ color: colors.tint, fontWeight: '600' }}>Done</ThemedText>
          </Pressable>
        </View>

        <View style={[styles.createSection, { borderBottomColor: colors.cardBorder }]}>
          <TextInput
            style={[styles.input, brutalStyles, { color: colors.text, backgroundColor: colors.searchBackground }]}
            placeholder="New tag name"
            placeholderTextColor={colors.muted}
            value={newTagName}
            onChangeText={setNewTagName}
            onSubmitEditing={handleCreateTag}
            returnKeyType="done"
          />
          <View style={styles.colorRow}>
            {PRESET_COLORS.map(color => (
              <Pressable
                key={color}
                onPress={() => setNewTagColor(color)}
                style={[
                  styles.colorSwatch,
                  { backgroundColor: color },
                  newTagColor === color && styles.colorSwatchSelected,
                ]}
              />
            ))}
          </View>
          {newTagName.trim() ? (
            <Pressable
              onPress={handleCreateTag}
              style={[styles.createButton, brutalStyles, { backgroundColor: colors.drawerNewNoteButton }]}>
              <ThemedText style={[styles.createButtonText, { color: colors.drawerNewNoteText }]}>Create "{newTagName.trim()}"</ThemedText>
            </Pressable>
          ) : null}
        </View>

        <FlatList
          data={tags}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => toggleTag(item.id)}
              style={[styles.tagRow, { borderBottomColor: colors.cardBorder }]}>
              <TagChip tag={item} selected={selected.includes(item.id)} />
              {selected.includes(item.id) && (
                <IconSymbol name="checkmark" size={20} color={colors.tint} />
              )}
            </Pressable>
          )}
          contentContainerStyle={styles.list}
        />
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  createSection: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  input: {
    height: 48,
    borderRadius: 16,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 8,
  },
  colorSwatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  colorSwatchSelected: {
    borderWidth: 3,
    borderColor: '#171717',
    shadowColor: '#171717',
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  createButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  createButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  list: {
    paddingVertical: 8,
  },
  tagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
  },
});
