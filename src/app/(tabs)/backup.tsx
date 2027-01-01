import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackupError, parseBackup, serializeBackup, type Backup } from '../../backup';
import { pickFile, saveFile } from '../../files';
import { countExpenses, daysAgo, formatDate, plural } from '../../format';
import type { Data } from '../../recurring';
import { useStore } from '../../store';
import { useTheme } from '../../theme';

/** Datum poslední zálohy z tohoto telefonu, do zálohy samotné nepatří. */
const LAST_KEY = 'backup.last';

const describe = ({ expenses, rules, categories }: Data) =>
  [
    countExpenses(expenses.length),
    plural(rules.length, 'pravidelná platba', 'pravidelné platby', 'pravidelných plateb'),
    plural(categories.length, 'kategorie', 'kategorie', 'kategorií'),
  ].join(', ');

export default function BackupScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { expenses, rules, categories, update, setFilter } = useStore();
  const [last, setLast] = useState<string | null>(null);
  const [picked, setPicked] = useState<Backup | null>(null);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(LAST_KEY).then(setLast, () => {});
  }, []);

  const current: Data = { expenses, rules, categories };
  const fail = (text: string) => setMessage({ text, error: true });

  const backUp = async () => {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    const today = daysAgo(0);
    try {
      if (await saveFile(`vydaje-zaloha-${today}`, serializeBackup(current, today))) {
        setLast(today);
        AsyncStorage.setItem(LAST_KEY, today).catch(() => {});
      }
    } catch {
      fail('Zálohu se nepodařilo uložit. Zkuste to znovu.');
    }
    setBusy(false);
  };

  const choose = () => {
    setMessage(null);
    setPicked(null);
    pickFile(
      (content) => {
        try {
          setPicked(parseBackup(content));
        } catch (e) {
          fail(e instanceof BackupError ? e.message : 'Soubor se nepodařilo přečíst.');
        }
      },
      () => fail('Soubor se nepodařilo přečíst.'),
    );
  };

  const restore = async () => {
    if (busy || !picked) return;
    setBusy(true);
    try {
      await update(() => picked.data);
      setFilter(null);
      setPicked(null);
      setMessage({ text: 'Záloha je obnovená.', error: false });
    } catch {
      fail('Obnovení se nepovedlo, současná data zůstala beze změny. Zkuste to znovu.');
    }
    setBusy(false);
  };

  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 32, paddingHorizontal: 20 }}>
      <Text accessibilityRole="header" style={[styles.title, { color: t.text }]}>Záloha</Text>

      <View style={[styles.card, { backgroundColor: t.card }]}>
        <Text accessibilityRole="header" style={[styles.heading, { color: t.text }]}>Uložit zálohu</Text>
        <Text style={[styles.body, { color: t.muted }]}>
          Výdaje jsou jen v tomto telefonu. Uložte si je občas do souboru, nejlépe na iCloud Drive.
        </Text>
        <Text style={[styles.body, { color: t.text }]}>
          {last ? `Poslední záloha: ${formatDate(last)}` : 'Zatím nemáte žádnou zálohu.'}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={backUp}
          style={({ pressed }) => [styles.button, { backgroundColor: t.accent, opacity: pressed ? 0.85 : 1 }]}>
          <Text style={[styles.buttonText, { color: t.onAccent }]}>Uložit zálohu do souboru</Text>
        </Pressable>
        <Text style={[styles.note, { color: t.muted }]}>
          Soubor není zaheslovaný. Kdo ho otevře, uvidí vaše výdaje.
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: t.card }]}>
        <Text accessibilityRole="header" style={[styles.heading, { color: t.text }]}>Obnovit ze zálohy</Text>
        {picked ? (
          <>
            <Text style={[styles.body, { color: t.text }]}>
              {`Záloha z ${formatDate(picked.date)}: ${describe(picked.data)}.`}
            </Text>
            <Text style={[styles.body, { color: t.danger }]}>
              {`Nahradí všechna současná data: ${describe(current)}.`}
            </Text>
            <View style={styles.row}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setPicked(null)}
                style={[styles.button, styles.half, { backgroundColor: t.bg }]}>
                <Text style={[styles.buttonText, { color: t.text }]}>Zrušit</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={restore}
                style={[styles.button, styles.half, { backgroundColor: t.danger }]}>
                <Text style={[styles.buttonText, { color: t.card }]}>Nahradit data</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <Text style={[styles.body, { color: t.muted }]}>
              Vyberte dříve uložený soubor. Před obnovením uvidíte, co obsahuje.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={choose}
              style={({ pressed }) => [styles.button, { backgroundColor: t.bg, opacity: pressed ? 0.7 : 1 }]}>
              <Text style={[styles.buttonText, { color: t.accent }]}>Vybrat soubor</Text>
            </Pressable>
          </>
        )}
      </View>

      {message && (
        <Text accessibilityRole="alert" style={[styles.message, { color: message.error ? t.danger : t.accent }]}>
          {message.text}
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '700', letterSpacing: -0.5, marginBottom: 16 },
  card: { borderRadius: 16, padding: 16, marginBottom: 12 },
  heading: { fontSize: 17, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 22, marginTop: 8 },
  note: { fontSize: 14, lineHeight: 19, marginTop: 12 },
  row: { flexDirection: 'row', gap: 10 },
  button: { minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  half: { flex: 1 },
  buttonText: { fontSize: 17, fontWeight: '600' },
  message: { fontSize: 16, lineHeight: 22, marginTop: 8, textAlign: 'center' },
});
