import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from './theme';

export function AddButton({ label, onPress }: { label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: t.accent, opacity: pressed ? 0.85 : 1 }]}>
      <Ionicons name="add" size={24} color={t.onAccent} />
      <Text style={[styles.text, { color: t.onAccent }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute', left: 20, right: 20, bottom: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 56, borderRadius: 18,
    boxShadow: '0 6px 18px rgba(0, 0, 0, 0.18)',
  },
  text: { fontSize: 17, fontWeight: '600' },
});
