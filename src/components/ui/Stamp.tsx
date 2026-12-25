"use client";

import type { CSSProperties, ReactNode } from "react";

interface StampProps {
  children: ReactNode;
  num?: string;
  year?: string;
  rotation?: number;
  shadow?: boolean;
  className?: string;
  innerClassName?: string;
  sizeVar?: string;
}

/**
 * Reusable Postage Stamp frame:
 * Cream paper border with scalloped CSS-masked perforations on all four edges,
 * thin maroon inner keyline, and small project number + year printed in the bottom margin.
 */
export default function Stamp({
  children,
  num,
  year,
  rotation = 0,
  shadow = true,
  className = "",
  innerClassName = "",
  sizeVar = "clamp(6px, 0.7vw, 12px)",
}: StampProps) {
  const maskValue =
    "radial-gradient(50% 50%, #0000 66%, #000 67%) round var(--r) var(--r) / calc(2 * var(--r)) calc(2 * var(--r)), linear-gradient(#000 0 0) content-box";

  const wrapperStyle: CSSProperties = {
    transform: rotation !== 0 ? `rotate(${rotation}deg)` : undefined,
    filter: shadow ? "drop-shadow(0 18px 32px rgba(13, 5, 2, 0.44))" : undefined,
  };

  const stampStyle = {
    "--r": sizeVar,
    padding: "calc(var(--r) * 1.6)",
    backgroundColor: "#F3F2E9",
    WebkitMask: maskValue,
    mask: maskValue,
  } as CSSProperties;

  return (
    <div style={wrapperStyle} className={`relative will-change-transform ${className}`}>
      <div style={stampStyle} className="relative w-full h-full flex flex-col">
        <div
          className={`relative w-full flex-1 border border-[#541B0D]/45 bg-[#1B0703] overflow-hidden ${innerClassName}`}
        >
          {children}
        </div>

        {(num || year) && (
          <div className="flex items-center justify-between pt-1.5 px-0.5 font-space-mono text-[12px] leading-none tracking-[0.08em] text-[#541B0D]/80 select-none shrink-0">
            <span>{num ? `NO. ${num}` : ""}</span>
            <span>{year ?? ""}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Round maroon-ink postal cancellation mark:
 * Shows project name, year, and "Decision XX" with subtle uneven dashed texture.
 */
export function Postmark({
  projectName,
  year,
  decisionLabel,
  className = "",
}: {
  projectName: string;
  year: string;
  decisionLabel: string;
  className?: string;
}) {
  const shortName = projectName.toUpperCase().slice(0, 14);
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none w-24 h-24 sm:w-28 sm:h-28 ${className}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full overflow-visible opacity-90"
      >
        {/* Outer & inner ink rings with slightly uneven dash gaps */}
        <circle
          cx="60"
          cy="60"
          r="53"
          fill="rgba(243, 242, 233, 0.72)"
          stroke="#541B0D"
          strokeWidth="2.8"
          strokeDasharray="18 2 24 1.5 14 2.5"
        />
        <circle
          cx="60"
          cy="60"
          r="46"
          fill="none"
          stroke="#541B0D"
          strokeWidth="1.4"
          strokeDasharray="10 2 16 1 20 2"
        />
        {/* Cancellation lines extending faintly right */}
        <line x1="12" y1="45" x2="108" y2="45" stroke="#541B0D" strokeWidth="1.1" strokeOpacity="0.65" />
        <line x1="12" y1="75" x2="108" y2="75" stroke="#541B0D" strokeWidth="1.1" strokeOpacity="0.65" />

        <text
          x="60"
          y="36"
          textAnchor="middle"
          fill="#541B0D"
          fontFamily="Space Mono, monospace"
          fontSize="8.2"
          fontWeight="700"
          letterSpacing="0.8"
        >
          {shortName}
        </text>
        <text
          x="60"
          y="58"
          textAnchor="middle"
          fill="#B83B0C"
          fontFamily="Space Mono, monospace"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="0.6"
        >
          {decisionLabel}
        </text>
        <text
          x="60"
          y="70"
          textAnchor="middle"
          fill="#541B0D"
          fontFamily="Space Mono, monospace"
          fontSize="9"
          fontWeight="700"
          letterSpacing="1"
        >
          {year}
        </text>
        <text
          x="60"
          y="91"
          textAnchor="middle"
          fill="#541B0D"
          fontFamily="Space Mono, monospace"
          fontSize="7"
          letterSpacing="1.2"
        >
          ALEX • EG
        </text>
      </svg>
    </div>
  );
}
