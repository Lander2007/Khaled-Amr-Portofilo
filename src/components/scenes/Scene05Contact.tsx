"use client";

import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Copy, Check } from "lucide-react";
import { PERSONAL_DETAILS } from "@/data/projectsData";
import ContactForm from "@/components/forms/ContactForm";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const HEADLINE = "Start a project";
const HEADLINE_WORDS = HEADLINE.split(" ");

const { HEADLINE_META, HEADLINE_TOTAL } = (() => {
  let cursor = 0;
  const meta = HEADLINE_WORDS.map((word) => {
    const startIdx = cursor;
    const chars = word.split("");
    cursor += chars.length;
    return { word, startIdx, chars };
  });
  return { HEADLINE_META: meta, HEADLINE_TOTAL: cursor };
})();

interface ScatterConfig {
  x: number; // desktop px offset from final letter slot
  y: number;
  arcX: number; // midpoint curved-path detour
  arcY: number;
  rot: number;
  scale: number;
  depth: number; // subtle z-depth cue
}

// 13 handcrafted scatter positions & curved-path midpoints — one per letter of "Start a project"
const SCATTER_CONFIGS: ScatterConfig[] = [
  // "Start" (0..4)
  { x: -340, y: -230, arcX: -180, arcY: 110, rot: -38, scale: 1.45, depth: 80 },
  { x: -160, y: 240, arcX: -240, arcY: -90, rot: 28, scale: 1.15, depth: -40 },
  { x: -20, y: -270, arcX: 120, arcY: -120, rot: -22, scale: 1.6, depth: 110 },
  { x: 180, y: 210, arcX: -90, arcY: 140, rot: 46, scale: 1.2, depth: 30 },
  { x: 310, y: -190, arcX: 160, arcY: 85, rot: -32, scale: 1.35, depth: -60 },
  // "a" (5)
  { x: 0, y: -250, arcX: -170, arcY: -60, rot: 54, scale: 1.65, depth: 130 },
  // "project" (6..12)
  { x: -390, y: 170, arcX: -190, arcY: -130, rot: -42, scale: 1.3, depth: 60 },
  { x: -220, y: -240, arcX: 90, arcY: 120, rot: 36, scale: 1.5, depth: -50 },
  { x: -80, y: 260, arcX: -130, arcY: -95, rot: -28, scale: 1.25, depth: 90 },
  { x: 70, y: -220, arcX: 150, arcY: 105, rot: 44, scale: 1.55, depth: 40 },
  { x: 210, y: 230, arcX: -85, arcY: -115, rot: -35, scale: 1.18, depth: -70 },
  { x: 340, y: -160, arcX: 140, arcY: 130, rot: 26, scale: 1.4, depth: 100 },
  { x: 420, y: 180, arcX: 200, arcY: -100, rot: -50, scale: 1.28, depth: 20 },
];

