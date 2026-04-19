import React, { useCallback, useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { PromptModal } from '@/src/components/prompt-modal';
import { Colors, Simplibrutalism } from '@/constants/theme';
import { AnimatedPressable } from '@/src/components/animated-pressable';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useFoldersStore } from '@/src/stores/folders-store';

const PRESET_COLORS = [
  '#3B82F6', '#EF4444', '#22C55E', '#F59E0B',
  '#8B5CF6', '#EC4899', '#06B6D4', '#F97316',
];

export default function FoldersModalScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const brutalStyles = Simplibrutalism[colorScheme];
  const { folders, loadFolders, createFolder } = useFoldersStore();
  const [showFolderPrompt, setShowFolderPrompt] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadFolders();
    }, [])
  );

  const handleAddFolder = async (name: string) => {
    setShowFolderPrompt(false);
    const color = PRESET_COLORS[folders.length % PRESET_COLORS.length];
    await createFolder({ name, color });
  };

  const handleFolderPress = (folderId: string) => {
    router.back();
    setTimeout(() => {
      router.push(`/folder/${folderId}`);
    }, 100);
  };

  return (
    <View style={styles.overlay}>
      <Animated.View entering={FadeIn} style={StyleSheet.absoluteFill}>
        <Pressable style={styles.backdrop} onPress={() => router.back()} />
      </Animated.View>

      <Animated.View 
        style={[styles.sheet, brutalStyles, { backgroundColor: colors.drawerBackground }]}
      >
        <View style={styles.dragHandleContainer}>
          <View style={[styles.dragHandle, { backgroundColor: colors.cardBorder }]} />
        </View>

        <View style={styles.header}>
          <ThemedText style={[styles.title, { color: colors.text }]}>Folders</ThemedText>
        </View>

        <View style={styles.foldersList}>
          {folders
            .filter((f) => f.parent_id === null)
            .map((folder) => (
              <AnimatedPressable
                key={folder.id}
                onPress={() => handleFolderPress(folder.id)}
                style={styles.folderItem}
              >
                <View style={[styles.folderDot, { backgroundColor: folder.color }]} />
                <ThemedText style={[styles.folderName, { color: colors.text }]} numberOfLines={1}>
                  {folder.name}
                </ThemedText>
              </AnimatedPressable>
            ))}
          <AnimatedPressable
            onPress={() => setShowFolderPrompt(true)}
            style={styles.addFolderItem}
          >
            <IconSymbol name="plus" size={14} color={colors.muted} />
            <ThemedText style={[styles.addFolderText, { color: colors.muted }]}>
              Add Folder
            </ThemedText>
          </AnimatedPressable>
        </View>
      </Animated.View>

      <PromptModal
        visible={showFolderPrompt}
        title="New Folder"
        message="Enter a name for your new root folder"
        placeholder="Folder name"
        confirmText="Create"
        onConfirm={handleAddFolder}
        onCancel={() => setShowFolderPrompt(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomWidth: 0,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderTopWidth: 2,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  dragHandleContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  foldersList: {
    gap: 8,
  },
  folderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  folderDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  folderName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  addFolderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  addFolderText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
