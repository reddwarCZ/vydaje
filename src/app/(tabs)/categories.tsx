import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddButton } from '../../AddButton';
import { CategoryIcon } from '../../CategoryIcon';
import { useStore } from '../../store';
import { useTheme } from '../../theme';

export default function CategoriesScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { categories } = useStore();

  return (
    <View style={styles.fill}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 92, paddingHorizontal: 20 }}>
        <Text accessibilityRole="header" style={[styles.title, { color: t.text }]}>Kategorie</Text>
        <View style={[styles.card, { backgroundColor: t.card }]}>
          {categories.map((category, index) => (
            <Pressable
              key={category.id}
              accessibilityRole="button"
              accessibilityLabel={category.name}
              accessibilityHint="Otevře úpravu kategorie"
              onPress={() => router.navigate({ pathname: '/category', params: { id: category.id } })}
              style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}>
              <CategoryIcon category={category} />
              <View style={[styles.body, index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: t.line }]}>
                <Text numberOfLines={1} style={[styles.name, { color: t.text }]}>{category.name}</Text>
                <Ionicons name="chevron-forward" size={18} color={t.muted} />
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <AddButton label="Přidat kategorii" onPress={() => router.navigate('/category')} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  title: { fontSize: 30, fontWeight: '700', letterSpacing: -0.5, marginBottom: 16 },
  card: { borderRadius: 16 },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: 14 },
  body: { flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: 60, marginLeft: 12, paddingRight: 14 },
  name: { flex: 1, fontSize: 17 },
});
