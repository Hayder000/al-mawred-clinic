import { cn } from '@/lib/utils';

export function ClinicLogo({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'border-pine/20 bg-pine-soft text-pine relative inline-flex size-10 shrink-0 items-center justify-center rounded-[11px] border shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]',
        className,
      )}
    >
      <svg viewBox="0 0 36 36" className="size-6" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Architectural limestone arch framing */}
        <path
          d="M7.5 30V16.5C7.5 10.701 12.201 6 18 6C23.799 6 28.5 10.701 28.5 16.5V30"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path d="M5.5 30H30.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        {/* Botanical-medical cross crest */}
        <path
          d="M18 12.5V24.5M12.5 18.5H23.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Subtle spring/leaf accent */}
        <circle cx="18" cy="18.5" r="2.2" fill="#E7F1EC" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </span>
  );
}
