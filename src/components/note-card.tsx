import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatRelativeDate } from '@/src/utils/dates';
import type { Note } from '@/src/types';

interface NoteCardProps {
  note: Note;
  onPress: () => void;
  onLongPress?: () => void;
}

export function NoteCard({ note, onPress, onLongPress }: NoteCardProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const contentPreview = note.content
    .replace(/[#*_`>\[\]()-]/g, '')
    .split('\n')
    .filter(line => line.trim())
    .slice(0, 2)
    .join(' ')
    .slice(0, 120);

  return (
    <Pressable onPress={onPress} onLongPress={onLongPress}>
      <ThemedView
        style={[
          styles.card,
          {
            backgroundColor: colors.cardBackground,
            borderColor: colors.cardBorder,
          },
        ]}>
        <View style={styles.header}>
          <ThemedText style={styles.title} numberOfLines={1}>
            {note.title || 'Untitled'}
          </ThemedText>
          {note.is_pinned === 1 && (
            <IconSymbol name="pin.fill" size={14} color={colors.tint} />
          )}
        </View>
        {contentPreview ? (
          <ThemedText style={[styles.preview, { color: colors.muted }]} numberOfLines={2}>
            {contentPreview}
          </ThemedText>
        ) : null}
        <ThemedText style={[styles.date, { color: colors.muted }]}>
          {formatRelativeDate(note.updated_at)}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    flex: 1,
  },
  preview: {
    fontSize: 14,
    marginTop: 4,
    lineHeight: 20,
  },
  date: {
    fontSize: 12,
    marginTop: 8,
  },
});
