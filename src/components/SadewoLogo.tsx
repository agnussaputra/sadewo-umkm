"use client";

interface SadewoLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  subtitle?: string;
  variant?: "dark" | "light";
  className?: string;
}

const SIZE_MAP = {
  sm: { box: "h-8 w-8", title: "text-[15px]", sub: "text-[10px]" },
  md: { box: "h-9 w-9", title: "text-[17px]", sub: "text-[11px]" },
  lg: { box: "h-11 w-11", title: "text-xl", sub: "text-xs" },
};

export default function SadewoLogo({
  size = "md",
  showWordmark = true,
  subtitle,
  variant = "dark",
  className = "",
}: SadewoLogoProps) {
  const s = SIZE_MAP[size];
  const isLight = variant === "light";

  return (
    <div className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
      {/* Logo 3 — Super-App Orbit (Vivid Emerald #00B14F) */}
      <div
        className={`${s.box} shrink-0 rounded-2xl overflow-hidden shadow-xs ring-1 ${
          isLight ? "ring-white/25" : "ring-[#00B14F]/20"
        }`}
      >
        <svg
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sadewoOrbitGrad" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
              <stop stopColor="#009E44" />
              <stop offset="1" stopColor="#00C853" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="20" fill="url(#sadewoOrbitGrad)" />
          <path
            d="M40 16C26.7 16 16 26.7 16 40C16 53.3 26.7 64 40 64C50.6 64 59.6 57.1 62.8 47.5"
            stroke="#FFFFFF"
            strokeWidth="9.5"
            strokeLinecap="round"
          />
          <circle cx="40" cy="40" r="9.5" fill="#FFFFFF" />
          <circle cx="59.5" cy="24.5" r="5.5" fill="#FFFFFF" />
        </svg>
      </div>

      {showWordmark && (
        <div className="min-w-0 leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className={`${s.title} font-extrabold tracking-tight lowercase ${
                isLight ? "text-white" : "text-[#111827]"
              }`}
            >
              sadewo
            </span>
            <span
              className={`text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                isLight
                  ? "bg-white/20 text-white"
                  : "bg-[#ECFDF3] text-[#00883D]"
              }`}
            >
              AI
            </span>
          </div>
          {subtitle && (
            <p
              className={`mt-1 truncate ${s.sub} ${
                isLight ? "text-white/80" : "text-[#6B7280]"
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
