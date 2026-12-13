"use client";

interface SadewoLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  subtitle?: string;
  variant?: "dark" | "light";
  className?: string;
}

const SIZE_MAP = {
  sm: { box: "h-9 w-9 rounded-xl", title: "text-[15px]", sub: "text-[10px]" },
  md: { box: "h-10 w-10 rounded-xl", title: "text-[17px]", sub: "text-[11px]" },
  lg: { box: "h-12 w-12 rounded-2xl", title: "text-xl", sub: "text-xs" },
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
      {/* Logo 3 — Super-App Orbit (CSS Gradient BG = 100% Immune to Duplicate SVG ID Bug) */}
      <div
        className={`${s.box} shrink-0 flex items-center justify-center bg-gradient-to-br from-[#009E44] via-[#00B14F] to-[#00C853] shadow-sm shadow-[#00B14F]/25`}
      >
        <svg
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-[78%] w-[78%]"
          aria-hidden="true"
        >
          <path
            d="M40 14C25.6 14 14 25.6 14 40C14 54.4 25.6 66 40 66C51.5 66 61.2 58.6 64.7 48.2"
            stroke="#FFFFFF"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <circle cx="40" cy="40" r="10" fill="#FFFFFF" />
          <circle cx="61" cy="23" r="6" fill="#FFFFFF" />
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
