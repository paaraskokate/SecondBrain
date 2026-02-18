import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import type { Tag } from '@/src/types';

interface TagChipProps {
  tag: Tag;
  onPress?: () => void;
  onRemove?: () => void;
  selected?: boolean;
  small?: boolean;
}

export function TagChip({ tag, onPress, onRemove, selected, small }: TagChipProps) {
  const bgOpacity = selected ? '33' : '1A'; // 20% or 10%

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        small && styles.chipSmall,
        { backgroundColor: tag.color + bgOpacity },
        selected && { borderColor: tag.color, borderWidth: 1.5 },
      ]}>
      <ThemedText
        style={[
          styles.label,
          small && styles.labelSmall,
          { color: tag.color },
        ]}>
        {tag.name}
      </ThemedText>
      {onRemove && (
        <Pressable onPress={onRemove} style={styles.removeButton} hitSlop={8}>
          <IconSymbol name="xmark" size={12} color={tag.color} />
        </Pressable>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipSmall: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
  },
  labelSmall: {
    fontSize: 11,
  },
  removeButton: {
    marginLeft: 2,
  },
});
