import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CATEGORY_COLORS, CATEGORY_ICONS, FALLBACK_ID, type Category } from '../categories';
import { CategoryIcon } from '../CategoryIcon';
import { FormHeader } from '../FormHeader';
import { StatusGate } from '../StatusGate';
import { useStore } from '../store';
import { useTheme } from '../theme';

/** Parametr `id` = kategorie k úpravě, bez něj nová. */
export default function CategoryRoute() {
  return (
    <StatusGate>
      <CategoryForm />
    </StatusGate>
  );
}

const newId = () => `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const same = (a: string, b: string) => a.trim().toLocaleLowerCase('cs') === b.trim().toLocaleLowerCase('cs');

const countExpenses = (n: number) => `${n} ${n === 1 ? 'výdaj' : n >= 2 && n <= 4 ? 'výdaje' : 'výdajů'}`;

function CategoryForm() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { categories, expenses, rules, getCategory, update, filter, setFilter } = useStore();

  // Zapamatuje se při otevření, aby se formulář po smazání nepřekreslil na prázdný.
  const [original] = useState(() => categories.find((c) => c.id === id));
  const [name, setName] = useState(original?.name ?? '');
  const [icon, setIcon] = useState<Category['icon']>(original?.icon ?? 'pricetag');
  const [color, setColor] = useState(
    () =>
      original?.color ??
      (CATEGORY_COLORS.find(({ value }) => !categories.some((c) => c.color === value)) ?? CATEGORY_COLORS[0]).value,
  );
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/categories'));

  const run = async (action: () => Promise<void>, failure: string) => {
    if (busy) return;
    setBusy(true);
    try {
      await action();
      close();
    } catch {
      setError(failure);
      setBusy(false);
    }
  };

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return setError('Zadejte název kategorie.');
    if (categories.some((c) => c.id !== original?.id && same(c.name, trimmed))) {
      return setError('Kategorie s tímto názvem už existuje.');
    }
    const saved: Category = { id: original?.id ?? newId(), name: trimmed, icon, color };
    run(
      () =>
        update((d) => {
          if (original) return { ...d, categories: d.categories.map((c) => (c.id === saved.id ? saved : c)) };
          // Nová se zařadí před „Ostatní“, které zůstávají na konci.
          const isFallback = (c: Category) => c.id === FALLBACK_ID;
          return {
            ...d,
            categories: [...d.categories.filter((c) => !isFallback(c)), saved, ...d.categories.filter(isFallback)],
          };
        }),
      'Kategorii se nepodařilo uložit. Zkuste to znovu.',
    );
  };

  const remove = () =>
    run(async () => {
      const move = <T extends { categoryId: string }>(item: T): T =>
        item.categoryId === original?.id ? { ...item, categoryId: FALLBACK_ID } : item;
      await update((d) => ({
        expenses: d.expenses.map(move),
        rules: d.rules.map(move),
        categories: d.categories.filter((c) => c.id !== original?.id),
      }));
      if (filter === original?.id) setFilter(null);
    }, 'Kategorii se nepodařilo smazat. Zkuste to znovu.');

  const usedBy = expenses.filter((e) => e.categoryId === original?.id).length;
  const usedByRules = rules.filter((r) => r.categoryId === original?.id).length;
  const fallbackName = getCategory(FALLBACK_ID).name;

  return (
    <View style={[styles.fill, { backgroundColor: t.bg }]}>
      <FormHeader
        title={original ? 'Upravit kategorii' : 'Nová kategorie'}
        ready={name.trim() !== ''}
        onCancel={close}
        onSave={submit}
      />
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 32 }}>
        <View style={[styles.card, styles.nameRow, { backgroundColor: t.card }]}>
          <CategoryIcon category={{ id: '', name, icon, color }} size={48} />
          <TextInput
            accessibilityLabel="Název kategorie"
            autoFocus={!original}
            placeholder="Název kategorie"
            placeholderTextColor={t.muted}
            selectionColor={t.accent}
            maxLength={24}
            returnKeyType="done"
            value={name}
            onChangeText={(text) => {
              setName(text);
              setError('');
            }}
            style={[styles.name, { color: t.text }]}
          />
        </View>

        {error ? (
          <Text accessibilityRole="alert" style={[styles.error, { color: t.danger }]}>{error}</Text>
        ) : null}

        <Text accessibilityRole="header" style={[styles.heading, { color: t.text }]}>Barva</Text>
        <View style={[styles.card, styles.grid, { backgroundColor: t.card }]}>
          {CATEGORY_COLORS.map(({ value, label }) => {
            const selected = value === color;
            return (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityState={{ selected }}
                onPress={() => {
                  Keyboard.dismiss();
                  setColor(value);
                }}
                style={styles.cell}>
                <View style={[styles.swatch, { backgroundColor: value }]}>
                  {selected && <Ionicons name="checkmark" size={22} color="#FFFFFF" />}
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text accessibilityRole="header" style={[styles.heading, { color: t.text }]}>Ikona</Text>
        <View style={[styles.card, styles.grid, { backgroundColor: t.card }]}>
          {CATEGORY_ICONS.map((option) => {
            const selected = option.name === icon;
            return (
              <Pressable
                key={option.name}
                accessibilityRole="button"
                accessibilityLabel={option.label}
                accessibilityState={{ selected }}
                onPress={() => {
                  Keyboard.dismiss();
                  setIcon(option.name);
                }}
                style={styles.cell}>
                <View style={[styles.iconBox, selected && { backgroundColor: color }]}>
                  <Ionicons name={option.name} size={23} color={selected ? '#FFFFFF' : t.muted} />
                </View>
              </Pressable>
            );
          })}
        </View>

        {original?.id === FALLBACK_ID && (
          <Text style={[styles.hint, { color: t.muted }]}>
            Tuhle kategorii nejde smazat, přesouvají se do ní výdaje ze smazaných kategorií.
          </Text>
        )}

        {original && original.id !== FALLBACK_ID && (
          <>
            {confirming && usedBy + usedByRules > 0 && (
              <Text style={[styles.hint, { color: t.text }]}>
                {`Do kategorie ${fallbackName} se přesune: ${[
                  usedBy && countExpenses(usedBy),
                  usedByRules && `${usedByRules}× pravidelná platba`,
                ].filter(Boolean).join(', ')}. Částky se nezmění.`}
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              onPress={() => (confirming ? remove() : setConfirming(true))}
              style={[styles.delete, { backgroundColor: confirming ? t.danger : t.card }]}>
              <Text style={[styles.deleteText, { color: confirming ? t.card : t.danger }]}>
                {confirming ? 'Opravdu smazat?' : 'Smazat kategorii'}
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  card: { borderRadius: 16 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  name: { flex: 1, minWidth: 0, fontSize: 20, fontWeight: '600', minHeight: 48, padding: 0 },
  error: { fontSize: 15, marginTop: 12 },
  heading: { fontSize: 17, fontWeight: '600', marginTop: 24, marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 8 },
  cell: { width: '16.666%', height: 52, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  iconBox: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  hint: { fontSize: 15, lineHeight: 21, marginTop: 20 },
  delete: { borderRadius: 16, minHeight: 52, alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  deleteText: { fontSize: 17 },
});
