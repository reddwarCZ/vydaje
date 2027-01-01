import { CATEGORY_ICONS, DEFAULT_CATEGORIES, FALLBACK_ID, type Category } from './categories';
import { fromDateKey, toDateKey } from './format';
import type { Data, Expense, Rule } from './recurring';

const APP = 'vydaje';
const VERSION = 1;

export type Backup = { date: string; data: Data };

export const serializeBackup = (data: Data, date: string) =>
  JSON.stringify({ app: APP, version: VERSION, date, data }, null, 1);

/** Chyba s textem určeným uživateli. */
export class BackupError extends Error {}

const DAMAGED = 'Soubor se zálohou je poškozený. Vaše současná data zůstala beze změny.';

function check(ok: boolean): asserts ok {
  if (!ok) throw new BackupError(DAMAGED);
}

type Raw = Record<string, unknown>;

const isRecord = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);

const text = (v: unknown) => {
  check(typeof v === 'string');
  return v;
};
const id = (v: unknown) => {
  check(typeof v === 'string' && v !== '');
  return v;
};
const amount = (v: unknown) => {
  check(typeof v === 'number' && Number.isSafeInteger(v) && v > 0);
  return v;
};
const day = (v: unknown) => {
  check(typeof v === 'string' && /^(19|2\d)\d\d-\d\d-\d\d$/.test(v) && toDateKey(fromDateKey(v)) === v);
  return v;
};

function list<T extends { id: string }>(v: unknown, read: (item: Raw) => T): T[] {
  check(Array.isArray(v));
  const items = v.map((item) => {
    check(isRecord(item));
    return read(item);
  });
  check(new Set(items.map((i) => i.id)).size === items.length);
  return items;
}

const readExpense = (e: Raw): Expense => ({
  id: id(e.id),
  amount: amount(e.amount),
  date: day(e.date),
  categoryId: id(e.categoryId),
  note: text(e.note),
  ...(e.ruleId === undefined ? {} : { ruleId: id(e.ruleId) }),
});

const readRule = (r: Raw): Rule => {
  const { period, anchorDay } = r;
  check(period === 'month' || period === 'year');
  check(typeof anchorDay === 'number' && Number.isInteger(anchorDay) && anchorDay >= 1 && anchorDay <= 31);
  return {
    id: id(r.id), amount: amount(r.amount), categoryId: id(r.categoryId), note: text(r.note),
    period, next: day(r.next), anchorDay,
  };
};

const readCategory = (c: Raw): Category => {
  const color = text(c.color);
  check(/^#[0-9a-f]{6}$/i.test(color));
  return {
    id: id(c.id), name: id(c.name), color,
    icon: CATEGORY_ICONS.find((i) => i.name === c.icon)?.name ?? 'pricetag',
  };
};

/** Přečte zálohu, nebo vyhodí BackupError. Nic nemění. */
export function parseBackup(content: string): Backup {
  let file: unknown;
  try {
    file = JSON.parse(content.replace(/^\uFEFF/, ''));
  } catch {
    file = null;
  }
  if (!isRecord(file) || file.app !== APP) {
    throw new BackupError('Tenhle soubor není záloha z aplikace Výdaje.');
  }
  if (typeof file.version === 'number' && file.version > VERSION) {
    throw new BackupError('Záloha je z novější verze aplikace. Aplikaci úplně zavřete, otevřete a zkuste to znovu.');
  }
  check(file.version === VERSION && isRecord(file.data));

  const categories = list(file.data.categories, readCategory);
  if (!categories.some((c) => c.id === FALLBACK_ID)) {
    categories.push(...DEFAULT_CATEGORIES.filter((c) => c.id === FALLBACK_ID));
  }
  return {
    date: day(file.date),
    data: {
      expenses: list(file.data.expenses, readExpense),
      rules: list(file.data.rules, readRule),
      categories,
    },
  };
}
