import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, SectionList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddButton } from '../../AddButton';
import { CategoryIcon } from '../../CategoryIcon';
import { formatDay, formatMoney, formatMonth, monthOf, shiftMonth } from '../../format';
import type { Expense } from '../../recurring';
import { useStore } from '../../store';
import { useTheme } from '../../theme';

const sum = (list: Expense[]) => list.reduce((total, e) => total + e.amount, 0);

export default function HomeScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { expenses, getCategory, today, month, setMonth, filter, setFilter } = useStore();

  const { total, groups, sections } = useMemo(() => {
    const inMonth = expenses.filter((e) => monthOf(e.date) === month);

    const byCategory = new Map<string, number>();
    for (const e of inMonth) {
      const { id } = getCategory(e.categoryId);
      byCategory.set(id, (byCategory.get(id) ?? 0) + e.amount);
    }

    const byDay = new Map<string, Expense[]>();
    for (const e of inMonth) {
      if (filter && getCategory(e.categoryId).id !== filter) continue;
      byDay.set(e.date, [...(byDay.get(e.date) ?? []), e]);
    }

    return {
      total: sum(inMonth),
      groups: [...byCategory].map(([id, amount]) => ({ category: getCategory(id), amount }))
        .sort((a, b) => b.amount - a.amount),
      sections: [...byDay].sort(([a], [b]) => b.localeCompare(a)).map(([date, data]) => ({ date, data })),
    };
  }, [expenses, getCategory, month, filter]);

  const isCurrentMonth = month >= monthOf(today);
  const goTo = (next: string) => {
    setMonth(next);
    setFilter(null);
  };

  return (
    <View style={[styles.fill, { backgroundColor: t.bg }]}>
      <SectionList
        sections={sections}
        extraData={today}
        keyExtractor={(e) => e.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 92, paddingHorizontal: 20 }}
        ListHeaderComponent={
          <View>
            <View style={styles.monthRow}>
              <Pressable
                accessibilityRole="button" accessibilityLabel="Předchozí měsíc"
                onPress={() => goTo(shiftMonth(month, -1))} style={[styles.arrow, { marginLeft: -12 }]}>
                <Ionicons name="chevron-back" size={22} color={t.accent} />
              </Pressable>
              <Text accessibilityRole="header" style={[styles.month, { color: t.text }]}>{formatMonth(month)}</Text>
              <Pressable
                accessibilityRole="button" accessibilityLabel="Další měsíc"
                accessibilityState={{ disabled: isCurrentMonth }} disabled={isCurrentMonth}
                onPress={() => goTo(shiftMonth(month, 1))}
                style={[styles.arrow, { marginRight: -12, opacity: isCurrentMonth ? 0.25 : 1 }]}>
                <Ionicons name="chevron-forward" size={22} color={t.accent} />
              </Pressable>
            </View>

            <Text style={[styles.caption, { color: t.muted }]}>Utraceno</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.total, { color: t.text }]}>
              {formatMoney(total)}
            </Text>

            {groups.length > 0 && (
              <>
                <View style={styles.bar} accessible={false}>
                  {groups.map(({ category, amount }) => (
                    <View
                      key={category.id}
                      style={{
                        flexGrow: amount / total, flexBasis: 0, minWidth: 3, backgroundColor: category.color,
                        opacity: filter && filter !== category.id ? 0.25 : 1,
                      }}
                    />
                  ))}
                </View>
                <ScrollView
                  horizontal showsHorizontalScrollIndicator={false}
                  style={styles.chips} contentContainerStyle={styles.chipsContent}>
                  {groups.map(({ category, amount }) => {
                    const selected = filter === category.id;
                    return (
                      <Pressable
                        key={category.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        accessibilityLabel={`${category.name}, ${formatMoney(amount)}`}
                        onPress={() => setFilter(selected ? null : category.id)}
                        style={[styles.chip, { backgroundColor: t.card, borderColor: selected ? category.color : t.card }]}>
                        <View style={styles.chipTop}>
                          <View style={[styles.dot, { backgroundColor: category.color }]} />
                          <Text style={[styles.chipName, { color: t.muted }]}>{category.name}</Text>
                        </View>
                        <Text style={[styles.chipAmount, { color: t.text }]}>{formatMoney(amount)}</Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={44} color={t.muted} />
            <Text style={[styles.emptyTitle, { color: t.text }]}>Zatím žádné výdaje</Text>
            <Text style={[styles.emptyText, { color: t.muted }]}>Přidejte první výdaj tlačítkem dole.</Text>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.dayRow}>
            <Text accessibilityRole="header" style={[styles.day, { color: t.text }]}>{formatDay(section.date)}</Text>
            <Text style={[styles.dayTotal, { color: t.muted }]}>{formatMoney(sum(section.data))}</Text>
          </View>
        )}
        renderItem={({ item, index, section }) => {
          const category = getCategory(item.categoryId);
          const first = index === 0;
          const last = index === section.data.length - 1;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={[category.name, item.note, formatMoney(item.amount), item.ruleId && 'pravidelný výdaj'].filter(Boolean).join(', ')}
              accessibilityHint="Otevře úpravu výdaje"
              onPress={() => router.navigate({ pathname: '/form', params: { expense: item.id } })}
              style={({ pressed }) => [
                styles.row,
                { backgroundColor: t.card, opacity: pressed ? 0.7 : 1 },
                first && styles.rowFirst,
                last && styles.rowLast,
              ]}>
              <CategoryIcon category={category} />
              <View style={[styles.rowBody, !last && { borderColor: t.line, borderBottomWidth: StyleSheet.hairlineWidth }]}>
                <View style={styles.rowText}>
                  <View style={styles.rowTop}>
                    <Text numberOfLines={1} style={[styles.rowTitle, { color: t.text }]}>{category.name}</Text>
                    {item.ruleId ? <Ionicons name="repeat" size={15} color={t.muted} /> : null}
                  </View>
                  {item.note ? (
                    <Text numberOfLines={1} style={[styles.rowNote, { color: t.muted }]}>{item.note}</Text>
                  ) : null}
                </View>
                <Text style={[styles.rowAmount, { color: t.text }]}>{formatMoney(item.amount)}</Text>
              </View>
            </Pressable>
          );
        }}
      />

      <AddButton label="Přidat výdaj" onPress={() => router.navigate('/form')} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  month: { fontSize: 17, fontWeight: '600' },
  caption: { fontSize: 15, marginTop: 16 },
  total: { fontSize: 44, fontWeight: '700', letterSpacing: -1, fontVariant: ['tabular-nums'] },
  bar: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2, marginTop: 14 },
  chips: { marginHorizontal: -20, marginTop: 14 },
  chipsContent: { paddingHorizontal: 20, gap: 8 },
  chip: { borderRadius: 14, borderWidth: 2, paddingHorizontal: 12, paddingVertical: 9 },
  chipTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  chipName: { fontSize: 13 },
  chipAmount: { fontSize: 16, fontWeight: '600', marginTop: 3, fontVariant: ['tabular-nums'] },
  dayRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 24, marginBottom: 8 },
  day: { fontSize: 17, fontWeight: '600' },
  dayTotal: { fontSize: 15, fontVariant: ['tabular-nums'] },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: 14 },
  rowFirst: { borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  rowLast: { borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
  rowBody: { flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: 64, marginLeft: 12, paddingRight: 14, paddingVertical: 10 },
  rowText: { flex: 1, marginRight: 12 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowTitle: { flexShrink: 1, fontSize: 17 },
  rowNote: { fontSize: 14, marginTop: 2 },
  rowAmount: { fontSize: 17, fontWeight: '600', fontVariant: ['tabular-nums'] },
  empty: { alignItems: 'center', paddingTop: 72 },
  emptyTitle: { fontSize: 19, fontWeight: '600', marginTop: 14, textAlign: 'center' },
  emptyText: { fontSize: 16, marginTop: 6, textAlign: 'center' },
});
