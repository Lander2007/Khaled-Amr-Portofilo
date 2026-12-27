"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { PROJECTS } from "@/data/projectsData";

const LAST_ARCHIVE_ROWS = PROJECTS.slice(-6);

const STATEMENT =
  "Software should feel intentional and alive—uniting structural engineering rigor with expressive typographic motion.";
const STATEMENT_WORDS = STATEMENT.split(" ");

// Keyword triggers for the 5 margin hero shapes
const TRIGGER_WORDS = [
  { key: "intentional", wordMatch: "intentional" },
  { key: "alive", wordMatch: "alive" },
  { key: "structural", wordMatch: "structural" },
  { key: "rigor", wordMatch: "rigor" },
  { key: "motion", wordMatch: "motion" },
] as const;

const { WORD_META, TOTAL_CHARS, TRIGGER_INDICES } = (() => {
  let cursor = 0;
  const triggers: number[] = TRIGGER_WORDS.map(() => 0);

  const meta = STATEMENT_WORDS.map((word) => {
    const startIdx = cursor;
    const chars = word.split("");
    cursor += chars.length;

    const lower = word.toLowerCase();
    TRIGGER_WORDS.forEach((tw, tIdx) => {
      if (lower.includes(tw.wordMatch)) {
        triggers[tIdx] = startIdx;
      }
    });

    return { word, startIdx, chars };
  });

  return { WORD_META: meta, TOTAL_CHARS: cursor, TRIGGER_INDICES: triggers };
})();

const P1_TITLE = "Type Safety & Accessibility";
const P1_COPY =
  "Semantic HTML, strict TypeScript contracts, keyboard navigation, and zero layout shift across devices.";

const P2_TITLE = "Motion Discipline";
const P2_COPY =
  "GPU-composited transform and opacity choreography built with GSAP and native browser physics.";

const P3_TITLE_EN = "Bilingual RTL & LTR Systems";
const P3_TITLE_AR = "أنظمة ثنائية اللغة";
const P3_COPY =
  "Native Arabic and English logical layout architectures with optical typographic balance.";
const P3_COPY_AR =
  "بنية تخطيط منطقية أصلية للعربية والإنجليزية مع توازن بصري دقيق للخطوط.";

const LETTER_OFFSETS = [
  { x: -10, y: -26, r: -7 },
  { x: 6, y: 18, r: 5 },
  { x: -4, y: -14, r: -4 },
  { x: 9, y: 24, r: 8 },
  { x: -7, y: -20, r: -6 },
  { x: 5, y: 14, r: 4 },
  { x: -8, y: 22, r: -5 },
  { x: 7, y: -18, r: 6 },
];

