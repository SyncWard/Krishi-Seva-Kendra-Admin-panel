import {
  Bug,
  CloudSun,
  FlaskConical,
  Landmark,
  Leaf,
  ShieldAlert,
  Sprout,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react';
import type { ServiceIconKey } from '@/types/admin';

export interface ServiceIconMeta {
  value: ServiceIconKey;
  label: string;
  icon: LucideIcon;
}

export const SERVICE_ICON_OPTIONS: ServiceIconMeta[] = [
  { value: 'consultation', label: 'Crop Consultation', icon: Stethoscope },
  { value: 'soil', label: 'Soil Testing', icon: FlaskConical },
  { value: 'fertilizer', label: 'Fertilizer Advice', icon: Leaf },
  { value: 'pest', label: 'Pest Control', icon: Bug },
  { value: 'disease', label: 'Disease Care', icon: ShieldAlert },
  { value: 'farming', label: 'Modern Farming', icon: Sprout },
  { value: 'weather', label: 'Weather Advisory', icon: CloudSun },
  { value: 'schemes', label: 'Govt. Schemes', icon: Landmark },
];

export function getServiceIconMeta(key: ServiceIconKey): ServiceIconMeta {
  return (
    SERVICE_ICON_OPTIONS.find((item) => item.value === key) ||
    SERVICE_ICON_OPTIONS[0]
  );
}