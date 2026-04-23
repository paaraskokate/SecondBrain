import { Platform } from 'react-native';

export const Colors = {
  light: {
    // Core
    text: '#171717',
    textSecondary: '#525252',
    background: '#FFFDF8', // Warm pastel 
    tint: '#171717',
    icon: '#171717',

    // Legacy compatibility
    tabIconDefault: '#737373',
    tabIconSelected: '#171717',

    // Cards
    cardBackground: '#FFFFFF',
    cardBorder: '#171717',
    searchBackground: '#FFFFFF',

    // Status
    destructive: '#FFADAD', // Pastel Read
    success: '#CAFFBF', // Pastel green
    muted: '#A3A3A3',

    // Favorites
    favoriteActive: '#E5A100', // Rich amber gold — visible on white
    favoriteInactive: '#D4D4D4',

    // Tags
    chipBackground: '#CDB4DB', 
    chipText: '#171717',

    // Drawer
    drawerBackground: '#FFFDF8',
    drawerActiveItem: '#FFC6FF', // Pastel pink
    drawerActiveText: '#171717',
    drawerText: '#525252',
    drawerIcon: '#171717',
    drawerNewNoteButton: '#9BF6FF', // Pastel blue
    drawerNewNoteText: '#171717',

    // Knowledge graph
    graphNodeColor: '#BDB2FF',
    graphBackground: '#FFFDF8',
    graphLineColor: '#171717',
    graphText: '#171717',
    graphSubtext: '#525252',
  },
  dark: {
    // Core
    text: '#FAFAFA',
    textSecondary: '#A3A3A3',
    background: '#1A1A1A',
    tint: '#FAFAFA',
    icon: '#FAFAFA',

    // Legacy
    tabIconDefault: '#737373',
    tabIconSelected: '#FAFAFA',

    // Cards
    cardBackground: '#262626',
    cardBorder: '#FAFAFA',
    searchBackground: '#262626',

    // Status
    destructive: '#FFADAD',
    success: '#CAFFBF',
    muted: '#737373',

    // Favorites
    favoriteActive: '#FDFFB6',
    favoriteInactive: '#525252',

    // Tags
    chipBackground: '#BDB2FF',
    chipText: '#171717',

    // Drawer
    drawerBackground: '#1A1A1A',
    drawerActiveItem: '#333333',
    drawerActiveText: '#FAFAFA',
    drawerText: '#A3A3A3',
    drawerIcon: '#FAFAFA',
    drawerNewNoteButton: '#9BF6FF',
    drawerNewNoteText: '#171717',

    // Knowledge graph
    graphNodeColor: '#BDB2FF',
    graphBackground: '#1A1A1A',
    graphLineColor: '#A3A3A3',
    graphText: '#FAFAFA',
    graphSubtext: '#737373',
  },
};

export const Simplibrutalism = {
  light: {
    borderWidth: 2,
    borderRadius: 16,
    borderColor: '#171717',
    shadowColor: '#171717',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  dark: {
    borderWidth: 2,
    borderRadius: 16,
    borderColor: '#FAFAFA',
    shadowColor: '#000000',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  }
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