export default function SceneBehindTheWork() {
  const isReducedMotion = usePrefersReducedMotion();

  const unifiedStageRef = useRef<HTMLDivElement>(null);
  const flapLayerRef = useRef<HTMLDivElement>(null);
  const flapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const flapShadeFrontRefs = useRef<(HTMLDivElement | null)[]>([]);
  const flapShadeBackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const creamLayerRef = useRef<HTMLDivElement>(null);
  const portalTitleRef = useRef<HTMLHeadingElement>(null);
  const statementWrapRef = useRef<HTMLDivElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const shapeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shapeParallaxRefs = useRef<(HTMLDivElement | null)[]>([]);

  const panel1Ref = useRef<HTMLElement>(null);
  const panel2Ref = useRef<HTMLElement>(null);
  const panel3Ref = useRef<HTMLElement>(null);

  const p1LetterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const p1ShapeRef = useRef<SVGSVGElement>(null);
  const p2TitleRef = useRef<HTMLHeadingElement>(null);
  const p2ShapeRef = useRef<SVGSVGElement>(null);
  const p3ShapeRef = useRef<SVGSVGElement>(null);
  const p3BarRef = useRef<HTMLDivElement>(null);
  const p3EnTitleRef = useRef<HTMLHeadingElement>(null);
  const p3ArTitleRef = useRef<HTMLHeadingElement>(null);
  const p3EnCopyRef = useRef<HTMLParagraphElement>(null);
  const p3ArCopyRef = useRef<HTMLParagraphElement>(null);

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

        const stageEl = unifiedStageRef.current;
        const flapLayerEl = flapLayerRef.current;
        const creamEl = creamLayerRef.current;
        const titleEl = portalTitleRef.current;
        const stmtWrapEl = statementWrapRef.current;

        if (stageEl && flapLayerEl && creamEl && titleEl && stmtWrapEl) {
          const flapCount = isDesktop ? 6 : 4;
          const activeFlaps = flapRefs.current
            .slice(0, flapCount)
            .filter((el): el is HTMLDivElement => el !== null);
          const validChars = charRefs.current
            .slice(0, TOTAL_CHARS)
            .filter((el): el is HTMLSpanElement => el !== null);
          const validShapes = shapeRefs.current.filter(
            (el): el is HTMLDivElement => el !== null
          );

          const charActive = new Array<boolean>(TOTAL_CHARS).fill(false);
          const shapeActive = new Array<boolean>(TRIGGER_WORDS.length).fill(false);

          // Initial resting states: flaps show last archive project rows immediately (zero empty maroon screen)
          gsap.set(flapLayerEl, { autoAlpha: 1 });
          gsap.set(creamEl, { autoAlpha: 0 });
          gsap.set(activeFlaps, { rotationX: 0, force3D: true });
          flapShadeFrontRefs.current.slice(0, flapCount).forEach((el) => {
            if (el) gsap.set(el, { opacity: 0 });
          });
          flapShadeBackRefs.current.slice(0, flapCount).forEach((el) => {
            if (el) gsap.set(el, { opacity: 0 });
          });

          // Unified title starts optically centered at giant size matching the flap backs exactly
          gsap.set(titleEl, {
            opacity: 1,
            scale: 1,
            y: isDesktop ? "32vh" : "28vh",
            transformOrigin: "50% 0%",
          });
          gsap.set(stmtWrapEl, {
            opacity: 0,
            y: 16,
          });
          // Faded maroon baseline ready for elastic bounce reveal
          gsap.set(validChars, {
            color: "rgba(84, 27, 13, 0.2)",
            opacity: 1,
            y: "0.4em",
            scaleY: 1.14,
            transformOrigin: "50% 100%",
          });
          gsap.set(validShapes, {
            scale: 0.35,
            opacity: 0,
            rotation: -14,
          });

          const FILL_START = 0.56;
          const FILL_END = 0.96;

          const masterTl = gsap.timeline({
            scrollTrigger: {
              trigger: stageEl,
              start: "top top",
              end: isDesktop ? "+=340%" : "+=240%",
              pin: true,
              scrub: 0.55,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const p = self.progress;
                const fillNorm = Math.max(
                  0,
                  Math.min(1, (p - FILL_START) / (FILL_END - FILL_START))
                );
                const targetCount = Math.floor(fillNorm * (TOTAL_CHARS + 1));

                // Elastic bounce per letter (self-paced, reverses smoothly on scroll up)
                for (let i = 0; i < TOTAL_CHARS; i++) {
                  const el = charRefs.current[i];
                  if (!el) continue;

                  const shouldBeActive = i < targetCount;
                  if (shouldBeActive && !charActive[i]) {
                    charActive[i] = true;
                    gsap.to(el, {
                      y: 0,
                      scaleY: 1,
                      color: "#541B0D",
                      duration: 0.9,
                      ease: "elastic.out(1, 0.6)",
                      overwrite: "auto",
                    });
                  } else if (!shouldBeActive && charActive[i]) {
                    charActive[i] = false;
                    gsap.to(el, {
                      y: "0.4em",
                      scaleY: 1.14,
                      color: "rgba(84, 27, 13, 0.2)",
                      duration: 0.45,
                      ease: "power2.out",
                      overwrite: "auto",
                    });
                  }
                }

                // Pop in the 5 margin hero shapes as the fill passes their words
                for (let s = 0; s < TRIGGER_WORDS.length; s++) {
                  const sEl = shapeRefs.current[s];
                  if (!sEl) continue;

                  const shouldShow = targetCount > TRIGGER_INDICES[s];
                  if (shouldShow && !shapeActive[s]) {
                    shapeActive[s] = true;
                    gsap.to(sEl, {
                      scale: 1,
                      opacity: 1,
                      rotation: s % 2 === 0 ? 6 : -6,
                      duration: 0.85,
                      ease: "elastic.out(1, 0.65)",
                      overwrite: "auto",
                    });
                  } else if (!shouldShow && shapeActive[s]) {
                    shapeActive[s] = false;
                    gsap.to(sEl, {
                      scale: 0.35,
                      opacity: 0,
                      rotation: -14,
                      duration: 0.35,
                      ease: "power2.in",
                      overwrite: "auto",
                    });
                  }
                }
              },
            },
          });

          // Normalized 0 -> 1 timeline length
          masterTl.to({}, { duration: 1 }, 0);

          // 1. Staggered top-to-bottom 3D split-flap flip (rotateX: 0 -> 180)
          const flipDur = isDesktop ? 0.2 : 0.24;
          const flipStagger = isDesktop ? 0.054 : 0.078;

          activeFlaps.forEach((flapEl, i) => {
            const startAt = i * flipStagger;
            const midAt = startAt + flipDur * 0.5;
            const fShade = flapShadeFrontRefs.current[i];
            const bShade = flapShadeBackRefs.current[i];

            masterTl.to(
              flapEl,
              {
                rotationX: 180,
                duration: flipDur,
                ease: "power2.inOut",
              },
              startAt
            );

            // Soft shading peaks as each flap turns edge-on
            if (fShade) {
              masterTl.to(
                fShade,
                { opacity: 0.42, duration: flipDur * 0.5, ease: "sine.in" },
                startAt
              );
              masterTl.to(
                fShade,
                { opacity: 0, duration: flipDur * 0.08, ease: "none" },
                midAt
              );
            }
            if (bShade) {
              masterTl.to(
                bShade,
                { opacity: 0.42, duration: flipDur * 0.08, ease: "none" },
                midAt - flipDur * 0.04
              );
              masterTl.to(
                bShade,
                { opacity: 0, duration: flipDur * 0.48, ease: "sine.out" },
                midAt
              );
            }
          });

          // 2. Seamless handoff once last flap lands flat at rotateX: 180deg
          const handoffAt = (flapCount - 1) * flipStagger + flipDur;
          masterTl.set(creamEl, { autoAlpha: 1 }, handoffAt);
          masterTl.set(flapLayerEl, { autoAlpha: 0 }, handoffAt);

          // 3. Giant "Behind the work" shrinks & travels to its top position
          masterTl.to(
            titleEl,
            {
              y: 0,
              scale: isDesktop ? 0.36 : 0.52,
              duration: 0.14,
              ease: "power3.inOut",
            },
            handoffAt + 0.01
          );

          // 4. Statement wrapper enters cleanly below top title
          masterTl.to(
            stmtWrapEl,
            {
              opacity: 1,
              y: 0,
              duration: 0.1,
              ease: "power2.out",
            },
            Math.max(handoffAt + 0.05, 0.52)
          );

          // 5. Slow parallax drift on the 5 margin hero shapes
          shapeParallaxRefs.current.forEach((pEl, idx) => {
            if (!pEl) return;
            const dir = idx % 2 === 0 ? -1 : 1;
            masterTl.fromTo(
              pEl,
              { y: dir * 22 },
              { y: dir * -26, duration: 0.44, ease: "none" },
              FILL_START
            );
          });
        }

        // -------------------------------------------------------------
        // Principle 01 — Type Safety & Accessibility
        // -------------------------------------------------------------
        if (panel1Ref.current) {
          const letters = p1LetterRefs.current.filter(
            (el): el is HTMLSpanElement => el !== null
          );

          letters.forEach((el, idx) => {
            const off = LETTER_OFFSETS[idx % LETTER_OFFSETS.length];
            gsap.fromTo(
              el,
              { x: off.x, y: off.y, rotation: off.r, opacity: 0.55 },
              {
                x: 0,
                y: 0,
                rotation: 0,
                opacity: 1,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: panel1Ref.current,
                  start: "top 78%",
                  end: "top 18%",
                  scrub: 0.55,
                },
              }
            );
          });

          if (p1ShapeRef.current) {
            gsap.fromTo(
              p1ShapeRef.current,
              { y: 70, rotation: -6 },
              {
                y: -24,
                rotation: 0,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: panel1Ref.current,
                  start: "top 85%",
                  end: "bottom 20%",
                  scrub: 0.6,
                },
              }
            );
          }
        }

        // -------------------------------------------------------------
        // Principle 02 — Motion Discipline
        // -------------------------------------------------------------
        if (panel2Ref.current && p2TitleRef.current) {
          gsap.fromTo(
            p2TitleRef.current,
            { yPercent: 108 },
            {
              yPercent: 0,
              ease: "power3.out",
              scrollTrigger: {
                trigger: panel2Ref.current,
                start: "top 72%",
                end: "top 16%",
                scrub: 0.55,
              },
            }
          );

          if (p2ShapeRef.current) {
            gsap.fromTo(
              p2ShapeRef.current,
              { y: 110 },
              {
                y: -90,
                ease: "power3.inOut",
                scrollTrigger: {
                  trigger: panel2Ref.current,
                  start: "top 90%",
                  end: "bottom 10%",
                  scrub: 0.65,
                },
              }
            );
          }
        }

        // -------------------------------------------------------------
        // Principle 03 — Bilingual RTL & LTR Systems
        // Synced right-to-left rust-red bar wipe via clip-path.
        // English erased ahead of bar, Arabic revealed behind it.
        // Paragraph wipes slightly after title. Shape glides & mirrors.
        // -------------------------------------------------------------
        if (
          panel3Ref.current &&
          p3BarRef.current &&
          p3EnTitleRef.current &&
          p3ArTitleRef.current &&
          p3EnCopyRef.current &&
          p3ArCopyRef.current
        ) {
          gsap.set(p3EnTitleRef.current, { clipPath: "inset(0% 0% 0% 0%)" });
          gsap.set(p3ArTitleRef.current, { clipPath: "inset(0% 0% 0% 100%)" });
          gsap.set(p3EnCopyRef.current, { clipPath: "inset(0% 0% 0% 0%)" });
          gsap.set(p3ArCopyRef.current, { clipPath: "inset(0% 0% 0% 100%)" });
          gsap.set(p3BarRef.current, { left: "100%", autoAlpha: 1 });

          const p3Tl = gsap.timeline({
            scrollTrigger: {
              trigger: panel3Ref.current,
              start: "top top",
              end: isDesktop ? "+=120%" : "+=95%",
              pin: true,
              scrub: 0.5,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          // Normalized 0 -> 1 timeline
          p3Tl.to({}, { duration: 1 }, 0);

          // Title bar + title clip-paths strictly locked together (0.05 -> 0.72)
          p3Tl.to(
            p3BarRef.current,
            { left: "0%", duration: 0.67, ease: "none" },
            0.05
          );
          p3Tl.to(
            p3EnTitleRef.current,
            { clipPath: "inset(0% 100% 0% 0%)", duration: 0.67, ease: "none" },
            0.05
          );
          p3Tl.to(
            p3ArTitleRef.current,
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.67, ease: "none" },
            0.05
          );

          // Paragraph wipes slightly after the title (0.22 -> 0.88)
          p3Tl.to(
            p3EnCopyRef.current,
            { clipPath: "inset(0% 100% 0% 0%)", duration: 0.66, ease: "none" },
            0.22
          );
          p3Tl.to(
            p3ArCopyRef.current,
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.66, ease: "none" },
            0.22
          );

          // Cropped chamfered stem glides to mirrored side during sweep (power3.inOut)
          if (p3ShapeRef.current) {
            p3Tl.fromTo(
              p3ShapeRef.current,
              { x: "0vw", scaleX: 1 },
              {
                x: isDesktop ? "-86vw" : "-76vw",
                scaleX: -1,
                duration: 0.78,
                ease: "power3.inOut",
              },
              0.08
            );
          }
        }
      }
    );

    let alive = true;
    const refreshAfterAssets = () => {
      if (alive) ScrollTrigger.refresh();
    };

    if ("fonts" in document) {
      document.fonts.ready.then(refreshAfterAssets).catch(() => {});
    }
    window.addEventListener("load", refreshAfterAssets);

    return () => {
      alive = false;
      window.removeEventListener("load", refreshAfterAssets);
      mm.revert();
    };
  }, [isReducedMotion]);

  // =========================================================================
  // REDUCED MOTION: Static readable layout
  // =========================================================================
  if (isReducedMotion) {
    return (
      <div id="about" className="relative w-full bg-[#F3F2E9] text-[#541B0D]">
        <section className="px-6 sm:px-10 md:px-14 py-20 sm:py-28 max-w-[1520px] mx-auto space-y-10">
          <h2 className="font-luckiest-guy uppercase tracking-[0.01em] leading-[0.95] text-[#541B0D] text-[clamp(3rem,7.5vw,7rem)]">
            Behind the work
          </h2>
          <p
            style={{ fontSize: "clamp(28px, min(6vw, 8.5svh), 96px)" }}
            className="font-inter-tight font-semibold tracking-[-0.025em] leading-[1.08] text-[#B83B0C] max-w-[22ch]"
          >
            {STATEMENT}
          </p>
        </section>

        <section className="w-full bg-[#F3F2E9] text-[#541B0D] px-6 sm:px-10 md:px-14 py-24">
          <div className="max-w-[1520px] mx-auto space-y-6">
            <h3 className="font-manrope font-bold tracking-[-0.035em] leading-[1.04] text-[clamp(2.8rem,6.6vw,6.2rem)]">
              {P1_TITLE}
            </h3>
            <p className="font-sans text-[18px] leading-[1.6] text-[#541B0D]/80 max-w-[52ch]">
              {P1_COPY}
            </p>
          </div>
        </section>

        <section className="w-full bg-[#B83B0C] text-[#F3F2E9] px-6 sm:px-10 md:px-14 py-24">
          <div className="max-w-[1520px] mx-auto space-y-6">
            <h3 className="font-manrope font-bold tracking-[-0.035em] leading-[1.04] text-[clamp(2.8rem,6.6vw,6.2rem)]">
              {P2_TITLE}
            </h3>
            <p className="font-sans text-[18px] leading-[1.6] text-[#F3F2E9]/90 max-w-[52ch]">
              {P2_COPY}
            </p>
          </div>
        </section>

        <section className="w-full bg-[#541B0D] text-[#F3F2E9] px-6 sm:px-10 md:px-14 py-24">
          <div className="max-w-[1520px] mx-auto space-y-6">
            <h3 className="font-manrope font-bold tracking-[-0.035em] leading-[1.04] text-[clamp(2.8rem,6.6vw,6.2rem)]">
              {P3_TITLE_EN}
            </h3>
            <p className="font-sans text-[18px] leading-[1.6] text-[#F3F2E9]/88 max-w-[52ch]">
              {P3_COPY}
            </p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div id="about" className="relative w-full bg-[#2A0D06] text-[#541B0D]">
      {/* ----------------------------------------------------------------- */}
      {/* SINGLE UNIFIED PINNED STAGE:                                      */}
      {/* Split-flap 3D flip (6 desktop / 4 mobile flaps) from last archive */}
      {/* project rows -> seamless giant "Behind the work" -> shrinks to    */}
      {/* top while statement letters enter below.                          */}
      {/* ----------------------------------------------------------------- */}
      <div
        ref={unifiedStageRef}
        className="relative w-full h-[100svh] -mt-[2px] overflow-hidden bg-[#2A0D06]"
      >
        {/* LAYER 1: Seamless Cream Layer (takes over cleanly after last flap lands) */}
        <div
          ref={creamLayerRef}
          className="absolute inset-0 z-10 bg-[#F3F2E9] flex flex-col justify-start px-6 sm:px-10 md:px-16 pt-10 sm:pt-14 md:pt-16 pb-10 overflow-hidden"
        >
          {/* 5 Small Hero Geometric Shapes in Outer Margins Only (Never Touching Letters) */}
          <div aria-hidden="true" className="pointer-events-none hidden md:block absolute inset-0 z-0">
            <div
              ref={(el) => {
                shapeParallaxRefs.current[0] = el;
              }}
              className="absolute right-8 lg:right-14 top-14 will-change-transform"
            >
              <div
                ref={(el) => {
                  shapeRefs.current[0] = el;
                }}
                className="will-change-transform"
              >
                <svg viewBox="0 0 72 72" className="w-12 h-12 lg:w-14 lg:h-14 overflow-visible">
                  <circle cx="36" cy="36" r="30" fill="none" stroke="#541B0D" strokeWidth="1.8" />
                  <circle cx="36" cy="36" r="18" fill="none" stroke="#B83B0C" strokeWidth="2.4" />
                  <circle cx="36" cy="36" r="6" fill="#541B0D" />
                </svg>
              </div>
            </div>

            <div
              ref={(el) => {
                shapeParallaxRefs.current[1] = el;
              }}
              className="absolute left-8 lg:left-14 bottom-12 will-change-transform"
            >
              <div
                ref={(el) => {
                  shapeRefs.current[1] = el;
                }}
                className="will-change-transform"
              >
                <svg viewBox="0 0 60 48" className="w-12 h-10 lg:w-14 lg:h-11 overflow-visible">
                  <polygon points="4,40 24,6 44,40" fill="#B83B0C" />
                  <polygon points="22,44 40,14 58,44" fill="none" stroke="#541B0D" strokeWidth="1.6" />
                </svg>
              </div>
            </div>

            <div
              ref={(el) => {
                shapeParallaxRefs.current[2] = el;
              }}
              className="absolute left-6 lg:left-10 top-[44%] will-change-transform"
            >
              <div
                ref={(el) => {
                  shapeRefs.current[2] = el;
                }}
                className="will-change-transform"
              >
                <svg viewBox="0 0 48 68" className="w-9 h-12 lg:w-10 lg:h-14 overflow-visible">
                  <rect x="10" y="7" width="30" height="56" fill="none" stroke="#541B0D" strokeWidth="1.4" />
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M2 2 H34 V26 L25 33 L34 40 V60 H21 V38 H15 V60 H2 V2 Z M15 11 V25 H22 V11 H15 Z"
                    fill="#B83B0C"
                  />
                </svg>
              </div>
            </div>

            <div
              ref={(el) => {
                shapeParallaxRefs.current[3] = el;
              }}
              className="absolute right-7 lg:right-12 top-[48%] will-change-transform"
            >
              <div
                ref={(el) => {
                  shapeRefs.current[3] = el;
                }}
                className="flex items-end gap-[5px] will-change-transform"
              >
                <span className="w-[6px] h-10 bg-[#541B0D] block" />
                <span className="w-[6px] h-7 bg-[#B83B0C] block" />
                <span className="w-[6px] h-12 border border-[#541B0D] block" />
                <span className="w-[6px] h-5 bg-[#541B0D] block" />
              </div>
            </div>

            <div
              ref={(el) => {
                shapeParallaxRefs.current[4] = el;
              }}
              className="absolute right-10 lg:right-16 bottom-12 will-change-transform"
            >
              <div
                ref={(el) => {
                  shapeRefs.current[4] = el;
                }}
                className="will-change-transform"
              >
                <svg viewBox="0 0 48 56" className="w-10 h-12 overflow-visible">
                  <polygon points="4,4 44,4 24,28" fill="#541B0D" />
                  <rect x="4" y="36" width="40" height="7" fill="#B83B0C" />
                  <rect x="10" y="47" width="28" height="5" fill="none" stroke="#541B0D" strokeWidth="1.4" />
                </svg>
              </div>
            </div>
          </div>

          <div className="relative z-10 w-full max-w-[1440px] mx-auto md:px-14 flex-1 flex flex-col justify-between gap-6">
            {/* Title Row: starts at giant center matching flap backs, shrinks & glides to top */}
            <div className="shrink-0">
              <h2
                ref={portalTitleRef}
                className="font-luckiest-guy uppercase tracking-[0.015em] leading-[0.94] text-[#541B0D] text-center text-[clamp(3rem,10.2vw,10.2rem)] will-change-transform"
              >
                Behind the work
              </h2>
            </div>

            {/* Statement: Inter Tight 600 sized from both vw & svh so it never clips inside 100svh */}
            <div
              ref={statementWrapRef}
              className="my-auto pb-[6svh] flex items-center justify-center text-center"
            >
              <p
                aria-label={STATEMENT}
                style={{ fontSize: "clamp(28px, min(6vw, 8.5svh), 96px)" }}
                className="font-inter-tight font-semibold tracking-[-0.025em] leading-[1.08] max-w-[22ch] px-3 sm:px-6 text-center will-change-transform"
              >
                {WORD_META.map((wm, wIdx) => (
                  <span
                    key={`${wm.word}-${wIdx}`}
                    aria-hidden="true"
                    className="inline-block whitespace-nowrap mr-[0.2em]"
                  >
                    {wm.chars.map((char, cIdx) => {
                      const flatIdx = wm.startIdx + cIdx;
                      return (
                        <span
                          key={cIdx}
                          ref={(el) => {
                            charRefs.current[flatIdx] = el;
                          }}
                          className="inline-block will-change-transform"
                        >
                          {char}
                        </span>
                      );
                    })}
                  </span>
                ))}
              </p>
            </div>

            {/* Bottom balance spacer to keep statement vertically centered */}
            <div className="hidden sm:block h-4 shrink-0" aria-hidden="true" />
          </div>
        </div>

        {/* LAYER 2: 3D Split-Flap Stack (6 flaps desktop / 4 flaps mobile) */}
        <div
          ref={flapLayerRef}
          aria-hidden="true"
          style={{ perspective: "1400px" }}
          className="absolute inset-0 z-20 overflow-hidden pointer-events-none"
        >
          {LAST_ARCHIVE_ROWS.map((project, idx) => {
            const deskTop = `${(idx * 100) / 6}%`;
            const mobTop = `${(idx * 100) / 4}%`;
            const deskShift = `-${(idx * 100) / 6}svh`;
            const mobShift = `-${(idx * 100) / 4}svh`;

            return (
              <div
                key={project.slug}
                ref={(el) => {
                  flapRefs.current[idx] = el;
                }}
                style={
                  {
                    "--flap-top-desk": deskTop,
                    "--flap-top-mob": mobTop,
                    transformStyle: "preserve-3d",
                    transformOrigin: "50% 50%",
                  } as React.CSSProperties
                }
                className={`split-flap-band absolute inset-x-0 will-change-transform ${
                  idx >= 4 ? "hidden md:block" : "block"
                }`}
              >
                {/* FRONT FACE: Last Archive Project Row */}
                <div
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                  className="absolute inset-0 bg-[#2A0D06] border-b border-[#F3F2E9]/16 flex items-center justify-between px-6 sm:px-10 md:px-14 overflow-hidden"
                >
                  <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                    <span className="font-space-mono text-[14px] font-bold text-[#B83B0C] shrink-0">
                      {project.num}
                    </span>
                    <span className="font-luckiest-guy uppercase leading-none tracking-[0.02em] text-[#F3F2E9] text-[clamp(1.6rem,3.4vw,3.1rem)] truncate">
                      {project.title}
                    </span>
                  </div>
                  <div className="hidden sm:flex items-center gap-6 shrink-0 font-space-mono text-[14px] text-[#F3F2E9]/72">
                    <span>{project.category}</span>
                    <span>{project.year}</span>
                  </div>

                  {/* Soft turn shading overlay */}
                  <div
                    ref={(el) => {
                      flapShadeFrontRefs.current[idx] = el;
                    }}
                    className="absolute inset-0 bg-[#120502] opacity-0 pointer-events-none"
                  />
                </div>

                {/* BACK FACE: Cream + Exact Horizontal Slice of Giant "Behind the work" */}
                <div
                  style={{
                    transform: "rotateX(180deg)",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                  className="absolute inset-0 bg-[#F3F2E9] overflow-hidden"
                >
                  <div
                    style={
                      {
                        "--slice-shift-desk": deskShift,
                        "--slice-shift-mob": mobShift,
                      } as React.CSSProperties
                    }
                    className="split-flap-slice absolute inset-x-0 h-[100svh] flex flex-col justify-start px-6 sm:px-10 md:px-16 pt-10 sm:pt-14 md:pt-16"
                  >
                    <div className="w-full max-w-[1440px] mx-auto md:px-14">
                      <span className="block translate-y-[28vh] md:translate-y-[32vh] font-luckiest-guy uppercase tracking-[0.015em] leading-[0.94] text-[#541B0D] text-center text-[clamp(3rem,10.2vw,10.2rem)]">
                        Behind the work
                      </span>
                    </div>
                  </div>

                  {/* Soft turn shading overlay */}
                  <div
                    ref={(el) => {
                      flapShadeBackRefs.current[idx] = el;
                    }}
                    className="absolute inset-0 bg-[#2A0D06] opacity-0 pointer-events-none"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Scoped responsive geometry to prevent any 1px seams across 4/6 flap counts */}
        <style jsx>{`
          .split-flap-band {
            top: var(--flap-top-mob);
            height: calc(25% + 1px);
          }
          .split-flap-slice {
            top: var(--slice-shift-mob);
          }
          @media (min-width: 768px) {
            .split-flap-band {
              top: var(--flap-top-desk);
              height: calc(16.6667% + 1px);
            }
            .split-flap-slice {
              top: var(--slice-shift-desk);
            }
          }
        `}</style>
      </div>

      {/* ----------------------------------------------------------------- */}
      {/* THREE FULL-WIDTH STACKED PRINCIPLE PANELS                         */}
      {/* ----------------------------------------------------------------- */}
      <div className="relative w-full bg-[#F3F2E9]">
        {/* PANEL 01 — CREAM: Notched vertical stem snaps to grid */}
        <section
          ref={panel1Ref}
          style={{ zIndex: 10 }}
          className="sticky top-0 w-full h-[100svh] bg-[#F3F2E9] text-[#541B0D] flex items-center px-6 sm:px-10 md:px-14 overflow-hidden"
        >
          <svg
            ref={p1ShapeRef}
            aria-hidden="true"
            viewBox="0 0 220 560"
            className="pointer-events-none hidden md:block absolute -right-10 bottom-0 h-[82vh] w-auto fill-[#B83B0C] will-change-transform"
          >
            <polygon points="0,0 130,0 130,220 72,278 130,336 130,560 0,560" />
            <rect x="158" y="0" width="62" height="560" />
          </svg>

          <div className="relative z-10 w-full max-w-[1520px] mx-auto space-y-8 sm:space-y-10">
            <h3
              aria-label={P1_TITLE}
              className="font-manrope font-bold tracking-[-0.035em] leading-[1.04] text-[#541B0D] text-[clamp(2.6rem,6.4vw,6rem)] max-w-[16ch]"
            >
              {P1_TITLE.split(" ").map((word, wIdx, arr) => (
                <span key={wIdx} className="inline-block whitespace-nowrap">
                  {word.split("").map((char, cIdx) => {
                    const flatIdx = wIdx * 16 + cIdx;
                    return (
                      <span
                        key={cIdx}
                        ref={(el) => {
                          p1LetterRefs.current[flatIdx] = el;
                        }}
                        className="inline-block will-change-transform"
                      >
                        {char}
                      </span>
                    );
                  })}
                  {wIdx < arr.length - 1 && (
                    <span className="inline-block">&nbsp;</span>
                  )}
                </span>
              ))}
            </h3>

            <p className="font-sans text-[17px] sm:text-[20px] leading-[1.55] text-[#541B0D]/80 max-w-[44ch]">
              {P1_COPY}
            </p>
          </div>
        </section>

        {/* PANEL 02 — RUST RED: Tall narrow slot shape eases with scroll */}
        <section
          ref={panel2Ref}
          style={{ zIndex: 20 }}
          className="sticky top-0 w-full h-[100svh] bg-[#B83B0C] text-[#F3F2E9] flex items-center px-6 sm:px-10 md:px-14 overflow-hidden"
        >
          <svg
            ref={p2ShapeRef}
            aria-hidden="true"
            viewBox="0 0 200 620"
            className="pointer-events-none hidden md:block absolute -right-8 top-1/2 -translate-y-1/2 h-[96vh] w-auto fill-[#541B0D] will-change-transform"
          >
            <rect x="0" y="0" width="66" height="620" />
            <rect x="96" y="0" width="104" height="230" />
            <rect x="96" y="300" width="104" height="320" />
          </svg>

          <div className="relative z-10 w-full max-w-[1520px] mx-auto space-y-8 sm:space-y-10">
            <div className="overflow-hidden py-2 -my-2">
              <h3
                ref={p2TitleRef}
                className="font-manrope font-bold tracking-[-0.035em] leading-[1.06] text-[#F3F2E9] text-[clamp(2.6rem,6.4vw,6rem)] pb-2 will-change-transform"
              >
                {P2_TITLE}
              </h3>
            </div>

            <p className="font-sans text-[17px] sm:text-[20px] leading-[1.55] text-[#F3F2E9]/90 max-w-[44ch]">
              {P2_COPY}
            </p>
          </div>
        </section>

        {/* PANEL 03 — MAROON: Synced RTL/LTR clip-path wipe + thin rust-red bar */}
        <section
          ref={panel3Ref}
          style={{ zIndex: 30 }}
          className="relative w-full h-[100svh] bg-[#541B0D] text-[#F3F2E9] flex items-center px-6 sm:px-10 md:px-14 overflow-hidden"
        >
          {/* Single Cropped Higher Chamfered Stem — glides & mirrors during sweep */}
          <svg
            ref={p3ShapeRef}
            aria-hidden="true"
            viewBox="0 0 210 560"
            className="pointer-events-none hidden md:block absolute -right-8 top-1/2 -translate-y-1/2 h-[88vh] w-auto fill-[#B83B0C] will-change-transform origin-center"
          >
            <polygon points="0,0 210,0 210,560 0,560 0,348 86,280 0,212" />
          </svg>

          <div className="relative z-10 w-full max-w-[1520px] mx-auto space-y-8 sm:space-y-10">
            {/* Stacked Titles in the Exact Same Space — Zero Reflow, Same Baseline */}
            <div className="relative grid items-end w-full py-2">
              {/* Thin Vertical Rust-Red Sweep Bar */}
              <div
                ref={p3BarRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 w-[3px] bg-[#B83B0C] z-20 -translate-x-1/2 will-change-[left]"
              />

              {/* English Title (Left-Aligned, Erased Ahead of Bar) */}
              <h3
                ref={p3EnTitleRef}
                dir="ltr"
                className="col-start-1 row-start-1 text-left font-manrope font-bold tracking-[-0.035em] leading-[1.12] text-[#F3F2E9] text-[clamp(2.4rem,6vw,5.6rem)] pb-2 will-change-[clip-path]"
              >
                {P3_TITLE_EN}
              </h3>

              {/* Arabic Title (Right-Aligned, IBM Plex Sans Arabic 600, Revealed Behind Bar) */}
              <h3
                ref={p3ArTitleRef}
                dir="rtl"
                lang="ar"
                className="col-start-1 row-start-1 text-right font-arabic font-semibold leading-[1.32] text-[#F3F2E9] text-[clamp(2.5rem,6.2vw,6rem)] pb-2 will-change-[clip-path]"
              >
                {P3_TITLE_AR}
              </h3>
            </div>

            {/* Stacked Paragraphs Wiping Slightly After Title */}
            <div className="relative grid items-start w-full">
              <p
                ref={p3EnCopyRef}
                dir="ltr"
                className="col-start-1 row-start-1 text-left mr-auto font-sans text-[17px] sm:text-[20px] leading-[1.6] text-[#F3F2E9]/88 max-w-[44ch] will-change-[clip-path]"
              >
                {P3_COPY}
              </p>

              <p
                ref={p3ArCopyRef}
                dir="rtl"
                lang="ar"
                className="col-start-1 row-start-1 text-right ml-auto font-arabic font-medium text-[18px] sm:text-[21px] leading-[1.7] text-[#F3F2E9]/88 max-w-[42ch] will-change-[clip-path]"
              >
                {P3_COPY_AR}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
