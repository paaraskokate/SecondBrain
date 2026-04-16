import { Platform } from 'react-native';

export const Colors = {
  light: {
    // Core
    text: '#171717',
    textSecondary: '#525252',
    background: '#FAFAFA',
    tint: '#171717',
    icon: '#737373',

    // Legacy compatibility
    tabIconDefault: '#737373',
    tabIconSelected: '#171717',

    // Cards
    cardBackground: '#FFFFFF',
    cardBorder: '#E5E5E5',
    searchBackground: '#F5F5F5',

    // Status
    destructive: '#DC2626',
    success: '#16A34A',
    muted: '#A3A3A3',

    // Favorites
    favoriteActive: '#EAB308',
    favoriteInactive: '#D4D4D4',

    // Tags — use colored backgrounds, not dark chips
    chipBackground: '#F0F0F0',
    chipText: '#525252',

    // Drawer
    drawerBackground: '#FFFFFF',
    drawerActiveItem: '#F5F5F5',
    drawerActiveText: '#171717',
    drawerText: '#525252',
    drawerIcon: '#A3A3A3',
    drawerNewNoteButton: '#171717',
    drawerNewNoteText: '#FFFFFF',

    // Knowledge graph
    graphNodeColor: '#7C3AED',
    graphBackground: '#0A0A0A',
    graphLineColor: '#404040',
    graphText: '#FAFAFA',
    graphSubtext: '#A3A3A3',
  },
  dark: {
    // Core
    text: '#FAFAFA',
    textSecondary: '#A3A3A3',
    background: '#0A0A0A',
    tint: '#FAFAFA',
    icon: '#A3A3A3',

    // Legacy
    tabIconDefault: '#737373',
    tabIconSelected: '#FAFAFA',

    // Cards
    cardBackground: '#171717',
    cardBorder: '#262626',
    searchBackground: '#171717',

    // Status
    destructive: '#EF4444',
    success: '#22C55E',
    muted: '#737373',

    // Favorites
    favoriteActive: '#EAB308',
    favoriteInactive: '#525252',

    // Tags
    chipBackground: '#262626',
    chipText: '#D4D4D4',

    // Drawer
    drawerBackground: '#0A0A0A',
    drawerActiveItem: '#171717',
    drawerActiveText: '#FAFAFA',
    drawerText: '#A3A3A3',
    drawerIcon: '#737373',
    drawerNewNoteButton: '#FAFAFA',
    drawerNewNoteText: '#0A0A0A',

    // Knowledge graph
    graphNodeColor: '#7C3AED',
    graphBackground: '#0A0A0A',
    graphLineColor: '#404040',
    graphText: '#FAFAFA',
    graphSubtext: '#737373',
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', -apple-system, sans-serif",
    mono: "'SF Mono', SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
});