// 13 Hero geometric specimen SVG glyphs (flat, sharp, zero gradients)
function HeroSpecimenGlyph({ index }: { index: number }) {
  switch (index) {
    case 0: // Concentric circles
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
          <circle cx="32" cy="32" r="27" fill="none" stroke="#F3F2E9" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="16" fill="none" stroke="#541B0D" strokeWidth="3.2" />
          <circle cx="32" cy="32" r="6" fill="#F3F2E9" />
        </svg>
      );
    case 1: // Inverted apex triangle + bar
      return (
        <svg viewBox="0 0 56 56" className="w-full h-full overflow-visible">
          <polygon points="6,6 50,6 28,32" fill="#541B0D" />
          <rect x="6" y="38" width="44" height="8" fill="#F3F2E9" />
        </svg>
      );
    case 2: // Regular hexagon
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
          <polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="#541B0D" />
          <polygon points="32,16 45,24 45,40 32,48 19,40 19,24" fill="none" stroke="#F3F2E9" strokeWidth="2.2" />
        </svg>
      );
    case 3: // Sculpted "R" fragment
      return (
        <svg viewBox="0 0 48 64" className="w-full h-full overflow-visible">
          <rect x="10" y="6" width="28" height="52" fill="none" stroke="#F3F2E9" strokeWidth="2" />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M4 4 H34 V24 L26 31 L34 38 V58 H21 V36 H16 V58 H4 V4 Z M16 12 V23 H23 V12 H16 Z"
            fill="#541B0D"
          />
        </svg>
      );
    case 4: // Vertical stem bars
      return (
        <svg viewBox="0 0 56 56" className="w-full h-full overflow-visible">
          <rect x="6" y="10" width="8" height="38" fill="#541B0D" />
          <rect x="19" y="20" width="8" height="28" fill="#F3F2E9" />
          <rect x="32" y="6" width="8" height="42" fill="none" stroke="#541B0D" strokeWidth="2.4" />
          <rect x="45" y="28" width="6" height="20" fill="#541B0D" />
        </svg>
      );
    case 5: // 12-point starburst + orbit ring
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
          <circle cx="34" cy="30" r="24" fill="none" stroke="#F3F2E9" strokeWidth="1.8" />
          <polygon
            points="30,6 35,19 47,12 43,25 56,26 45,34 55,44 42,43 44,56 32,47 26,58 22,45 10,50 15,37 4,32 15,25 10,13 22,19"
            fill="#541B0D"
          />
        </svg>
      );
    case 6: // Interlocking counter rectangles
      return (
        <svg viewBox="0 0 56 64" className="w-full h-full overflow-visible">
          <rect x="18" y="6" width="28" height="50" fill="none" stroke="#F3F2E9" strokeWidth="2.4" />
          <rect x="8" y="16" width="18" height="42" fill="#541B0D" />
        </svg>
      );
    case 7: // Paired triangles
      return (
        <svg viewBox="0 0 64 52" className="w-full h-full overflow-visible">
          <polygon points="4,44 26,8 48,44" fill="#541B0D" />
          <polygon points="22,46 42,14 60,46" fill="none" stroke="#F3F2E9" strokeWidth="2.2" />
        </svg>
      );
    case 8: // Geometric arch
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
          <path d="M10 54 V30 A22 22 0 0 1 54 30 V54 H40 V30 A8 8 0 0 0 24 30 V54 Z" fill="#541B0D" />
          <line x1="8" y1="54" x2="56" y2="54" stroke="#F3F2E9" strokeWidth="2.6" />
        </svg>
      );
    case 9: // Outlined hexagon + core diamond
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
          <polygon points="32,5 55,18 55,46 32,59 9,46 9,18" fill="none" stroke="#F3F2E9" strokeWidth="2.4" />
          <polygon points="32,16 46,32 32,48 18,32" fill="#541B0D" />
        </svg>
      );
    case 10: // Diamond + crosshair
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
          <polygon points="32,4 58,32 32,60 6,32" fill="#541B0D" />
          <line x1="18" y1="32" x2="46" y2="32" stroke="#F3F2E9" strokeWidth="2.4" />
          <line x1="32" y1="18" x2="32" y2="46" stroke="#F3F2E9" strokeWidth="2.4" />
        </svg>
      );
    case 11: // Quarter wedge + notch bar
      return (
        <svg viewBox="0 0 60 60" className="w-full h-full overflow-visible">
          <path d="M10 50 A40 40 0 0 1 50 10 L50 50 Z" fill="#541B0D" />
          <rect x="10" y="10" width="14" height="14" fill="none" stroke="#F3F2E9" strokeWidth="2.2" />
        </svg>
      );
    default: // Right-angle triangle + accent dot
      return (
        <svg viewBox="0 0 60 60" className="w-full h-full overflow-visible">
          <polygon points="8,52 8,10 52,52" fill="#541B0D" />
          <circle cx="44" cy="18" r="8" fill="none" stroke="#F3F2E9" strokeWidth="2.4" />
        </svg>
      );
  }
}

