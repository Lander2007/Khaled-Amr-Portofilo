"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const STATIONS = [
  {
    num: "01",
    leftWord: "Frontend",
    rightWord: "Architecture",
    side: "left" as const,
    tilt: -2,
    shape: "circles" as const,
    skills: [
      {
        name: "Next.js (App Router)",
        detail: "Server components, streaming SSR, parallel routes",
      },
      {
        name: "React 19 & TypeScript",
        detail: "Strict generics, custom hooks, predictable state",
      },
      {
        name: "CSS & Tailwind v4",
        detail: "Fluid clamp tokens, CSS variables, subgrid layouts",
      },
      {
        name: "Semantic HTML5 & ARIA",
        detail: "Accessible landmarks, focus management, screen reader clarity",
      },
    ],
  },
  {
    num: "02",
    leftWord: "Interaction",
    rightWord: "& Motion",
    side: "right" as const,
    tilt: 2,
    shape: "hexagon" as const,
    skills: [
      {
        name: "GSAP & ScrollTrigger",
        detail: "Context lifecycles, scrubbed timelines, responsive matchMedia",
      },
      {
        name: "Three.js & WebGL",
        detail: "Custom GLSL shaders, interactive spatial canvases",
      },
      {
        name: "Web Audio API",
        detail: "Real-time frequency analysis, generative audio kinetics",
      },
      {
        name: "SVG Geometry & Physics",
        detail: "Custom vector specimens, spring-damper micro-interactions",
      },
    ],
  },
  {
    num: "03",
    leftWord: "Spatial &",
    rightWord: "Bilingual",
    side: "left" as const,
    tilt: -1.5,
    shape: "triangles" as const,
    skills: [
      {
        name: "Native Arabic RTL Engine",
        detail: "Logical CSS properties (inline-start, inline-end)",
      },
      {
        name: "Optical Typography",
        detail: "Dynamic Arabic/Latin leading balance & curated font pairings",
      },
      {
        name: "Fluid Mathematical Scaling",
        detail: "Viewport clamp() algorithms and responsive type grids",
      },
      {
        name: "Internationalization (i18n)",
        detail: "Locale-aware routing, formatting, and directional parity",
      },
    ],
  },
  {
    num: "04",
    leftWord: "Engineering",
    rightWord: "Discipline",
    side: "right" as const,
    tilt: 1.8,
    shape: "bars" as const,
    skills: [
      {
        name: "Zero CLS Layout Stability",
        detail: "Fixed aspect containers, priority asset preloading",
      },
      {
        name: "GPU Layer Compositing",
        detail: "Strict transform/opacity exclusivity and frame-budget discipline",
      },
      {
        name: "Accessibility Standards",
        detail: "prefers-reduced-motion, keyboard flows, high contrast",
      },
      {
        name: "Profiling & Verification",
        detail: "Chrome DevTools performance traces and FPS auditing",
      },
    ],
  },
];

function StationShape({ kind }: { kind: (typeof STATIONS)[number]["shape"] }) {
  switch (kind) {
    case "circles":
      return (
        <svg viewBox="0 0 56 56" className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 overflow-visible" aria-hidden="true">
          <circle cx="28" cy="28" r="23" fill="none" stroke="#541B0D" strokeWidth="2.5" />
          <circle cx="28" cy="28" r="11" fill="#B83B0C" />
        </svg>
      );
    case "hexagon":
      return (
        <svg viewBox="0 0 56 56" className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 overflow-visible" aria-hidden="true">
          <polygon points="28,4 50,16 50,40 28,52 6,40 6,16" fill="#541B0D" />
          <polygon points="28,16 39,22 39,34 28,40 17,34 17,22" fill="#B83B0C" />
        </svg>
      );
    case "triangles":
      return (
        <svg viewBox="0 0 56 48" className="w-11 h-9 sm:w-13 sm:h-11 shrink-0 overflow-visible" aria-hidden="true">
          <polygon points="4,42 22,8 40,42" fill="#B83B0C" />
          <polygon points="20,44 37,14 54,44" fill="none" stroke="#541B0D" strokeWidth="2.6" />
        </svg>
      );
    case "bars":
      return (
        <svg viewBox="0 0 48 56" className="w-9 h-10 sm:w-10 sm:h-12 shrink-0 overflow-visible" aria-hidden="true">
          <rect x="4" y="10" width="8" height="38" fill="#541B0D" />
          <rect x="19" y="20" width="8" height="28" fill="#B83B0C" />
          <rect x="34" y="6" width="8" height="42" fill="none" stroke="#541B0D" strokeWidth="2.5" />
        </svg>
      );
  }
}

