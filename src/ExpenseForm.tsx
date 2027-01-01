import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Keyboard, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryIcon } from './CategoryIcon';
import { DateField } from './DateField';
import { cleanAmountInput, daysAgo, formatDate, monthOf, parseAmount, toAmountInput } from './format';
import { dayOf, dueDates, nextDate, type Expense, type Period, type Rule } from './recurring';
import { FormHeader } from './FormHeader';
import { useStore } from './store';
import { useTheme } from './theme';

export type FormTarget =
  | { kind: 'new'; repeat: boolean }
  | { kind: 'expense'; expense: Expense }
  | { kind: 'rule'; rule: Rule };

type Props = { target: FormTarget; onClose: () => void; onAddCategory: () => void };

const PERIODS: { id: Period; label: string }[] = [
  { id: 'month', label: 'Měsíčně' },
  { id: 'year', label: 'Ročně' },
];

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function ExpenseForm({ target, onClose, onAddCategory }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { rules, categories, update, setMonth, filter, setFilter } = useStore();

  const expense = target.kind === 'expense' ? target.expense : null;
  const rule = target.kind === 'rule' ? target.rule : null;
  const initial = expense ?? rule;
  const today = daysAgo(0);
  // Výdaj z pravidelné platby se upravuje sám za sebe, opakování má vlastní formulář.
  const linked = !!expense?.ruleId && rules.some((r) => r.id === expense.ruleId);

  const [amount, setAmount] = useState(initial ? toAmountInput(initial.amount) : '');
  const [date, setDate] = useState(expense?.date ?? rule?.next ?? today);
  const [repeat, setRepeat] = useState(target.kind === 'new' && target.repeat);
  const [period, setPeriod] = useState<Period>(rule?.period ?? 'month');
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? '');
  const [note, setNote] = useState(initial?.note ?? '');
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const hellers = parseAmount(amount);
  const complete = hellers > 0 && categoryId !== '';

  const run = async (action: () => Promise<void>, failure: string) => {
    if (busy) return;
    setBusy(true);
    try {
      await action();
      if (Platform.OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      onClose();
    } catch {
      setError(failure);
      setBusy(false);
    }
  };

  const submit = () => {
    if (!hellers) return setError('Zadejte částku.');
    if (!categoryId) {
      Keyboard.dismiss();
      return setError('Vyberte kategorii.');
    }
    run(save, 'Výdaj se nepodařilo uložit. Zkuste to znovu.');
  };

  const save = async () => {
    const values = { amount: hellers, categoryId, note: note.trim() };

    if (rule) {
      const moved = date !== rule.next ? { next: date, anchorDay: dayOf(date) } : {};
      await update((d) => ({
        ...d,
        rules: d.rules.map((r) => (r.id === rule.id ? { ...r, ...values, period, ...moved } : r)),
      }));
      return;
    }

    const ruleId = repeat ? newId() : expense?.ruleId;
    const isFuture = date > today;
    const saved: Expense = {
      ...values, date, ruleId,
      id: expense?.id ?? (repeat ? `${ruleId}:${date}` : newId()),
    };
    await update((d) => ({
      ...d,
      expenses: isFuture
        ? d.expenses
        : expense
          ? d.expenses.map((e) => (e.id === expense.id ? saved : e))
          : [saved, ...d.expenses],
      rules:
        repeat && ruleId
          ? [...d.rules, {
              ...values, id: ruleId, period, anchorDay: dayOf(date),
              next: isFuture ? date : nextDate(date, period, dayOf(date)),
            }]
          : d.rules,
    }));
    if (isFuture) return;
    // Uložený výdaj má být hned vidět, i když patří do jiného měsíce.
    setMonth(monthOf(date));
    if (filter !== categoryId) setFilter(null);
  };

  const remove = async () => {
    await update((d) => ({
      ...d,
      expenses: expense ? d.expenses.filter((e) => e.id !== expense.id) : d.expenses,
      rules: rule ? d.rules.filter((r) => r.id !== rule.id) : d.rules,
    }));
    if (expense) setFilter(null);
  };

  const repeatHint = () => {
    if (date > today) return `První platba se započítá ${formatDate(date)}.`;
    const anchorDay = dayOf(date);
    const { due, next } = dueDates({ next: nextDate(date, period, anchorDay), period, anchorDay }, today);
    const missed = due.length ? `Doplní se i platby od té doby do dneška (${due.length}×). ` : '';
    return `${missed}Další platba se započítá ${formatDate(next)}.`;
  };

  const title = rule ? 'Pravidelný výdaj' : expense ? 'Upravit výdaj' : 'Nový výdaj';

  return (
    <View style={[styles.fill, { backgroundColor: t.bg }]}>
      <FormHeader title={title} ready={complete} onCancel={onClose} onSave={submit} />

      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 20, paddingBottom: initial ? 20 : insets.bottom + 32 }}>
        <View style={styles.amountRow}>
          <TextInput
            accessibilityLabel="Částka v korunách"
            autoFocus={!initial}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={t.muted}
            selectionColor={t.accent}
            value={amount}
            onChangeText={(text) => {
              setAmount(cleanAmountInput(text));
              setError('');
            }}
            style={[styles.amount, { color: t.text }]}
          />
          <Text style={[styles.currency, { color: t.muted }]}>Kč</Text>
        </View>

        {error ? (
          <Text accessibilityRole="alert" style={[styles.error, { color: t.danger }]}>{error}</Text>
        ) : null}

        <View style={[styles.card, { backgroundColor: t.card }]}>
          <View style={styles.optionRow}>
            <Text style={[styles.label, { color: t.text }]}>{rule ? 'Další platba' : 'Datum'}</Text>
            <DateField
              value={date}
              min={rule ? daysAgo(-1) : undefined}
              // Dopředu se dá zadat jen první platba nového pravidelného výdaje.
              max={rule || (repeat && !expense) ? undefined : today}
              onChange={setDate}
            />
          </View>

          {!rule && !linked && (
            <View style={[styles.optionRow, styles.divider, { borderColor: t.line }]}>
              <Text style={[styles.label, { color: t.text }]}>Pravidelný výdaj</Text>
              <Switch
                accessibilityLabel="Pravidelný výdaj"
                value={repeat}
                onValueChange={(on) => {
                  Keyboard.dismiss();
                  setRepeat(on);
                  if (!on && date > today) setDate(today);
                }}
                trackColor={{ false: t.muted + '66', true: '#3E9B5F' }}
                {...(Platform.OS === 'web' && { activeThumbColor: '#FFFFFF' })}
              />
            </View>
          )}

          {(rule || repeat) && (
            <View style={[styles.segments, { backgroundColor: t.bg }]}>
              {PERIODS.map(({ id, label }) => {
                const selected = id === period;
                return (
                  <Pressable
                    key={id}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setPeriod(id)}
                    style={[styles.segment, selected && { backgroundColor: t.accent }]}>
                    <Text style={[styles.segmentText, { color: selected ? t.onAccent : t.text }]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {(rule || repeat || linked) && (
            <Text style={[styles.hint, { color: t.muted }]}>
              {rule
                ? 'Změny platí od další platby. Už započítané výdaje se nezmění.'
                : linked
                  ? 'Tohle je pravidelný výdaj. Úprava i smazání platí jen pro tuto platbu, další změníte na záložce Pravidelné.'
                  : repeatHint()}
            </Text>
          )}
        </View>

        <View style={[styles.card, styles.grid, { backgroundColor: t.card }]}>
          {categories.map((c) => {
            const selected = c.id === categoryId;
            return (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={c.name}
                onPress={() => {
                  Keyboard.dismiss();
                  setCategoryId(c.id);
                  setError('');
                  if (Platform.OS === 'ios') Haptics.selectionAsync().catch(() => {});
                }}
                style={[
                  styles.cell,
                  selected && { borderColor: c.color, backgroundColor: c.color + (t.dark ? '33' : '1A') },
                ]}>
                <CategoryIcon category={c} />
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={[styles.cellText, { color: t.text }, selected && styles.bold]}>
                  {c.name}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Přidat kategorii"
            onPress={() => {
              Keyboard.dismiss();
              onAddCategory();
            }}
            style={styles.cell}>
            <View style={[styles.addIcon, { borderColor: t.muted }]}>
              <Ionicons name="add" size={22} color={t.muted} />
            </View>
            <Text style={[styles.cellText, { color: t.muted }]}>Nová</Text>
          </Pressable>
        </View>

        <TextInput
          accessibilityLabel="Poznámka"
          placeholder="Poznámka (nepovinné)"
          placeholderTextColor={t.muted}
          selectionColor={t.accent}
          maxLength={100}
          returnKeyType="done"
          value={note}
          onChangeText={setNote}
          style={[styles.card, styles.note, { backgroundColor: t.card, color: t.text }]}
        />
      </ScrollView>

      {initial ? (
        <View style={[styles.footer, { backgroundColor: t.bg, borderColor: t.line, paddingBottom: Math.max(insets.bottom, 12) }]}>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              confirming
                ? run(remove, 'Výdaj se nepodařilo smazat. Zkuste to znovu.')
                : setConfirming(true)
            }
            style={[styles.delete, { backgroundColor: confirming ? t.danger : t.card }]}>
            <Text style={[styles.label, { color: confirming ? t.card : t.danger }]}>
              {confirming ? 'Opravdu smazat?' : rule ? 'Smazat pravidelný výdaj' : 'Smazat výdaj'}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bold: { fontWeight: '600' },
  amountRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 4, marginBottom: 16 },
  amount: { flex: 1, minWidth: 0, fontSize: 52, fontWeight: '700', padding: 0, fontVariant: ['tabular-nums'] },
  currency: { fontSize: 28, fontWeight: '600', marginLeft: 8 },
  error: { fontSize: 15, marginBottom: 12 },
  card: { borderRadius: 16, marginBottom: 12 },
  optionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, minHeight: 56,
  },
  divider: { borderTopWidth: StyleSheet.hairlineWidth },
  label: { fontSize: 17 },
  segments: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 12, padding: 3, borderRadius: 12 },
  segment: { flex: 1, minHeight: 40, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  segmentText: { fontSize: 16, fontWeight: '500' },
  hint: { fontSize: 14, lineHeight: 20, marginHorizontal: 16, marginBottom: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 8 },
  cell: {
    width: '33.333%', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 4,
    borderRadius: 12, borderWidth: 2, borderColor: 'transparent',
  },
  addIcon: {
    width: 40, height: 40, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center',
  },
  cellText: { fontSize: 13, marginTop: 6 },
  note: { fontSize: 17, paddingHorizontal: 16, minHeight: 56 },
  delete: { borderRadius: 16, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth },
});
