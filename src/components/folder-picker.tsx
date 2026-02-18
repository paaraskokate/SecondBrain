import React, { useEffect } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useFoldersStore } from '@/src/stores/folders-store';
import type { FolderWithCount } from '@/src/types';

interface FolderPickerProps {
  visible: boolean;
  selectedFolderId: string | null;
  onSelect: (folderId: string | null) => void;
  onClose: () => void;
}

export function FolderPicker({ visible, selectedFolderId, onSelect, onClose }: FolderPickerProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { folders, loadFolders } = useFoldersStore();

  useEffect(() => {
    if (visible) {
      loadFolders();
    }
  }, [visible]);

  const handleSelect = (folderId: string | null) => {
    onSelect(folderId);
    onClose();
  };

  const renderFolder = (folder: FolderWithCount, depth: number = 0) => {
    const isSelected = selectedFolderId === folder.id;
    return (
      <Pressable
        key={folder.id}
        onPress={() => handleSelect(folder.id)}
        style={[styles.folderRow, { borderBottomColor: colors.cardBorder, paddingLeft: 16 + depth * 20 }]}>
        <View style={[styles.colorDot, { backgroundColor: folder.color }]} />
        <ThemedText style={styles.folderName} numberOfLines={1}>
          {folder.name}
        </ThemedText>
        {isSelected && (
          <IconSymbol name="checkmark" size={20} color={colors.tint} />
        )}
      </Pressable>
    );
  };

  // Build hierarchy: root folders first, then recursively render children
  const rootFolders = folders.filter(f => f.parent_id === null);
  const childrenOf = (parentId: string) => folders.filter(f => f.parent_id === parentId);

  const renderHierarchy = (folder: FolderWithCount, depth: number): React.ReactNode[] => {
    const elements: React.ReactNode[] = [renderFolder(folder, depth)];
    const children = childrenOf(folder.id);
    for (const child of children) {
      elements.push(...renderHierarchy(child, depth + 1));
    }
    return elements;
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
          <ThemedText style={styles.headerTitle}>Select Folder</ThemedText>
          <View style={{ width: 50 }} />
        </View>

        <Pressable
          onPress={() => handleSelect(null)}
          style={[styles.folderRow, { borderBottomColor: colors.cardBorder }]}>
          <IconSymbol name="doc.text" size={16} color={colors.muted} />
          <ThemedText style={styles.folderName}>No Folder (Unfiled)</ThemedText>
          {selectedFolderId === null && (
            <IconSymbol name="checkmark" size={20} color={colors.tint} />
          )}
        </Pressable>

        <View style={styles.list}>
          {rootFolders.map(folder => renderHierarchy(folder, 0))}
        </View>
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
  list: {
    flex: 1,
  },
  folderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  folderName: {
    flex: 1,
    fontSize: 16,
  },
});