export default function SceneCapabilities() {
  const isReducedMotion = usePrefersReducedMotion();

  const stageRef = useRef<HTMLDivElement>(null);
  const titleAnchorRef = useRef<HTMLDivElement>(null);
  const stationRefs = useRef<(HTMLDivElement | null)[]>([]);
  const drawPathRef = useRef<SVGPathElement>(null);
  const shapeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [svgSize, setSvgSize] = useState({ w: 1200, h: 2000 });
  const [pathD, setPathD] = useState("");

  // Build smooth bold SVG path with 2 clean loops from real measured station positions
  const buildMeasuredPath = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const stageRect = stage.getBoundingClientRect();
    const w = stageRect.width;
    const h = stageRect.height;
    if (w <= 0 || h <= 0) return;

    setSvgSize({ w, h });

    const isDesktop = w >= 768;
    const cx = w * 0.5;
    const startY = titleAnchorRef.current
      ? Math.max(0, titleAnchorRef.current.getBoundingClientRect().bottom - stageRect.top)
      : 0;

    // Collect vertical centers of every measured station
    const ys = stationRefs.current.map((el, i) => {
      if (!el) return startY + ((h - startY) * (i + 0.5)) / 4;
      const r = el.getBoundingClientRect();
      return r.top - stageRect.top + r.height * 0.45;
    });

    if (isDesktop) {
      // Route through the OPEN opposite corridor beside each station so the line NEVER crosses a title or card!
      const p0x = cx;
      const p1x = w * 0.78; // opposite Station 0 (left)
      const p2x = w * 0.22; // opposite Station 1 (right)
      const p3x = w * 0.78; // opposite Station 2 (left)
      const p4x = w * 0.22; // opposite Station 3 (right)

      const y0 = ys[0];
      const y1 = ys[1];
      const y2 = ys[2];
      const y3 = ys[3];

      // Two clean loops placed in the open space between stations 1->2 and 2->3
      const loop1Y = (y0 + y1) * 0.5;
      const loop2Y = (y2 + y3) * 0.5;

      const d = [
        `M ${p0x.toFixed(1)} ${startY.toFixed(1)}`,
        // Sweep right into open space beside Station 01
        `C ${p0x.toFixed(1)} ${(startY + 90).toFixed(1)}, ${p1x.toFixed(1)} ${(y0 - 110).toFixed(1)}, ${p1x.toFixed(1)} ${y0.toFixed(1)}`,
        // Loop 1 (clean wide loop in open band between Station 01 & 02)
        `C ${p1x.toFixed(1)} ${(loop1Y - 60).toFixed(1)}, ${(cx + 120).toFixed(1)} ${(loop1Y - 95).toFixed(1)}, ${cx.toFixed(1)} ${(loop1Y - 10).toFixed(1)}`,
        `C ${(cx - 90).toFixed(1)} ${(loop1Y + 60).toFixed(1)}, ${(cx + 75).toFixed(1)} ${(loop1Y + 120).toFixed(1)}, ${(cx - 10).toFixed(1)} ${(loop1Y + 20).toFixed(1)}`,
        `C ${(cx - 110).toFixed(1)} ${(loop1Y - 65).toFixed(1)}, ${p2x.toFixed(1)} ${(y1 - 120).toFixed(1)}, ${p2x.toFixed(1)} ${y1.toFixed(1)}`,
        // Smooth wide curve across to open space beside Station 03
        `C ${p2x.toFixed(1)} ${(y1 + 180).toFixed(1)}, ${p3x.toFixed(1)} ${(y2 - 190).toFixed(1)}, ${p3x.toFixed(1)} ${y2.toFixed(1)}`,
        // Loop 2 (clean wide loop in open band between Station 03 & 04)
        `C ${p3x.toFixed(1)} ${(loop2Y - 55).toFixed(1)}, ${(cx + 110).toFixed(1)} ${(loop2Y - 90).toFixed(1)}, ${cx.toFixed(1)} ${loop2Y.toFixed(1)}`,
        `C ${(cx - 95).toFixed(1)} ${(loop2Y + 75).toFixed(1)}, ${(cx + 80).toFixed(1)} ${(loop2Y + 120).toFixed(1)}, ${(cx - 15).toFixed(1)} ${(loop2Y + 15).toFixed(1)}`,
        `C ${(cx - 120).toFixed(1)} ${(loop2Y - 60).toFixed(1)}, ${p4x.toFixed(1)} ${(y3 - 130).toFixed(1)}, ${p4x.toFixed(1)} ${y3.toFixed(1)}`,
        // End EXACTLY at bottom center edge leading into Contact
        `C ${p4x.toFixed(1)} ${(h - 80).toFixed(1)}, ${cx.toFixed(1)} ${(h - 60).toFixed(1)}, ${cx.toFixed(1)} ${h.toFixed(1)}`,
      ].join(" ");

      setPathD(d);
    } else {
      // Simpler gentle vertical path along the left margin edge on mobile
      const edgeL = Math.max(14, w * 0.06);
      const edgeR = Math.min(w - 14, w * 0.94);
      const d = [
        `M ${cx.toFixed(1)} ${startY.toFixed(1)}`,
        `C ${cx.toFixed(1)} ${(startY + 60).toFixed(1)}, ${edgeL.toFixed(1)} ${(ys[0] - 80).toFixed(1)}, ${edgeL.toFixed(1)} ${ys[0].toFixed(1)}`,
        `C ${edgeL.toFixed(1)} ${(ys[0] + 150).toFixed(1)}, ${edgeR.toFixed(1)} ${(ys[1] - 150).toFixed(1)}, ${edgeR.toFixed(1)} ${ys[1].toFixed(1)}`,
        `C ${edgeR.toFixed(1)} ${(ys[1] + 150).toFixed(1)}, ${edgeL.toFixed(1)} ${(ys[2] - 150).toFixed(1)}, ${edgeL.toFixed(1)} ${ys[2].toFixed(1)}`,
        `C ${edgeL.toFixed(1)} ${(ys[2] + 150).toFixed(1)}, ${edgeR.toFixed(1)} ${(ys[3] - 150).toFixed(1)}, ${edgeR.toFixed(1)} ${ys[3].toFixed(1)}`,
        `C ${edgeR.toFixed(1)} ${(h - 60).toFixed(1)}, ${cx.toFixed(1)} ${(h - 40).toFixed(1)}, ${cx.toFixed(1)} ${h.toFixed(1)}`,
      ].join(" ");
      setPathD(d);
    }
  }, []);

  useEffect(() => {
    buildMeasuredPath();
    document.fonts?.ready?.then(buildMeasuredPath);

    const stage = stageRef.current;
    if (!stage) return;
    const ro = new ResizeObserver(buildMeasuredPath);
    ro.observe(stage);
    window.addEventListener("resize", buildMeasuredPath);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", buildMeasuredPath);
    };
  }, [buildMeasuredPath]);

  // Animate path draw mapped via getTotalLength() so tip tracks ~60% viewport height
  useEffect(() => {
    if (isReducedMotion || !pathD) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const pathEl = drawPathRef.current;
      const stage = stageRef.current;
      if (pathEl && stage) {
        const totalLen = pathEl.getTotalLength();
        gsap.set(pathEl, {
          strokeDasharray: totalLen,
          strokeDashoffset: totalLen,
        });

        gsap.to(pathEl, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: stage,
            start: "top 60%",
            end: "bottom 60%",
            scrub: 0.35,
            invalidateOnRefresh: true,
          },
        });
      }

      // Spin each flat hero shape in when line reaches its station
      shapeRefs.current.forEach((sEl) => {
        if (!sEl) return;
        gsap.fromTo(
          sEl,
          { scale: 0.25, rotation: -180, opacity: 0 },
          {
            scale: 1,
            rotation: 0,
            opacity: 1,
            duration: 0.6,
            ease: "back.out(1.7)",
            scrollTrigger: {
              trigger: sEl,
              start: "top 66%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      // Pop each skill card in at a slight tilt
      cardRefs.current.forEach((cEl, idx) => {
        if (!cEl) return;
        const targetTilt = STATIONS[idx]?.tilt ?? 0;
        gsap.fromTo(
          cEl,
          { y: 26, opacity: 0, scale: 0.94, rotation: targetTilt * 2 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            rotation: targetTilt,
            duration: 0.6,
            ease: "power3.out",
            scrollTrigger: {
              trigger: cEl,
              start: "top 72%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, stageRef);

    return () => ctx.revert();
  }, [isReducedMotion, pathD]);

  return (
    <section
      id="skills"
      aria-label="Capabilities"
      className="relative w-full bg-[#F3F2E9] text-[#541B0D] overflow-x-clip"
    >
      {/* Vertical Scroll-Drawn Measured Path Stage (starts at title, ends at bottom edge) */}
      <div
        ref={stageRef}
        className="relative w-full max-w-[1440px] mx-auto px-6 sm:px-10 md:px-14 pt-20 sm:pt-28 pb-16 sm:pb-20"
      >
        {/* Bold 16px Rust-Red SVG Path Over Faint Track (strictly behind text at z-0) */}
        {pathD && (
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${svgSize.w} ${svgSize.h}`}
            className="pointer-events-none absolute inset-0 w-full h-full z-0 overflow-visible"
          >
            <path
              d={pathD}
              fill="none"
              stroke="rgba(84, 27, 13, 0.14)"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              ref={drawPathRef}
              d={pathD}
              fill="none"
              stroke="#B83B0C"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}

        {/* Intro Title Anchor (path starts right underneath) */}
        <div
          ref={titleAnchorRef}
          className="relative z-10 text-center pb-14 sm:pb-20"
        >
          <p className="font-sans text-[15px] sm:text-[16px] uppercase tracking-[0.14em] text-[#B83B0C] font-semibold mb-3">
            Capabilities
          </p>
          <h2 className="font-luckiest-guy uppercase tracking-[0.015em] leading-[0.94] text-[#541B0D] text-[clamp(3rem,8vw,7.4rem)]">
            What I Build
          </h2>
        </div>

        {/* Four Alternating Discipline Stations (no trailing empty scroll after last station) */}
        <div className="relative z-10 flex flex-col gap-20 sm:gap-28 md:gap-36">
          {STATIONS.map((station, idx) => {
            const isRight = station.side === "right";
            return (
              <div
                key={station.num}
                ref={(el) => {
                  stationRefs.current[idx] = el;
                }}
                className={`flex flex-col ${
                  isRight ? "items-end" : "items-start"
                }`}
              >
                <div className="w-[78%] md:w-full max-w-[500px] space-y-4 md:space-y-5">
                  <div className="space-y-2">
                    <span className="font-sans text-[14px] font-semibold tracking-[0.12em] text-[#B83B0C]">
                      {station.num} / 04
                    </span>
                    <h3 className="flex flex-wrap items-center gap-x-4 gap-y-2 font-higher uppercase tracking-[-0.01em] leading-[0.9] text-[#541B0D] text-[clamp(2.8rem,5.6vw,5.2rem)]">
                      <span>{station.leftWord}</span>
                      <span
                        ref={(el) => {
                          shapeRefs.current[idx] = el;
                        }}
                        className="inline-flex items-center justify-center will-change-transform"
                      >
                        <StationShape kind={station.shape} />
                      </span>
                      <span>{station.rightWord}</span>
                    </h3>
                  </div>

                  {/* Tilted Discipline Skills Card */}
                  <div
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    style={
                      isReducedMotion
                        ? { transform: `rotate(${station.tilt}deg)` }
                        : undefined
                    }
                    className="w-full bg-[#EAE8DC] border border-[#541B0D]/20 p-4 sm:p-6 md:p-7 will-change-transform"
                  >
                    <ul className="divide-y divide-[#541B0D]/14">
                      {station.skills.map((skill) => (
                        <li
                          key={skill.name}
                          className="py-2.5 md:py-3 first:pt-0 last:pb-0 space-y-0.5"
                        >
                          <p className="font-sans text-[15px] md:text-[17px] font-semibold text-[#541B0D]">
                            {skill.name}
                          </p>
                          <p className="font-sans text-[14px] md:text-[15px] text-[#541B0D]/76">
                            {skill.detail}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