export default function Scene05Contact() {
  const isReducedMotion = usePrefersReducedMotion();
  const [copied, setCopied] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const headlineScaleRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const cardRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const copyEmail = () => {
    navigator.clipboard.writeText(PERSONAL_DETAILS.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const channels = [
    {
      num: "01",
      label: "Email",
      value: PERSONAL_DETAILS.email,
      href: `mailto:${PERSONAL_DETAILS.email}`,
      external: false,
      isEmail: true,
    },
    {
      num: "02",
      label: "GitHub",
      value: "github.com/Lander2007",
      href: PERSONAL_DETAILS.github,
      external: true,
      isEmail: false,
    },
    {
      num: "03",
      label: "LinkedIn",
      value: "linkedin.com/in/khaled-amr",
      href: PERSONAL_DETAILS.linkedin,
      external: true,
      isEmail: false,
    },
    {
      num: "04",
      label: "X",
      value: "x.com/KhaledA33912144",
      href: PERSONAL_DETAILS.twitter,
      external: true,
      isEmail: false,
    },
  ];

  useEffect(() => {
    if (isReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 768px)",
        isMobile: "(max-width: 767px)",
      },
      (context) => {
        const { isDesktop } = context.conditions as { isDesktop: boolean };

        // -------------------------------------------------------------
        // 1. Entry: Cream -> Rust Red blend, 13 scattered hero shapes
        //    fly along curved paths, flip in 3D (rotateY) to cream
        //    letters in 3 beats ("Start", "a", "project") with word
        //    nudging, scale up to nearly full width, hold, then lift
        //    to top as the unpinned form rises underneath.
        // -------------------------------------------------------------
        if (stageRef.current && headlineScaleRef.current) {
          const distScale = isDesktop ? 1 : 0.42;

          // Base background starts cream (matching end of Capabilities)
          gsap.set(stageRef.current, { backgroundColor: "#F3F2E9" });

          // Headline container starts slightly scaled down so final scale = 1 is crisp
          gsap.set(headlineScaleRef.current, {
            scale: isDesktop ? 0.76 : 0.86,
            y: 0,
            transformOrigin: "50% 50%",
          });

          // Initial word offsets so each beat centers gracefully & nudges to make room
          const w0 = wordRefs.current[0]; // "Start"
          const w1 = wordRefs.current[1]; // "a"
          const w2 = wordRefs.current[2]; // "project"

          if (isDesktop) {
            if (w0) gsap.set(w0, { x: "30%" });
            if (w1) gsap.set(w1, { x: "18%" });
            if (w2) gsap.set(w2, { x: 0 });
          } else {
            if (w0) gsap.set(w0, { y: "0.45em" });
            if (w1) gsap.set(w1, { y: "0.18em" });
            if (w2) gsap.set(w2, { y: 0 });
          }

          // Place every 3D shape-letter card in its scattered depth & rotation
          for (let i = 0; i < HEADLINE_TOTAL; i++) {
            const card = cardRefs.current[i];
            if (!card) continue;
            const cfg = SCATTER_CONFIGS[i];
            gsap.set(card, {
              x: cfg.x * distScale,
              y: cfg.y * distScale,
              z: cfg.depth * (isDesktop ? 1 : 0.45),
              rotationZ: cfg.rot,
              rotationY: 0,
              scale: cfg.scale * (isDesktop ? 1 : 0.9),
              opacity: i % 3 === 0 ? 0.55 : 0.35, // Never a blank screen at t=0
              transformOrigin: "50% 50%",
              force3D: true,
            });
          }

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: stageRef.current,
              start: "top top",
              end: isDesktop ? "+=280%" : "+=170%",
              pin: true,
              scrub: 0.65,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          // Timeline canvas length = 1.0
          tl.to({}, { duration: 1 }, 0);

          // Step 1: Smooth background blend Cream -> Rust Red (no rectangle, no wipe)
          tl.to(
            stageRef.current,
            {
              backgroundColor: "#B83B0C",
              duration: 0.24,
              ease: "power2.inOut",
            },
            0
          );

          // Step 2: Scattered shapes float fully in
          for (let i = 0; i < HEADLINE_TOTAL; i++) {
            const card = cardRefs.current[i];
            if (!card) continue;
            tl.to(
              card,
              {
                opacity: 1,
                duration: 0.14,
                ease: "power1.out",
              },
              0.01 + (i % 5) * 0.018
            );
          }

          // Helper: curved flight path + halfway 3D rotateY flip to cream letter
          const scheduleCardFlight = (
            idx: number,
            start: number,
            dur: number
          ) => {
            const card = cardRefs.current[idx];
            if (!card) return;
            const cfg = SCATTER_CONFIGS[idx];
            const midX = cfg.arcX * distScale;
            const midY = cfg.arcY * distScale;
            const half = dur * 0.5;

            // Arc leg 1 -> midpoint detour
            tl.to(
              card,
              {
                x: midX,
                y: midY,
                rotationZ: cfg.rot * 0.35,
                scale: 1.12,
                z: Math.abs(cfg.depth) * 0.35,
                duration: half,
                ease: "sine.out",
              },
              start
            );

            // Arc leg 2 -> exact letter slot with soft landing
            tl.to(
              card,
              {
                x: 0,
                y: 0,
                rotationZ: 0,
                scale: 1,
                z: 0,
                duration: half,
                ease: "back.out(1.6)",
              },
              start + half
            );

            // Halfway 3D flip (rotateY: 0 -> 180) revealing the cream letter
            tl.to(
              card,
              {
                rotationY: 180,
                duration: dur * 0.58,
                ease: "power2.inOut",
              },
              start + dur * 0.24
            );
          };

          // Beat 1: "Start" (indices 0..4)
          for (let i = 0; i < 5; i++) {
            scheduleCardFlight(i, 0.14 + i * 0.032, 0.16);
          }
          if (w0) {
            tl.to(
              w0,
              {
                scale: 1.04,
                duration: 0.05,
                ease: "power2.out",
              },
              0.37
            );
            tl.to(
              w0,
              {
                scale: 1,
                duration: 0.07,
                ease: "back.out(2.1)",
              },
              0.42
            );
          }

          // Beat 2: "a" (index 5) + nudge "Start" to make room
          if (w0) {
            tl.to(
              w0,
              {
                ...(isDesktop ? { x: "14%" } : { y: "0.2em" }),
                duration: 0.14,
                ease: "power2.inOut",
              },
              0.38
            );
          }
          scheduleCardFlight(5, 0.38, 0.15);
          if (w1) {
            tl.to(
              w1,
              { scale: 1.08, duration: 0.04, ease: "power2.out" },
              0.5
            );
            tl.to(
              w1,
              { scale: 1, duration: 0.06, ease: "back.out(2.2)" },
              0.54
            );
          }

          // Beat 3: "project" (indices 6..12) + nudge "Start" & "a" to final center
          if (w0) {
            tl.to(
              w0,
              {
                ...(isDesktop ? { x: 0 } : { y: 0 }),
                duration: 0.18,
                ease: "power2.inOut",
              },
              0.5
            );
          }
          if (w1) {
            tl.to(
              w1,
              {
                ...(isDesktop ? { x: 0 } : { y: 0 }),
                duration: 0.18,
                ease: "power2.inOut",
              },
              0.5
            );
          }
          for (let i = 6; i < 13; i++) {
            scheduleCardFlight(i, 0.5 + (i - 6) * 0.028, 0.15);
          }
          if (w2) {
            tl.to(
              w2,
              { scale: 1.04, duration: 0.045, ease: "power2.out" },
              0.74
            );
            tl.to(
              w2,
              { scale: 1, duration: 0.065, ease: "back.out(2.1)" },
              0.785
            );
          }

          // Step 5: Scale complete sentence up to nearly full width, hold briefly,
          // then move smoothly to the top so the form rises underneath
          tl.to(
            headlineScaleRef.current,
            {
              scale: 1,
              duration: 0.08,
              ease: "power2.out",
            },
            0.78
          );
          tl.to(
            headlineScaleRef.current,
            {
              y: isDesktop ? "-28vh" : "-22vh",
              scale: isDesktop ? 0.62 : 0.78,
              duration: 0.12,
              ease: "power2.inOut",
            },
            0.88
          );
        }
      }
    );

    return () => mm.revert();
  }, [isReducedMotion]);

  return (
    <section
      id="contact"
      aria-label="Contact"
      className="relative z-10 w-full bg-[#B83B0C] text-[#F3F2E9] overflow-x-clip"
    >
      {/* ----------------------------------------------------------------- */}
      {/* 1. ENTRY: Cream -> Rust Red + 3D-Flipping Hero Shapes             */}
      {/* ----------------------------------------------------------------- */}
      {isReducedMotion ? (
        <div className="w-full px-6 sm:px-10 md:px-14 pt-20 pb-8 max-w-[1520px] mx-auto">
          <h2 className="font-luckiest-guy uppercase tracking-[0.01em] leading-[0.96] text-[#F3F2E9] text-[clamp(3rem,9.5vw,9rem)]">
            {HEADLINE}
          </h2>
        </div>
      ) : (
        <div
          ref={stageRef}
          style={{ perspective: "1200px" }}
          className="relative w-full h-[100svh] bg-[#F3F2E9] overflow-hidden flex items-center justify-center px-4 sm:px-8 md:px-12"
        >
          <div
            ref={headlineScaleRef}
            style={{ transformStyle: "preserve-3d" }}
            className="w-full max-w-[1560px] flex items-center justify-center will-change-transform"
          >
            <h2
              aria-label={HEADLINE}
              style={{
                fontSize: "clamp(2.8rem, 9.2vw, 8.8rem)",
                transformStyle: "preserve-3d",
              }}
              className="font-luckiest-guy uppercase tracking-[0.01em] leading-[0.98] text-[#F3F2E9] flex flex-col md:flex-row items-center justify-center gap-[0.06em] md:gap-[0.22em]"
            >
              {HEADLINE_META.map((wm, wIdx) => (
                <span
                  key={wm.word}
                  aria-hidden="true"
                  ref={(el) => {
                    wordRefs.current[wIdx] = el;
                  }}
                  style={{ transformStyle: "preserve-3d" }}
                  className="inline-flex items-baseline whitespace-nowrap will-change-transform"
                >
                  {wm.chars.map((char, cIdx) => {
                    const globalIdx = wm.startIdx + cIdx;
                    return (
                      <span
                        key={cIdx}
                        ref={(el) => {
                          cardRefs.current[globalIdx] = el;
                        }}
                        style={{ transformStyle: "preserve-3d" }}
                        className="relative inline-block will-change-transform"
                      >
                        {/* Back face: Hero geometric specimen shape (visible at rotateY: 0deg) */}
                        <span
                          aria-hidden="true"
                          style={{
                            backfaceVisibility: "hidden",
                            WebkitBackfaceVisibility: "hidden",
                          }}
                          className="absolute inset-0 flex items-center justify-center pointer-events-none"
                        >
                          <span className="w-[0.74em] h-[0.74em] block">
                            <HeroSpecimenGlyph index={globalIdx} />
                          </span>
                        </span>

                        {/* Front face: Cream letter (revealed after 3D flip rotateY: 180deg) */}
                        <span
                          style={{
                            transform: "rotateY(180deg)",
                            backfaceVisibility: "hidden",
                            WebkitBackfaceVisibility: "hidden",
                          }}
                          className="inline-block text-[#F3F2E9]"
                        >
                          {char}
                        </span>
                      </span>
                    );
                  })}
                </span>
              ))}
            </h2>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------------- */}
      {/* 2. UNPINNED FORM (Safe for typing & mobile keyboard!)             */}
      {/* ----------------------------------------------------------------- */}
      <div className="relative z-10 w-full max-w-[1520px] mx-auto px-6 sm:px-10 md:px-14 pt-12 sm:pt-16 pb-20 sm:pb-28 space-y-20 sm:space-y-28">
        <div id="contact-form" className="w-full scroll-mt-10">
          <ContactForm />
        </div>

        {/* --------------------------------------------------------------- */}
        {/* 3. LARGE CHANNELS ROWS (Fill with cream on hover / focus)       */}
        {/* --------------------------------------------------------------- */}
        <div className="border-t border-[#F3F2E9]/35">
          {channels.map((ch) => (
            <div
              key={ch.num}
              className="group relative border-b border-[#F3F2E9]/35 transition-colors duration-250 hover:bg-[#F3F2E9] focus-within:bg-[#F3F2E9]"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-6 sm:py-8 px-3 sm:px-5">
                <a
                  href={ch.href}
                  target={ch.external ? "_blank" : undefined}
                  rel={ch.external ? "noreferrer noopener" : undefined}
                  className="flex-1 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8 min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#541B0D]"
                >
                  <span className="font-space-mono text-[14px] uppercase tracking-[0.12em] text-[#F3F2E9]/80 group-hover:text-[#B83B0C] group-focus-within:text-[#B83B0C] w-24 shrink-0 transition-colors">
                    {ch.label}
                  </span>
                  <span className="font-inter-tight font-semibold tracking-[-0.02em] text-[#F3F2E9] group-hover:text-[#541B0D] group-focus-within:text-[#541B0D] text-[clamp(1.4rem,3vw,2.6rem)] truncate transition-colors">
                    {ch.value}
                  </span>
                </a>

                <div className="flex items-center gap-4 shrink-0">
                  {ch.isEmail && (
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex items-center gap-2 px-4 py-2 border border-[#F3F2E9]/60 group-hover:border-[#541B0D] group-focus-within:border-[#541B0D] text-[#F3F2E9] group-hover:text-[#541B0D] group-focus-within:text-[#541B0D] font-space-mono text-[14px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#541B0D]"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  )}

                  <ArrowUpRight className="w-6 h-6 text-[#F3F2E9] group-hover:text-[#541B0D] group-focus-within:text-[#541B0D] transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
