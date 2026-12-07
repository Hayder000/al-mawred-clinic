import type { Doctor, DoctorAccentTone } from '@/domain/types';
import { cn } from '@/lib/utils';

const TONE_MAP: Record<
  DoctorAccentTone,
  { bg: string; ring: string; stroke: string; text: string }
> = {
  pine: {
    bg: 'bg-[#E7F1EC]',
    ring: 'border-[#B9D6C8]',
    stroke: '#1B5E4A',
    text: 'text-[#144838]',
  },
  olive: {
    bg: 'bg-[#EEF2E8]',
    ring: 'border-[#C8D3BA]',
    stroke: '#435933',
    text: 'text-[#2D3E22]',
  },
  slate: {
    bg: 'bg-[#EAF2F7]',
    ring: 'border-[#BDD3E2]',
    stroke: '#1D4E6E',
    text: 'text-[#173E58]',
  },
  ochre: {
    bg: 'bg-[#F8EFE2]',
    ring: 'border-[#DFCAA7]',
    stroke: '#8F510D',
    text: 'text-[#6D3D08]',
  },
  plum: {
    bg: 'bg-[#F2ECF5]',
    ring: 'border-[#D5C5DE]',
    stroke: '#5B3D6E',
    text: 'text-[#432B52]',
  },
};

export function DoctorAvatar({
  doctor,
  locale,
  size = 'md',
  variant = 'photo',
}: {
  doctor: Doctor;
  locale: 'ar' | 'en';
  size?: 'sm' | 'md' | 'lg';
  variant?: 'photo' | 'monogram';
}) {
  const tone = TONE_MAP[doctor.accentTone];
  const initials = locale === 'ar' ? doctor.initialsAr : doctor.initialsEn;
  const altName = locale === 'ar' ? doctor.nameAr : doctor.nameEn;

  const sizeClass =
    size === 'sm' ? 'size-11 text-sm' : size === 'lg' ? 'size-22 text-2xl' : 'size-14 text-base';

  if (variant === 'photo') {
    return (
      <div
        className={cn(
          'border-hairline bg-subtle relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border',
          sizeClass,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/images/doctors/${doctor.id}.webp`}
          alt={altName}
          width={160}
          height={160}
          decoding="async"
          className="size-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border',
        tone.bg,
        tone.ring,
        tone.text,
        sizeClass,
      )}
    >
      <svg
        viewBox="0 0 64 64"
        className="absolute inset-0 size-full opacity-20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="32" cy="32" r="26" stroke={tone.stroke} strokeWidth="1" strokeDasharray="3 3" />
        <path d="M12 48C19 37 45 37 52 48" stroke={tone.stroke} strokeWidth="1.2" />
      </svg>
      <span className="relative font-semibold tracking-normal">{initials}</span>
    </div>
  );
}
