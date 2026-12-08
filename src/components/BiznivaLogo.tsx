import React from "react";

interface BiznivaLogoProps {
  compact?: boolean;
  theme?: "light" | "dark";
  size?: "sm" | "md" | "lg";
}

export function BiznivaLogo({
  compact = false,
  theme = "light",
  size = "md",
}: BiznivaLogoProps) {
  const iconSize = size === "sm" ? 30 : size === "lg" ? 44 : 36;
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-sm"
        aria-label="Bizniva Logo"
      >
        <defs>
          <linearGradient
            id="biznivaGradCmp"
            x1="0"
            y1="0"
            x2="48"
            y2="48"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient
            id="biznivaSparkCmp"
            x1="28"
            y1="6"
            x2="42"
            y2="20"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="44" height="44" rx="12" fill="url(#biznivaGradCmp)" />
        <path
          d="M14 13.5H24.2C27.5 13.5 30.2 15.9 30.2 19C30.2 21 29.05 22.7 27.3 23.6C29.4 24.4 30.9 26.35 30.9 28.65C30.9 31.8 28.2 34.5 24.8 34.5H14V13.5ZM18.6 21.8H23.5C24.85 21.8 25.9 20.8 25.9 19.6C25.9 18.4 24.85 17.4 23.5 17.4H18.6V21.8ZM18.6 30.6H24C25.45 30.6 26.6 29.55 26.6 28.3C26.6 27.05 25.45 26 24 26H18.6V30.6Z"
          fill="#FFFFFF"
        />
        <path
          d="M36 8L37.3 11.7L41 13L37.3 14.3L36 18L34.7 14.3L31 13L34.7 11.7L36 8Z"
          fill="url(#biznivaSparkCmp)"
        />
      </svg>

      {!compact && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className={`${textSize} font-extrabold tracking-tight ${
                theme === "dark" ? "text-white" : "text-slate-900"
              }`}
            >
              Bizniva
            </span>
            <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600">
              AI
            </span>
          </div>
          <span
            className={`text-[10px] font-medium tracking-wide ${
              theme === "dark" ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Business OS
          </span>
        </div>
      )}
    </div>
  );
}
