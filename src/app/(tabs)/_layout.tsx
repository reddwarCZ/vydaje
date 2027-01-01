import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';

import { StatusGate } from '../../StatusGate';
import { useTheme } from '../../theme';

export default function TabsLayout() {
  const t = useTheme();
  return (
    <StatusGate>
      <Tabs
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: t.bg },
          tabBarActiveTintColor: t.accent,
          tabBarInactiveTintColor: t.muted,
          tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line },
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Výdaje',
            tabBarIcon: ({ focused, size }) => <Ionicons name="receipt-outline" size={size} color={focused ? t.accent : t.muted} />,
          }}
        />
        <Tabs.Screen
          name="recurring"
          options={{
            title: 'Pravidelné',
            tabBarIcon: ({ focused, size }) => <Ionicons name="repeat" size={size} color={focused ? t.accent : t.muted} />,
          }}
        />
        <Tabs.Screen
          name="categories"
          options={{
            title: 'Kategorie',
            tabBarIcon: ({ focused, size }) => (
              <Ionicons name="pricetags-outline" size={size} color={focused ? t.accent : t.muted} />
            ),
          }}
        />
        <Tabs.Screen
          name="backup"
          options={{
            title: 'Záloha',
            href: Platform.OS === 'web' ? undefined : null,
            tabBarIcon: ({ focused, size }) => (
              <Ionicons name="cloud-download-outline" size={size} color={focused ? t.accent : t.muted} />
            ),
          }}
        />
      </Tabs>
    </StatusGate>
  );
}
