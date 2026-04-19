import React, { useEffect, useState, useRef } from 'react';
import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Defs, Line, Text as SvgText, G, RadialGradient, Stop, Path } from 'react-native-svg';
import * as NotesRepo from '@/src/database/notes-repository';
import * as LinksRepo from '@/src/database/links-repository';
import { ThemedText } from '@/components/themed-text';

interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  connections: number;
  radius: number;
}

interface GraphEdge {
  source: string;
  target: string;
}

interface KnowledgeGraphViewProps {
  onNodePress?: (noteId: string) => void;
  graphNodeColor?: string;
  graphLineColor?: string;
  graphTextColor?: string;
}

const NODE_PALETTE = [
  '#CDB4DB', // Pastel pink/purple
  '#FFC8DD', // Pastel pink
  '#FFAFCC', // Pastel deep pink
  '#BDE0FE', // Pastel blue
  '#A2D2FF', // Pastel deeper blue
  '#CAFFBF', // Pastel green
];

export function KnowledgeGraphView({
  onNodePress,
  graphNodeColor = '#8B5CF6',
  graphLineColor = '#404040',
  graphTextColor = '#FAFAFA',
}: KnowledgeGraphViewProps) {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const animationRef = useRef<ReturnType<typeof requestAnimationFrame> | null>(null);

  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  // Make the graph space 2.5x larger than screen to allow panning!
  const svgWidth = screenWidth * 2.5;
  const svgHeight = Math.max(800, screenHeight * 2);
  const centerX = svgWidth / 2;
  const centerY = svgHeight / 2;

  const translateX = useSharedValue(-(svgWidth / 2 - screenWidth / 2));
  const translateY = useSharedValue(-(svgHeight / 2 - screenHeight / 2));
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      startX.value = translateX.value;
      startY.value = translateY.value;
    })
    .onUpdate((e) => {
      translateX.value = Math.max(-svgWidth + screenWidth, Math.min(0, startX.value + e.translationX));
      translateY.value = Math.max(-svgHeight + screenHeight, Math.min(0, startY.value + e.translationY));
    });

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = Math.max(0.5, Math.min(savedScale.value * e.scale, 3));
    })
    .onEnd(() => {
      savedScale.value = scale.value;
    });

  const composedGesture = Gesture.Simultaneous(panGesture, pinchGesture);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  useEffect(() => {
    loadGraphData();
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const loadGraphData = async () => {
    setIsLoading(true);
    try {
      const allNotes = await NotesRepo.getAllNotes();
      const allLinks = await LinksRepo.getAllLinks();

      const connectionCount = new Map<string, number>();
      allLinks.forEach(link => {
        connectionCount.set(link.source_note_id, (connectionCount.get(link.source_note_id) || 0) + 1);
        connectionCount.set(link.target_note_id, (connectionCount.get(link.target_note_id) || 0) + 1);
      });

      const graphNodes: GraphNode[] = allNotes.map((note, i) => {
        const connections = connectionCount.get(note.id) || 0;
        const angle = (i / allNotes.length) * Math.PI * 2 - Math.PI / 2;
        // Spread further apart
        const spread = Math.min(svgWidth, svgHeight) * 0.35;
        return {
          id: note.id,
          label: note.title || 'Untitled',
          x: centerX + Math.cos(angle) * spread,
          y: centerY + Math.sin(angle) * spread,
          vx: 0,
          vy: 0,
          connections,
          radius: Math.max(24, Math.min(44, 24 + connections * 5)),
        };
      });

      const nodeIds = new Set(graphNodes.map(n => n.id));
      const graphEdges = allLinks
        .filter(l => nodeIds.has(l.source_note_id) && nodeIds.has(l.target_note_id))
        .map(l => ({ source: l.source_note_id, target: l.target_note_id }));

      setEdges(graphEdges);
      setIsLoading(false);
      runSimulation(graphNodes, graphEdges);
    } catch (err) {
      console.error('Graph load failed:', err);
      setIsLoading(false);
    }
  };

  const runSimulation = (initialNodes: GraphNode[], graphEdges: GraphEdge[]) => {
    const nodes = initialNodes.map(n => ({ ...n }));
    const maxIter = 250;

    for (let iter = 0; iter < maxIter; iter++) {
      const alpha = Math.max(0.01, (1 - iter / maxIter) ** 0.7);

      // Repulsion
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[j].x - nodes[i].x;
          const dy = nodes[j].y - nodes[i].y;
          const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
          const minDist = nodes[i].radius + nodes[j].radius + 120; // Increased spacing
          let force = (5000 * alpha) / (dist * dist);
          if (dist < minDist) force += (minDist - dist) * 0.8 * alpha;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          nodes[i].vx -= fx; nodes[i].vy -= fy;
          nodes[j].vx += fx; nodes[j].vy += fy;
        }
      }

      // Attraction
      const nodeMap = new Map(nodes.map(n => [n.id, n]));
      for (const e of graphEdges) {
        const s = nodeMap.get(e.source), t = nodeMap.get(e.target);
        if (!s || !t) continue;
        const dx = t.x - s.x, dy = t.y - s.y;
        const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
        const ideal = 200 + (s.radius + t.radius) * 0.5; // Increased link distance
        const force = (dist - ideal) * 0.012 * alpha;
        const fx = (dx / dist) * force, fy = (dy / dist) * force;
        s.vx += fx; s.vy += fy;
        t.vx -= fx; t.vy -= fy;
      }

      // Center gravity
      for (const n of nodes) {
        n.vx += (centerX - n.x) * 0.005 * alpha;
        n.vy += (centerY - n.y) * 0.005 * alpha;
        n.vx *= 0.8; n.vy *= 0.8;
        n.x += n.vx; n.y += n.vy;
        n.x = Math.max(70, Math.min(svgWidth - 70, n.x));
        n.y = Math.max(70, Math.min(svgHeight - 70, n.y));
      }
    }

    setNodes(nodes);
  };

  const handleNodePress = (nodeId: string) => {
    setSelectedNode(nodeId === selectedNode ? null : nodeId);
    onNodePress?.(nodeId);
  };

  const truncate = (s: string, max = 14) => s.length <= max ? s : s.slice(0, max - 1) + '…';

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ThemedText style={{ color: graphTextColor, fontSize: 15 }}>Loading graph…</ThemedText>
      </View>
    );
  }

  if (nodes.length === 0) {
    return (
      <View style={styles.center}>
        <ThemedText style={{ color: graphTextColor, fontSize: 15 }}>No notes yet</ThemedText>
      </View>
    );
  }

  const nodeMap = new Map(nodes.map(n => [n.id, n]));

  // Connection info for selected node
  const connectedIds = selectedNode
    ? new Set(edges
        .filter(e => e.source === selectedNode || e.target === selectedNode)
        .flatMap(e => [e.source, e.target])
        .filter(id => id !== selectedNode))
    : null;

  return (
    <View style={styles.container}>
      <GestureDetector gesture={composedGesture}>
        <Animated.View style={[{ width: svgWidth, height: svgHeight }, animatedStyle]}>
          <Svg width={svgWidth} height={svgHeight}>

        {/* Edges with animated opacity */}
        {edges.map((edge, i) => {
          const s = nodeMap.get(edge.source), t = nodeMap.get(edge.target);
          if (!s || !t) return null;

          const isConnected = selectedNode &&
            (edge.source === selectedNode || edge.target === selectedNode);
          const isDimmed = selectedNode && !isConnected;
          const lineColor = isConnected
            ? NODE_PALETTE[nodes.findIndex(n => n.id === selectedNode) % NODE_PALETTE.length]
            : graphLineColor;

          // Compute arrow
          const dx = t.x - s.x, dy = t.y - s.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const nx = dx / dist, ny = dy / dist;
          // End point at target circle edge
          const ex = t.x - nx * (t.radius + 3), ey = t.y - ny * (t.radius + 3);
          // Start at source circle edge
          const sx = s.x + nx * (s.radius + 3), sy = s.y + ny * (s.radius + 3);
          // Arrow head
          const arrowSize = isConnected ? 8 : 6;
          const ax1 = ex - nx * arrowSize - ny * arrowSize * 0.5;
          const ay1 = ey - ny * arrowSize + nx * arrowSize * 0.5;
          const ax2 = ex - nx * arrowSize + ny * arrowSize * 0.5;
          const ay2 = ey - ny * arrowSize - nx * arrowSize * 0.5;

          return (
            <G key={`e${i}`} opacity={isDimmed ? 0.08 : isConnected ? 1 : 0.3}>
              <Line
                x1={sx} y1={sy} x2={ex} y2={ey}
                stroke={lineColor}
                strokeWidth={isConnected ? 2 : 1}
              />
              {/* Arrow head */}
              <Path
                d={`M ${ex} ${ey} L ${ax1} ${ay1} L ${ax2} ${ay2} Z`}
                fill={lineColor}
              />
            </G>
          );
        })}

        {/* Nodes */}
        {nodes.map((node, idx) => {
          const color = NODE_PALETTE[idx % NODE_PALETTE.length];
          const isDimmed = selectedNode && selectedNode !== node.id && !connectedIds?.has(node.id);
          const isSelected = selectedNode === node.id;

          return (
            <G key={node.id} onPress={() => handleNodePress(node.id)} opacity={isDimmed ? 0.15 : 1}>
              {/* Selection ring */}
              {isSelected && (
                <Circle cx={node.x} cy={node.y} r={node.radius + 6}
                  fill="none" stroke={color} strokeWidth={3} strokeDasharray="6 4" opacity={1} />
              )}

              {/* Main circle brutalist */}
              <Circle cx={node.x} cy={node.y} r={node.radius}
                fill={color} stroke={graphLineColor} strokeWidth={3} />

              {/* Connection count */}
              <SvgText x={node.x} y={node.y + 5}
                fill={graphLineColor} fontSize={node.radius > 30 ? 14 : 12}
                fontWeight="700" textAnchor="middle">
                {node.connections}
              </SvgText>

              {/* Label */}
              <SvgText x={node.x} y={node.y + node.radius + 16}
                fill={graphTextColor} fontSize={11}
                fontWeight="600" textAnchor="middle" opacity={isDimmed ? 0.3 : 0.8}>
                {truncate(node.label)}
              </SvgText>
            </G>
          );
        })}
          </Svg>
        </Animated.View>
      </GestureDetector>

      {/* Legend */}
      {selectedNode && (
        <View style={styles.legendBox}>
          <ThemedText style={[styles.legendText, { color: graphTextColor }]}>
            🔗 {connectedIds?.size ?? 0} connections — tap again to deselect
          </ThemedText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  legendBox: {
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
    backgroundColor: 'rgba(23,23,23,0.85)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: '#171717',
    shadowColor: '#171717',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
