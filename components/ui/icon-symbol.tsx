// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<string, ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

const MAPPING: IconMapping = {
  // Navigation
  'house.fill': 'home',
  'line.3.horizontal': 'menu',
  'chevron.right': 'chevron-right',
  'chevron.left': 'chevron-left',
  'chevron.down': 'expand-more',
  'chevron.up': 'expand-less',
  'arrow.left': 'arrow-back',

  // Documents
  'doc.text': 'description',
  'doc.text.fill': 'description',

  // Actions
  'plus': 'add',
  'trash': 'delete-outline',
  'pencil': 'edit',
  'eye': 'visibility',
  'xmark': 'close',
  'checkmark': 'check',
  'ellipsis': 'more-horiz',

  // Search
  'magnifyingglass': 'search',

  // Settings
  'gearshape': 'settings',

  // Folder
  'folder': 'folder-open',
  'folder.fill': 'folder',

  // Tags
  'tag': 'label-outline',
  'tag.fill': 'label',

  // Pin/Star/Favorite
  'pin': 'push-pin',
  'pin.fill': 'push-pin',
  'star': 'star-outline',
  'star.fill': 'star',

  // Archive
  'archivebox': 'archive',

  // Links
  'link': 'link',

  // Calendar
  'calendar': 'calendar-today',

  // Graph
  'point.3.connected.trianglepath.dotted': 'hub',

  // Send
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
};

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: string;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  const mappedName = MAPPING[name] || 'help-outline';
  return <MaterialIcons color={color} size={size} name={mappedName} style={style} />;
}
