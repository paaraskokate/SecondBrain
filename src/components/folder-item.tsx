import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { FolderWithCount } from '@/src/types';

interface FolderItemProps {
  folder: FolderWithCount;
  onPress: () => void;
  onLongPress?: () => void;
}

export function FolderItem({ folder, onPress, onLongPress }: FolderItemProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={[styles.container, { borderBottomColor: colors.cardBorder }]}>
      <View style={[styles.colorDot, { backgroundColor: folder.color }]} />
      <View style={styles.info}>
        <ThemedText style={styles.name} numberOfLines={1}>
          {folder.name}
        </ThemedText>
        <ThemedText style={[styles.count, { color: colors.muted }]}>
          {folder.note_count} note{folder.note_count !== 1 ? 's' : ''}
          {folder.subfolder_count > 0 ? ` · ${folder.subfolder_count} subfolder${folder.subfolder_count !== 1 ? 's' : ''}` : ''}
        </ThemedText>
      </View>
      <IconSymbol name="chevron.right" size={16} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '500',
  },
  count: {
    fontSize: 13,
    marginTop: 2,
  },
});
