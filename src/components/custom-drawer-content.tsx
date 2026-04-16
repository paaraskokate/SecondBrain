import React, { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { PromptModal } from '@/src/components/prompt-modal';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useFoldersStore } from '@/src/stores/folders-store';
import type { DrawerContentComponentProps } from '@react-navigation/drawer';

const PRESET_COLORS = [
  '#3B82F6', '#EF4444', '#22C55E', '#F59E0B',
  '#8B5CF6', '#EC4899', '#06B6D4', '#F97316',
];

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'All Notes', icon: 'doc.text', route: 'all-notes' },
  { label: 'Knowledge Graph', icon: 'point.3.connected.trianglepath.dotted', route: 'knowledge-graph' },
  { label: 'Search', icon: 'magnifyingglass', route: 'search' },
  { label: 'Favorites', icon: 'star', route: 'favorites' },
];

export function CustomDrawerContent(props: DrawerContentComponentProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const router = useRouter();
  const { folders, loadFolders, createFolder } = useFoldersStore();
  const [foldersExpanded, setFoldersExpanded] = useState(true);
  const [showFolderPrompt, setShowFolderPrompt] = useState(false);

  const currentRoute = props.state.routes[props.state.index]?.name ?? '';

  useFocusEffect(
    useCallback(() => {
      loadFolders();
    }, [])
  );

  const handleNavPress = (route: string) => {
    props.navigation.closeDrawer();
    router.replace(`/(drawer)/${route}` as any);
  };

  const handleNewNote = () => {
    props.navigation.closeDrawer();
    router.push('/note/create');
  };

  const handleAddFolder = async (name: string) => {
    setShowFolderPrompt(false);
    const color = PRESET_COLORS[folders.length % PRESET_COLORS.length];
    await createFolder({ name, color });
  };

  const handleFolderPress = (folderId: string) => {
    props.navigation.closeDrawer();
    router.push(`/folder/${folderId}`);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.drawerBackground }]}>
      {/* Brand Header */}
      <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
        <View style={styles.logoRow}>
          <View style={[styles.logoBadge, { backgroundColor: colors.tint + '18' }]}>
            <IconSymbol name="doc.text" size={20} color={colors.tint} />
          </View>
          <ThemedText style={[styles.title, { color: colors.text }]}>
            Second Brain
          </ThemedText>
        </View>
      </View>

      {/* New Note Button */}
      <View style={styles.newNoteWrapper}>
        <Pressable
          onPress={handleNewNote}
          style={({ pressed }) => [
            styles.newNoteButton,
            { backgroundColor: colors.drawerNewNoteButton },
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
          ]}
        >
          <IconSymbol name="plus" size={18} color={colors.drawerNewNoteText} />
          <ThemedText style={[styles.newNoteText, { color: colors.drawerNewNoteText }]}>
            New Note
          </ThemedText>
        </Pressable>
      </View>

      {/* Navigation */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = currentRoute === item.route;
          return (
            <Pressable
              key={item.route}
              onPress={() => handleNavPress(item.route)}
              style={({ pressed }) => [
                styles.navItem,
                isActive && [styles.navItemActive, { backgroundColor: colors.drawerActiveItem }],
                pressed && !isActive && { backgroundColor: colors.cardBorder + '40' },
              ]}
            >
              <IconSymbol
                name={item.icon as any}
                size={20}
                color={isActive ? colors.drawerActiveText : colors.drawerIcon}
              />
              <ThemedText
                style={[
                  styles.navItemText,
                  { color: isActive ? colors.drawerActiveText : colors.drawerText },
                  isActive && styles.navItemTextActive,
                ]}
              >
                {item.label}
              </ThemedText>
            </Pressable>
          );
        })}

        {/* Divider */}
        <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />

        {/* Folders Section */}
        <Pressable
          onPress={() => setFoldersExpanded(!foldersExpanded)}
          style={styles.foldersHeader}
        >
          <IconSymbol
            name={foldersExpanded ? 'chevron.down' : 'chevron.right'}
            size={16}
            color={colors.drawerIcon}
          />
          <IconSymbol name="folder" size={18} color={colors.drawerIcon} />
          <ThemedText style={[styles.foldersTitle, { color: colors.drawerText }]}>
            Folders
          </ThemedText>
        </Pressable>

        {foldersExpanded && (
          <View style={styles.foldersList}>
            {folders
              .filter(f => f.parent_id === null)
              .map(folder => (
                <Pressable
                  key={folder.id}
                  onPress={() => handleFolderPress(folder.id)}
                  style={({ pressed }) => [
                    styles.folderItem,
                    pressed && { backgroundColor: colors.cardBorder + '40' },
                  ]}
                >
                  <View style={[styles.folderDot, { backgroundColor: folder.color }]} />
                  <ThemedText
                    style={[styles.folderName, { color: colors.drawerText }]}
                    numberOfLines={1}
                  >
                    {folder.name}
                  </ThemedText>
                </Pressable>
              ))}
            <Pressable
              onPress={() => setShowFolderPrompt(true)}
              style={({ pressed }) => [
                styles.addFolderItem,
                pressed && { opacity: 0.7 },
              ]}
            >
              <IconSymbol name="plus" size={14} color={colors.muted} />
              <ThemedText style={[styles.addFolderText, { color: colors.muted }]}>
                Add Folder
              </ThemedText>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* Cross-platform folder creation modal */}
      <PromptModal
        visible={showFolderPrompt}
        title="New Folder"
        message="Enter a name for your new folder"
        placeholder="Folder name"
        confirmText="Create"
        onConfirm={handleAddFolder}
        onCancel={() => setShowFolderPrompt(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 56,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  newNoteWrapper: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  newNoteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
  },
  newNoteText: {
    fontSize: 15,
    fontWeight: '700',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 40,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 2,
  },
  navItemActive: {
    borderRadius: 12,
  },
  navItemText: {
    fontSize: 15,
    fontWeight: '500',
  },
  navItemTextActive: {
    fontWeight: '700',
  },
  divider: {
    height: 1,
    marginVertical: 14,
    marginHorizontal: 6,
  },
  foldersHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  foldersTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  foldersList: {
    paddingLeft: 16,
  },
  folderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 8,
  },
  folderDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  folderName: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  addFolderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  addFolderText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
