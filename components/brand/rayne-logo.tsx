import type { CSSProperties } from "react";

type RayneLogoProps = {
  className?: string;
  wordmarkClassName?: string;
  iconOnly?: boolean;
  size?: number;
  style?: CSSProperties;
};

export function RayneLogo({
  className = "",
  wordmarkClassName = "",
  iconOnly = false,
  size = 38,
  style,
}: RayneLogoProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-3 text-white ${className}`}
      style={style}
      aria-label="RAYNE"
    >
      <svg
        aria-hidden="true"
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <path
          d="M10.5 32V8.5H22c5.5 0 8.9 2.8 8.9 7.2s-3.3 7.1-8.9 7.1H10.5"
          stroke="currentColor"
          strokeWidth="2.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21.7 22.8 32.6 32"
          stroke="currentColor"
          strokeWidth="2.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10.8 15.7h9.4"
          stroke="currentColor"
          strokeWidth="2.45"
          strokeLinecap="round"
        />
        <circle cx="32.8" cy="8.5" r="2.15" fill="#FF4D57" />
      </svg>
      {!iconOnly ? (
        <span
          className={`select-none text-[17px] font-semibold tracking-[0.25em] ${wordmarkClassName}`}
        >
          RAYNE
        </span>
      ) : null}
    </span>
  );
}
