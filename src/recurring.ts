import type { Category } from './categories';
import { toDateKey } from './format';

export type Expense = {
  id: string;
  /** V haléřích. */
  amount: number;
  /** RRRR-MM-DD */
  date: string;
  categoryId: string;
  note: string;
  /** Pravidelná platba, ze které výdaj vznikl. */
  ruleId?: string;
};

export type Period = 'month' | 'year';

export type Rule = {
  id: string;
  amount: number;
  categoryId: string;
  note: string;
  period: Period;
  /** Datum další platby, která ještě není započítaná. */
  next: string;
  /** Původní den v měsíci: platba k 31. připadne v únoru na 28., v březnu zase na 31. */
  anchorDay: number;
};

export type Data = { expenses: Expense[]; rules: Rule[]; categories: Category[] };

export const dayOf = (dateKey: string) => Number(dateKey.slice(8));

export function nextDate(date: string, period: Period, anchorDay: number) {
  const [y, m] = date.split('-').map(Number);
  const month = m - 1 + (period === 'month' ? 1 : 12);
  const lastDay = new Date(y, month + 1, 0, 12).getDate();
  return toDateKey(new Date(y, month, Math.min(anchorDay, lastDay), 12));
}

/** Data všech plateb od `next` do dneška a první platba po nich. */
export function dueDates({ next, period, anchorDay }: Pick<Rule, 'next' | 'period' | 'anchorDay'>, today: string) {
  const due: string[] = [];
  let date = next;
  while (date <= today) {
    due.push(date);
    date = nextDate(date, period, anchorDay);
  }
  return { due, next: date };
}

/** Započítá všechny splatné platby. Když není co, vrátí stejný objekt. */
export function applyDue(data: Data, today: string): Data {
  if (!data.rules.some((r) => r.next <= today)) return data;

  const known = new Set(data.expenses.map((e) => e.id));
  const added: Expense[] = [];
  const rules = data.rules.map((rule) => {
    const { due, next } = dueDates(rule, today);
    for (const date of due) {
      const id = `${rule.id}:${date}`;
      if (known.has(id)) continue;
      added.push({ id, date, amount: rule.amount, categoryId: rule.categoryId, note: rule.note, ruleId: rule.id });
    }
    return due.length ? { ...rule, next } : rule;
  });
  return { ...data, expenses: [...added, ...data.expenses], rules };
}
