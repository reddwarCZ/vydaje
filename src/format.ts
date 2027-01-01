const NBSP = '\u00A0';

const MONTHS = ['Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen', 'Červenec', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec'];
const MONTHS_GENITIVE = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
const WEEKDAYS = ['Neděle', 'Pondělí', 'Úterý', 'Středa', 'Čtvrtek', 'Pátek', 'Sobota'];

const pad = (n: number) => String(n).padStart(2, '0');

/** Místní datum jako RRRR-MM-DD (záměrně ne UTC, aby se den neposouval). */
export const toDateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fromDateKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};

export const daysAgo = (n: number) => {
  const d = new Date();
  return toDateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - n, 12));
};

/** Měsíc jako RRRR-MM. */
export const monthOf = (dateKey: string) => dateKey.slice(0, 7);

export const shiftMonth = (month: string, by: number) => {
  const [y, m] = month.split('-').map(Number);
  return monthOf(toDateKey(new Date(y, m - 1 + by, 1, 12)));
};

export const formatMonth = (month: string) => {
  const [y, m] = month.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
};

export const formatDay = (key: string) => {
  if (key === daysAgo(0)) return 'Dnes';
  if (key === daysAgo(1)) return 'Včera';
  const d = fromDateKey(key);
  return `${WEEKDAYS[d.getDay()]} ${d.getDate()}. ${MONTHS_GENITIVE[d.getMonth()]}`;
};

export const formatDate = (key: string) => {
  const d = fromDateKey(key);
  return `${d.getDate()}.${NBSP}${MONTHS_GENITIVE[d.getMonth()]}${NBSP}${d.getFullYear()}`;
};

/** Částky se ukládají v haléřích, aby součty byly přesné. */
export const formatMoney = (hellers: number) => {
  const whole = String(Math.floor(hellers / 100)).replace(/\B(?=(\d{3})+$)/g, NBSP);
  const rest = hellers % 100;
  return `${whole}${rest ? `,${pad(rest)}` : ''}${NBSP}Kč`;
};

export const toAmountInput = (hellers: number) =>
  hellers % 100 ? `${Math.floor(hellers / 100)},${pad(hellers % 100)}` : String(hellers / 100);

/** Nechá jen číslice a jednu čárku, nejvýš 8 míst před ní a 2 za ní. */
export const cleanAmountInput = (text: string) => {
  const [whole, ...rest] = text.replace(/\./g, ',').replace(/[^\d,]/g, '').split(',');
  const head = whole.slice(0, 8);
  return rest.length ? `${head || '0'},${rest.join('').slice(0, 2)}` : head;
};

export const parseAmount = (input: string) => {
  const [whole, rest = ''] = input.split(',');
  return Number(whole || 0) * 100 + Number(rest.padEnd(2, '0'));
};

/** Číslo se slovem ve správném tvaru: 1 výdaj, 2 výdaje, 5 výdajů. */
export const plural = (n: number, one: string, few: string, many: string) =>
  `${n}${NBSP}${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;

export const countExpenses = (n: number) => plural(n, 'výdaj', 'výdaje', 'výdajů');
