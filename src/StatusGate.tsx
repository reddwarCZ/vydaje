import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useStore } from './store';
import { useTheme } from './theme';

/** Obsah ukáže až po načtení dat. */
export function StatusGate({ children }: { children: ReactNode }) {
  const t = useTheme();
  const { status, reload } = useStore();
  if (status === 'ready') return children;
  return (
    <View style={[styles.center, { backgroundColor: t.bg }]}>
      {status === 'loading' ? (
        <ActivityIndicator color={t.accent} />
      ) : (
        <>
          <Text style={[styles.title, { color: t.text }]}>Výdaje se nepodařilo načíst</Text>
          <Pressable accessibilityRole="button" onPress={reload} style={[styles.retry, { backgroundColor: t.accent }]}>
            <Text style={[styles.retryText, { color: t.onAccent }]}>Zkusit znovu</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  title: { fontSize: 19, fontWeight: '600', textAlign: 'center' },
  retry: { borderRadius: 16, paddingHorizontal: 24, paddingVertical: 14, marginTop: 20 },
  retryText: { fontSize: 17, fontWeight: '600' },
});
