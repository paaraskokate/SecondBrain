import React, { useCallback } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { TagChip } from '@/src/components/tag-chip';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTagsStore } from '@/src/stores/tags-store';
import { useFoldersStore } from '@/src/stores/folders-store';
import { showConfirmDialog } from '@/src/components/confirm-dialog';

const PRESET_COLORS = [
  '#3B82F6', '#EF4444', '#22C55E', '#F59E0B',
  '#8B5CF6', '#EC4899', '#06B6D4', '#F97316',
];

export default function SettingsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { tags, loadTags, createTag, deleteTag } = useTagsStore();
  const { folders, loadFolders, createFolder, deleteFolder } = useFoldersStore();

  useFocusEffect(
    useCallback(() => {
      loadTags();
      loadFolders();
    }, [])
  );

  const handleCreateTag = () => {
    Alert.prompt(
      'New Tag',
      'Enter tag name',
      async (name) => {
        if (name?.trim()) {
          const color = PRESET_COLORS[tags.length % PRESET_COLORS.length];
          await createTag({ name: name.trim(), color });
        }
      }
    );
  };

  const handleDeleteTag = (tagId: string, tagName: string) => {
    showConfirmDialog({
      title: 'Delete Tag',
      message: `Remove "${tagName}" from all notes?`,
      confirmText: 'Delete',
      destructive: true,
      onConfirm: () => deleteTag(tagId),
    });
  };

  const handleCreateFolder = () => {
    Alert.prompt(
      'New Folder',
      'Enter folder name',
      async (name) => {
        if (name?.trim()) {
          const color = PRESET_COLORS[folders.length % PRESET_COLORS.length];
          await createFolder({ name: name.trim(), color });
        }
      }
    );
  };

  const handleDeleteFolder = (folderId: string, folderName: string) => {
    showConfirmDialog({
      title: 'Delete Folder',
      message: `Delete "${folderName}"? Notes will become unfiled.`,
      confirmText: 'Delete',
      destructive: true,
      onConfirm: () => deleteFolder(folderId),
    });
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <ThemedText style={styles.appName}>SecondBrain</ThemedText>
        <ThemedText style={[styles.version, { color: colors.muted }]}>
          Version 1.0.0
        </ThemedText>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>Tags</ThemedText>
          <Pressable onPress={handleCreateTag} style={styles.addIconButton}>
            <IconSymbol name="plus" size={20} color={colors.tint} />
          </Pressable>
        </View>
        {tags.length === 0 ? (
          <ThemedText style={[styles.emptyText, { color: colors.muted }]}>
            No tags yet
          </ThemedText>
        ) : (
          <View style={styles.tagsList}>
            {tags.map(tag => (
              <View key={tag.id} style={styles.managementRow}>
                <TagChip tag={tag} />
                <Pressable onPress={() => handleDeleteTag(tag.id, tag.name)}>
                  <IconSymbol name="trash" size={16} color={colors.destructive} />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>Folders</ThemedText>
          <Pressable onPress={handleCreateFolder} style={styles.addIconButton}>
            <IconSymbol name="plus" size={20} color={colors.tint} />
          </Pressable>
        </View>
        {folders.length === 0 ? (
          <ThemedText style={[styles.emptyText, { color: colors.muted }]}>
            No folders yet
          </ThemedText>
        ) : (
          <View style={styles.foldersList}>
            {folders.map(folder => (
              <View key={folder.id} style={[styles.managementRow, { borderBottomColor: colors.cardBorder }]}>
                <View style={styles.folderInfo}>
                  <View style={[styles.colorDot, { backgroundColor: folder.color }]} />
                  <ThemedText style={styles.folderName}>{folder.name}</ThemedText>
                  <ThemedText style={[styles.folderCount, { color: colors.muted }]}>
                    {folder.note_count} note{folder.note_count !== 1 ? 's' : ''}
                  </ThemedText>
                </View>
                <Pressable onPress={() => handleDeleteFolder(folder.id, folder.name)}>
                  <IconSymbol name="trash" size={16} color={colors.destructive} />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />

      <View style={styles.section}>
        <ThemedText style={[styles.footerText, { color: colors.muted }]}>
          Built with Expo & React Native
        </ThemedText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  section: {
    paddingVertical: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  addIconButton: {
    padding: 4,
  },
  appName: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  version: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 4,
  },
  divider: {
    height: 1,
  },
  emptyText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  tagsList: {
    gap: 8,
  },
  foldersList: {
    gap: 0,
  },
  managementRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'transparent',
  },
  folderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  folderName: {
    fontSize: 16,
    flex: 1,
  },
  folderCount: {
    fontSize: 13,
    marginRight: 12,
  },
  footerText: {
    fontSize: 13,
    textAlign: 'center',
  },
});
