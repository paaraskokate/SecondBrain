import React from 'react';
import { Drawer } from 'expo-router/drawer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { CustomDrawerContent } from '@/src/components/custom-drawer-content';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function DrawerLayout() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  return (
    <Drawer
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        drawerStyle: {
          width: 280,
          backgroundColor: colors.drawerBackground,
        },
        swipeEnabled: true,
        swipeEdgeWidth: 50,
      }}
    >
      <Drawer.Screen
        name="all-notes"
        options={{ title: 'All Notes' }}
      />
      <Drawer.Screen
        name="knowledge-graph"
        options={{ title: 'Knowledge Graph' }}
      />
      <Drawer.Screen
        name="search"
        options={{ title: 'Search' }}
      />
      <Drawer.Screen
        name="favorites"
        options={{ title: 'Favorites' }}
      />
    </Drawer>
  );
}
