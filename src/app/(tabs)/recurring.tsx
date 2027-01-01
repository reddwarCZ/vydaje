import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddButton } from '../../AddButton';
import { CategoryIcon } from '../../CategoryIcon';
import { formatDate, formatMoney } from '../../format';
import type { Period, Rule } from '../../recurring';
import { useStore } from '../../store';
import { useTheme } from '../../theme';

const sum = (rules: Rule[]) => rules.reduce((total, r) => total + r.amount, 0);

const GROUPS: { period: Period; title: string; label: string }[] = [
  { period: 'month', title: 'Každý měsíc', label: 'Měsíčně' },
  { period: 'year', title: 'Každý rok', label: 'Ročně' },
];

export default function RecurringScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { rules, update, getCategory } = useStore();
  const [confirming, setConfirming] = useState<string | null>(null);
  const [error, setError] = useState(false);

  const remove = async (id: string) => {
    try {
      await update((d) => ({ ...d, rules: d.rules.filter((r) => r.id !== id) }));
      setError(false);
      setConfirming(null);
    } catch {
      setError(true);
    }
  };

  return (
    <View style={styles.fill}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 92, paddingHorizontal: 20 }}>
        <Text accessibilityRole="header" style={[styles.title, { color: t.text }]}>Pravidelné výdaje</Text>

        {rules.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="repeat" size={44} color={t.muted} />
            <Text style={[styles.emptyTitle, { color: t.text }]}>Žádné pravidelné výdaje</Text>
            <Text style={[styles.emptyText, { color: t.muted }]}>
              Přidejte třeba nájem nebo předplatné. Každý měsíc nebo rok se pak započítá sám.
            </Text>
          </View>
        )}

        {GROUPS.map(({ period, title, label }) => {
          const group = rules.filter((r) => r.period === period).sort((a, b) => a.next.localeCompare(b.next));
          if (!group.length) return null;
          return (
            <View key={period}>
              <View style={styles.groupRow}>
                <Text accessibilityRole="header" style={[styles.groupTitle, { color: t.text }]}>{title}</Text>
                <Text style={[styles.groupTotal, { color: t.text }]}>{formatMoney(sum(group))}</Text>
              </View>
              <View style={[styles.card, { backgroundColor: t.card }]}>
                {group.map((rule, index) => {
                  const category = getCategory(rule.categoryId);
                  const name = rule.note || category.name;
                  return (
                    <View
                      key={rule.id}
                      style={index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: t.line }}>
                      <View style={styles.row}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`${name}, ${formatMoney(rule.amount)}, ${label.toLowerCase()}, další platba ${formatDate(rule.next)}`}
                          accessibilityHint="Otevře úpravu pravidelného výdaje"
                          onPress={() => router.navigate({ pathname: '/form', params: { rule: rule.id } })}
                          style={({ pressed }) => [styles.main, { opacity: pressed ? 0.7 : 1 }]}>
                          <CategoryIcon category={category} />
                          <View style={styles.body}>
                            <View style={styles.top}>
                              <Text numberOfLines={1} style={[styles.name, { color: t.text }]}>{name}</Text>
                              <Text style={[styles.amount, { color: t.text }]}>{formatMoney(rule.amount)}</Text>
                            </View>
                            <Text style={[styles.detail, { color: t.muted }]}>
                              {label}, další {formatDate(rule.next)}
                            </Text>
                          </View>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Smazat pravidelný výdaj ${name}`}
                          onPress={() => {
                            setError(false);
                            setConfirming(confirming === rule.id ? null : rule.id);
                          }}
                          style={styles.trash}>
                          <Ionicons name="trash-outline" size={20} color={t.muted} />
                        </Pressable>
                      </View>

                      {confirming === rule.id && (
                        <View style={styles.confirm}>
                          <Text style={[styles.detail, { color: error ? t.danger : t.text }]}>
                            {error
                              ? 'Smazání se nepovedlo. Zkuste to znovu.'
                              : 'Další platby se už nezapočítají. Dosavadní výdaje zůstanou.'}
                          </Text>
                          <View style={styles.confirmRow}>
                            <Pressable
                              accessibilityRole="button"
                              onPress={() => setConfirming(null)}
                              style={[styles.confirmButton, { backgroundColor: t.bg }]}>
                              <Text style={[styles.confirmText, { color: t.text }]}>Ponechat</Text>
                            </Pressable>
                            <Pressable
                              accessibilityRole="button"
                              onPress={() => remove(rule.id)}
                              style={[styles.confirmButton, { backgroundColor: t.danger }]}>
                              <Text style={[styles.confirmText, { color: t.card }]}>Smazat</Text>
                            </Pressable>
                          </View>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>

      <AddButton
        label="Přidat pravidelný výdaj"
        onPress={() => router.navigate({ pathname: '/form', params: { repeat: '1' } })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  title: { fontSize: 30, fontWeight: '700', letterSpacing: -0.5 },
  groupRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 24, marginBottom: 8 },
  groupTitle: { fontSize: 17, fontWeight: '600' },
  groupTotal: { fontSize: 17, fontWeight: '600', fontVariant: ['tabular-nums'] },
  card: { borderRadius: 16 },
  row: { flexDirection: 'row', alignItems: 'center' },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingVertical: 12 },
  body: { flex: 1, marginLeft: 12 },
  top: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  name: { flex: 1, fontSize: 17 },
  amount: { fontSize: 17, fontWeight: '600', fontVariant: ['tabular-nums'] },
  detail: { fontSize: 14, marginTop: 3, lineHeight: 19 },
  trash: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  confirm: { paddingHorizontal: 14, paddingBottom: 14 },
  confirmRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  confirmButton: { flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  confirmText: { fontSize: 16, fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: 72, paddingHorizontal: 12 },
  emptyTitle: { fontSize: 19, fontWeight: '600', marginTop: 14, textAlign: 'center' },
  emptyText: { fontSize: 16, marginTop: 6, textAlign: 'center', lineHeight: 22 },
});
