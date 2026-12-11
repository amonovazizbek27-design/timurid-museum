import { cn } from "@/lib/utils";

/** FlagMind mark: a hidden flag with two revealed round fragments. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("size-8 shrink-0", className)}>
      <rect width="64" height="64" rx="16" fill="#172554" />
      <rect x="13" y="17" width="38" height="28" rx="5" fill="#ffffff" fillOpacity="0.14" />
      <path d="M13 17v33" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="28" cy="29" r="9" fill="#2563EB" />
      <circle cx="42" cy="37" r="6" fill="#06B6D4" />
      <circle cx="28" cy="29" r="9" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.85" />
      <circle cx="42" cy="37" r="6" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.85" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="font-display text-lg font-extrabold tracking-tight text-navy max-[359px]:sr-only dark:text-white">
        Flag<span className="text-primary">Mind</span>
      </span>
    </span>
  );
}
