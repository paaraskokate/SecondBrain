import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { KnowledgeGraphView } from '@/src/components/knowledge-graph-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import * as NotesRepo from '@/src/database/notes-repository';
import * as LinksRepo from '@/src/database/links-repository';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function KnowledgeGraphScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const [noteCount, setNoteCount] = useState(0);
  const [linkCount, setLinkCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadStats();
      setRefreshKey(k => k + 1);
    }, [])
  );

  const loadStats = async () => {
    const nc = await NotesRepo.getNoteCount();
    const lc = await LinksRepo.getLinkCount();
    setNoteCount(nc);
    setLinkCount(lc);
  };

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const handleNodePress = (noteId: string) => {
    router.push(`/note/${noteId}`);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.graphBackground }]}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={openDrawer} style={styles.menuButton} hitSlop={12}>
            <IconSymbol name="line.3.horizontal" size={26} color={colors.graphText} />
          </Pressable>
          <View style={styles.headerTextContainer}>
            <View style={styles.titleRow}>
              <IconSymbol name="point.3.connected.trianglepath.dotted" size={22} color={colors.graphNodeColor} />
              <ThemedText style={[styles.headerTitle, { color: colors.graphText }]}>
                Knowledge Graph
              </ThemedText>
            </View>
            <ThemedText style={[styles.headerSubtitle, { color: colors.graphSubtext }]}>
              Visualizing {noteCount} notes and {linkCount} connections
            </ThemedText>
          </View>
        </View>

        {/* Graph */}
        <View style={styles.graphContainer}>
          <KnowledgeGraphView
            key={refreshKey}
            onNodePress={handleNodePress}
            graphNodeColor={colors.graphNodeColor}
            graphLineColor={colors.graphLineColor}
            graphTextColor={colors.graphText}
          />
        </View>

        {/* Footer tip */}
        <View style={[styles.footer, { backgroundColor: colors.graphBackground + 'CC' }]}>
          <ThemedText style={[styles.footerText, { color: colors.graphSubtext }]}>
            💡 Click on any node to open the note • Drag to explore • Scroll to zoom
          </ThemedText>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    gap: 14,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 3,
  },
  graphContainer: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});
