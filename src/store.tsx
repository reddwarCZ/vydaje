import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { DEFAULT_CATEGORIES, findCategory } from './categories';
import { daysAgo, monthOf } from './format';
import { applyDue, type Data } from './recurring';

const KEY = 'expenses.v2';
/** První verze aplikace: jen pole výdajů, bez pravidelných plateb. */
const OLD_KEY = 'expenses.v1';

const EMPTY: Data = { expenses: [], rules: [], categories: DEFAULT_CATEGORIES };

async function readData(): Promise<Data> {
  const raw = await AsyncStorage.getItem(KEY);
  if (raw) {
    const data = JSON.parse(raw);
    if (!Array.isArray(data?.expenses) || !Array.isArray(data?.rules)) throw new Error('Neplatná data');
    // Dřívější verze kategorie neukládala.
    const categories = data.categories ?? DEFAULT_CATEGORIES;
    if (!Array.isArray(categories)) throw new Error('Neplatná data');
    return { ...data, categories };
  }
  const old = await AsyncStorage.getItem(OLD_KEY);
  const expenses = old ? JSON.parse(old) : [];
  if (!Array.isArray(expenses)) throw new Error('Neplatná data');
  return { ...EMPTY, expenses };
}

function useStoreValue() {
  const [data, setData] = useState<Data>(EMPTY);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [today, setToday] = useState(daysAgo(0));
  const [month, setMonth] = useState(monthOf(today));
  const [filter, setFilter] = useState<string | null>(null);

  const current = useRef<Data | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  // Změny jdou po jedné. Nejdřív se zapíšou, pak teprve ukážou: co je na
  // obrazovce, je opravdu uložené. Splatné platby se započítají při každé změně.
  const update = useCallback((change: (data: Data) => Data) => {
    const result = queue.current.then(async () => {
      const before = current.current;
      // Bez načtených dat se nezapisuje, aby se nepřepsala data, která nešla přečíst.
      if (!before) throw new Error('Data nejsou načtená');
      const next = applyDue(change(before), daysAgo(0));
      if (next === before) return;
      await AsyncStorage.setItem(KEY, JSON.stringify(next));
      current.current = next;
      setData(next);
    });
    queue.current = result.catch(() => {});
    return result;
  }, []);

  const load = useCallback(() => {
    readData().then(
      async (stored) => {
        current.current = stored;
        setData(stored);
        // Když se zápis nepovede, platby se započítají při dalším otevření.
        await update((d) => d).catch(() => {});
        setStatus('ready');
      },
      () => setStatus('error'),
    );
  }, [update]);

  useEffect(() => {
    load();
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      setToday(daysAgo(0));
      update((d) => d).catch(() => {});
    });
    return () => sub.remove();
  }, [load, update]);

  const reload = useCallback(() => {
    setStatus('loading');
    load();
  }, [load]);

  const { categories } = data;
  const getCategory = useCallback((id: string) => findCategory(categories, id), [categories]);

  return useMemo(
    () => ({ ...data, getCategory, status, reload, update, today, month, setMonth, filter, setFilter }),
    [data, getCategory, status, reload, update, today, month, filter],
  );
}

const StoreContext = createContext<ReturnType<typeof useStoreValue> | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  return <StoreContext value={useStoreValue()}>{children}</StoreContext>;
}

export function useStore() {
  const store = use(StoreContext);
  if (!store) throw new Error('Chybí StoreProvider');
  return store;
}
