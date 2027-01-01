import Ionicons from '@expo/vector-icons/Ionicons';
import { View } from 'react-native';

import type { Category } from './categories';

export function CategoryIcon({ category, size = 40 }: { category: Category; size?: number }) {
  return (
    <View
      style={{
        width: size, height: size, borderRadius: size * 0.3, backgroundColor: category.color,
        alignItems: 'center', justifyContent: 'center',
      }}>
      <Ionicons name={category.icon} size={size * 0.52} color="#FFFFFF" />
    </View>
  );
}
