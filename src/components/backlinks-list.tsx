import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useBacklinks } from '@/src/hooks/use-backlinks';
import { formatRelativeDate } from '@/src/utils/dates';

interface BacklinksListProps {
  noteId: string;
  onNavigateToNote: (noteId: string) => void;
}

export function BacklinksList({ noteId, onNavigateToNote }: BacklinksListProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { backlinks, isLoading } = useBacklinks(noteId);

  if (isLoading || backlinks.length === 0) return null;

  return (
    <View style={[styles.container, { borderTopColor: colors.cardBorder }]}>
      <View style={styles.header}>
        <IconSymbol name="link" size={16} color={colors.muted} />
        <ThemedText style={[styles.headerText, { color: colors.muted }]}>
          Backlinks ({backlinks.length})
        </ThemedText>
      </View>
      {backlinks.map(note => (
        <Pressable
          key={note.id}
          onPress={() => onNavigateToNote(note.id)}
          style={[styles.backlinkItem, { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder }]}>
          <ThemedText style={styles.backlinkTitle} numberOfLines={1}>
            {note.title || 'Untitled'}
          </ThemedText>
          <ThemedText style={[styles.backlinkPreview, { color: colors.muted }]} numberOfLines={2}>
            {note.content.replace(/[#*_`>\[\]()-]/g, '').slice(0, 100)}
          </ThemedText>
          <ThemedText style={[styles.backlinkDate, { color: colors.muted }]}>
            {formatRelativeDate(note.updated_at)}
          </ThemedText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  headerText: {
    fontSize: 14,
    fontWeight: '600',
  },
  backlinkItem: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  backlinkTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  backlinkPreview: {
    fontSize: 13,
    lineHeight: 18,
  },
  backlinkDate: {
    fontSize: 11,
    marginTop: 4,
  },
});
