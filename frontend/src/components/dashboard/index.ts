import { StatBox } from '@/src/components/dashboard/StatBox';
import Icon from '@expo/vector-icons/MaterialIcons';
export { StatBox };

export interface StatBoxProps {
  title: string;
  value: string | number;
  icon: keyof typeof Icon.glyphMap;
  trend?: 'up' | 'down' | 'neutral';
  status?: 'normal' | 'warning' | 'error';
  size?: 'normal' | 'small';
}