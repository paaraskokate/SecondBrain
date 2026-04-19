import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AnimatedPressable } from '@/src/components/animated-pressable';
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
    <AnimatedPressable
      onPress={onPress}
      style={[
        styles.chip,
        small && styles.chipSmall,
        { 
          backgroundColor: tag.color + bgOpacity,
          borderColor: tag.color,
          borderWidth: 2,
        },
        selected && { backgroundColor: tag.color + '66' },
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
        <AnimatedPressable onPress={onRemove} style={styles.removeButton} hitSlop={8} scaleTo={0.8}>
          <IconSymbol name="xmark" size={12} color={tag.color} />
        </AnimatedPressable>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  chipSmall: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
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
