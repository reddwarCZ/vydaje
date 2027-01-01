import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from './theme';

type Props = { title: string; ready: boolean; onCancel: () => void; onSave: () => void };

export function FormHeader({ title, ready, onCancel, onSave }: Props) {
  const t = useTheme();
  return (
    <View style={[styles.header, { borderColor: t.line }]}>
      <Pressable accessibilityRole="button" hitSlop={12} onPress={onCancel} style={styles.side}>
        <Text style={[styles.button, { color: t.accent }]}>Zrušit</Text>
      </Pressable>
      <Text accessibilityRole="header" style={[styles.title, { color: t.text }]}>{title}</Text>
      <Pressable accessibilityRole="button" hitSlop={12} onPress={onSave} style={[styles.side, styles.right]}>
        <Text style={[styles.button, styles.bold, { color: ready ? t.accent : t.muted }]}>Uložit</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  side: { flex: 1 },
  right: { alignItems: 'flex-end' },
  button: { fontSize: 17 },
  bold: { fontWeight: '600' },
  title: { fontSize: 17, fontWeight: '600' },
});
