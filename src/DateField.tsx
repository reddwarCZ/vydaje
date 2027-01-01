import DateTimePicker from '@react-native-community/datetimepicker';

import { fromDateKey, toDateKey } from './format';
import { useTheme } from './theme';

type Props = { value: string; min?: string; max?: string; onChange: (dateKey: string) => void };

export function DateField({ value, min, max, onChange }: Props) {
  const t = useTheme();
  return (
    <DateTimePicker
      mode="date"
      display="compact"
      locale="cs-CZ"
      accentColor={t.accent}
      value={fromDateKey(value)}
      minimumDate={min ? fromDateKey(min) : undefined}
      maximumDate={max ? fromDateKey(max) : undefined}
      onValueChange={(_, date) => onChange(toDateKey(date))}
    />
  );
}
