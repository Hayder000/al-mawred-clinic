import { Baby, Ear, Sparkles, Stethoscope } from 'lucide-react';
import type { Specialty } from '@/domain/types';

export function SpecialtyIcon({
  iconKey,
  className = 'size-5',
}: {
  iconKey: Specialty['iconKey'];
  className?: string;
}) {
  if (iconKey === 'baby') {
    return <Baby className={className} aria-hidden="true" />;
  }
  if (iconKey === 'sparkles') {
    return <Sparkles className={className} aria-hidden="true" />;
  }
  if (iconKey === 'ear') {
    return <Ear className={className} aria-hidden="true" />;
  }
  return <Stethoscope className={className} aria-hidden="true" />;
}
