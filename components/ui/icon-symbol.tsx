// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'doc.text': 'description',
  'magnifyingglass': 'search',
  'gearshape': 'settings',
  'folder': 'folder',
  'folder.fill': 'folder',
  'tag': 'label',
  'plus': 'add',
  'trash': 'delete',
  'pin': 'push-pin',
  'pin.fill': 'push-pin',
  'archivebox': 'archive',
  'pencil': 'edit',
  'eye': 'visibility',
  'link': 'link',
  'arrow.left': 'arrow-back',
  'xmark': 'close',
  'checkmark': 'check',
  'ellipsis': 'more-horiz',
} as IconMapping;

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
