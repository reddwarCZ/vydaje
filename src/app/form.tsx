import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { ExpenseForm, type FormTarget } from '../ExpenseForm';
import { StatusGate } from '../StatusGate';
import { useStore } from '../store';

/** Parametry: `expense` nebo `rule` = id k úpravě, `repeat` = nový pravidelný výdaj. */
export default function FormRoute() {
  return (
    <StatusGate>
      <Form />
    </StatusGate>
  );
}

function Form() {
  const router = useRouter();
  const params = useLocalSearchParams<{ expense?: string; rule?: string; repeat?: string }>();
  const { expenses, rules } = useStore();

  // Zapamatuje se při otevření, aby se formulář po smazání nepřekreslil na prázdný.
  const [target] = useState<FormTarget>(() => {
    const expense = expenses.find((e) => e.id === params.expense);
    if (expense) return { kind: 'expense', expense };
    const rule = rules.find((r) => r.id === params.rule);
    if (rule) return { kind: 'rule', rule };
    return { kind: 'new', repeat: params.repeat === '1' };
  });

  return (
    <ExpenseForm
      target={target}
      onClose={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      onAddCategory={() => router.navigate('/category')}
    />
  );
}
