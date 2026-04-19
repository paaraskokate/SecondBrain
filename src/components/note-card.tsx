import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AnimatedPressable } from '@/src/components/animated-pressable';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Simplibrutalism } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Note, Tag } from '@/src/types';
import type { FolderWithCount } from '@/src/types';
import * as TagsRepo from '@/src/database/tags-repository';
import * as FoldersRepo from '@/src/database/folders-repository';

interface NoteCardProps {
  note: Note;
  onPress: () => void;
  onLongPress?: () => void;
  onToggleFavorite?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export function NoteCard({ note, onPress, onLongPress, onToggleFavorite, onDelete }: NoteCardProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const brutalStyles = Simplibrutalism[colorScheme];
  const [tags, setTags] = useState<Tag[]>([]);
  const [folder, setFolder] = useState<FolderWithCount | null>(null);

  useEffect(() => {
    TagsRepo.getTagsForNote(note.id).then(setTags);
    if (note.folder_id) {
      FoldersRepo.getFolderById(note.folder_id).then(setFolder);
    } else {
      setFolder(null);
    }
  }, [note.id, note.folder_id]);

  const contentPreview = note.content
    .replace(/[#*_`>[\]()-]/g, '')
    .split('\n')
    .filter(line => line.trim())
    .slice(0, 3)
    .join(' ')
    .slice(0, 120);

  const isFavorite = note.is_pinned === 1;

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onLongPress={onLongPress}
      scaleTo={0.98}
    >
      <View
        style={[
          styles.card,
          brutalStyles,
          {
            backgroundColor: colors.cardBackground,
          },
        ]}
      >
        {/* Title Row */}
        <View style={styles.titleRow}>
          <ThemedText style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {note.title || 'Untitled'}
          </ThemedText>
          <AnimatedPressable
            onPress={(e) => {
              e.stopPropagation?.();
              onToggleFavorite?.(note.id);
            }}
            hitSlop={10}
            style={styles.starButton}
            scaleTo={0.8}
          >
            <IconSymbol
              name={isFavorite ? 'star.fill' : 'star'}
              size={20}
              color={isFavorite ? colors.favoriteActive : colors.favoriteInactive}
            />
          </AnimatedPressable>
        </View>

        {/* Content Preview */}
        {contentPreview ? (
          <ThemedText style={[styles.preview, { color: colors.textSecondary }]} numberOfLines={2}>
            {contentPreview}
          </ThemedText>
        ) : null}

        {/* Tags Row — colored chips with tag's own color */}
        {tags.length > 0 && (
          <View style={styles.tagsRow}>
            {tags.map(tag => (
              <View
                key={tag.id}
                style={[
                  styles.tagChip,
                  { backgroundColor: tag.color + '18' },
                ]}
              >
                <View style={[styles.tagDot, { backgroundColor: tag.color }]} />
                <ThemedText style={[styles.tagText, { color: tag.color }]}>
                  {tag.name}
                </ThemedText>
              </View>
            ))}
          </View>
        )}

        {/* Bottom Meta Row */}
        <View style={[styles.bottomRow, { borderTopColor: colors.cardBorder }]}>
          <View style={styles.bottomLeft}>
            <View style={styles.metaItem}>
              <IconSymbol name="calendar" size={13} color={colors.muted} />
              <ThemedText style={[styles.metaText, { color: colors.muted }]}>
                {formatDate(note.updated_at)}
              </ThemedText>
            </View>
            {folder && (
              <View style={styles.metaItem}>
                <View style={[styles.folderDot, { backgroundColor: folder.color }]} />
                <ThemedText style={[styles.metaText, { color: colors.muted }]}>
                  {folder.name}
                </ThemedText>
              </View>
            )}
          </View>
          {onDelete && (
            <AnimatedPressable
              onPress={(e) => {
                e.stopPropagation?.();
                onDelete(note.id);
              }}
              hitSlop={10}
              style={styles.deleteButton}
              scaleTo={0.8}
            >
              <IconSymbol name="trash" size={15} color={colors.muted} />
            </AnimatedPressable>
          )}
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
    // overflow: 'visible' allows iOS/Web drop shadows to be drawn outside
    overflow: 'visible',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    letterSpacing: -0.2,
  },
  starButton: {
    padding: 2,
  },
  preview: {
    fontSize: 13,
    lineHeight: 19,
    paddingHorizontal: 16,
    marginTop: 4,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    paddingHorizontal: 16,
    marginTop: 10,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  bottomLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
  },
  folderDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  deleteButton: {
    padding: 4,
  },
});
