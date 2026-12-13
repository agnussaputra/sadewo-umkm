"use client";

interface SadewoLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  subtitle?: string;
  variant?: "dark" | "light";
  className?: string;
}

const SIZE_MAP = {
  sm: { box: "h-8 w-8", title: "text-sm", sub: "text-[10px]" },
  md: { box: "h-9 w-9", title: "text-[15px]", sub: "text-[11px]" },
  lg: { box: "h-11 w-11", title: "text-lg", sub: "text-xs" },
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
      {/* Custom Architectural Monogram Mark — SADEWO Botanical Forest & Gold */}
      <div
        className={`${s.box} shrink-0 rounded-xl overflow-hidden shadow-xs ring-1 ${
          isLight ? "ring-white/20" : "ring-[#1B4332]/15"
        }`}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
          aria-hidden="true"
        >
          <rect width="64" height="64" rx="14" fill="#1B4332" />
          <rect
            x="4.5"
            y="4.5"
            width="55"
            height="55"
            rx="10.5"
            stroke="#D4A373"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          {/* Upper architectural S-ribbon + upward growth serif */}
          <path
            d="M44 20.5C44 16.3579 39.2 14 33 14C25.5 14 20 17.8 20 23.2C20 28.4 24.4 30.8 31.8 32.6L35.4 33.5C39.6 34.5 41.6 36.1 41.6 38.9C41.6 42.3 38.1 44.5 32.4 44.5C27.2 44.5 23.6 42.6 22.4 39.4"
            stroke="#F7F6F2"
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Warm champagne gold growth spark / crown dot */}
          <path
            d="M42.5 15.5L47.5 15.5L47.5 20.5"
            stroke="#E9C46A"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20.5" cy="46.5" r="3" fill="#E9C46A" />
        </svg>
      </div>

      {showWordmark && (
        <div className="min-w-0 leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className={`${s.title} font-extrabold tracking-[0.14em] uppercase ${
                isLight ? "text-white" : "text-[#141413]"
              }`}
            >
              SADEWO
            </span>
            <span
              className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md ${
                isLight
                  ? "bg-white/15 text-[#E9C46A]"
                  : "bg-[#E9F5EE] text-[#1B4332]"
              }`}
            >
              AI
            </span>
          </div>
          {subtitle && (
            <p
              className={`mt-1 truncate ${s.sub} ${
                isLight ? "text-white/75" : "text-[#6B6860]"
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
