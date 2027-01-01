import { useTheme } from './theme';

type Props = { value: string; min?: string; max?: string; onChange: (dateKey: string) => void };

// Safari na iPhonu meze ve výběru data nehlídá, proto se hodnota ještě ořízne.
export function DateField({ value, min, max, onChange }: Props) {
  const t = useTheme();
  return (
    <input
      type="date"
      aria-label="Datum"
      value={value}
      min={min}
      max={max}
      onChange={(e) => {
        const picked = e.target.value;
        if (!picked) return;
        onChange(max && picked > max ? max : min && picked < min ? min : picked);
      }}
      style={{
        font: '16px system-ui', color: t.text, background: t.bg, border: 0,
        borderRadius: 8, padding: '7px 10px', colorScheme: t.dark ? 'dark' : 'light',
      }}
    />
  );
}
