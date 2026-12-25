"use client";

import { useRef, useEffect, useCallback } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export interface HeroScrollElements {
  wordRow1: HTMLDivElement | null;
  wordRow2: HTMLDivElement | null;
  wordRow3: HTMLDivElement | null;
  heroContent: HTMLDivElement | null;
}

interface Scene01HeroProps {
  isEmbedded?: boolean;
  onRegisterScrollElements?: (elements: HeroScrollElements) => void;
}

const WORDMARK = "KHALED AMR";
const CHARS = WORDMARK.split("");
const REF_FONT_SIZE = 200;

interface ShapePreset {
  xPct: number;
  yPct: number;
  size: number;
  baseRot: number;
  autoSpin: number;
  parallaxDepth: number;
}

const SHAPE_PRESETS: ShapePreset[] = [
  // 0: Concentric Circles Specimen (Upper-Left)
  { xPct: 0.08, yPct: 0.2, size: 64, baseRot: 0, autoSpin: 0, parallaxDepth: 14 },
  // 1: Sculpted "R" Letterform Specimen + Offset Frame (Upper-Left-Center)
  { xPct: 0.24, yPct: 0.13, size: 60, baseRot: -4, autoSpin: 0, parallaxDepth: -12 },
  // 2: 12-Point Geometric Starburst + Outlined Orbit Ring (Upper-Right)
  { xPct: 0.87, yPct: 0.17, size: 68, baseRot: 0, autoSpin: 0.18, parallaxDepth: 18 },
  // 3: Modular Vertical Stem Bars (Left Mid-Flank — Screenshot 1)
  { xPct: 0.07, yPct: 0.45, size: 54, baseRot: 0, autoSpin: 0, parallaxDepth: -10 },
  // 4: Inverted Apex Triangle & Crossbars (Right Upper-Mid — Screenshot 2)
  { xPct: 0.82, yPct: 0.39, size: 52, baseRot: 0, autoSpin: 0, parallaxDepth: 13 },
  // 5: Interlocking Counter Rectangles (Left Inner-Mid)
  { xPct: 0.18, yPct: 0.41, size: 52, baseRot: 0, autoSpin: 0, parallaxDepth: -15 },
  // 6: Paired Geometric Triangles (Upper-Center-Right)
  { xPct: 0.71, yPct: 0.14, size: 50, baseRot: 6, autoSpin: 0, parallaxDepth: 11 },
];

interface FlexibleSpecimenState {
  initialized: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  baseRot: number;
  spinAngle: number;
  spinVel: number;
  autoSpin: number;
  size: number;
  parallaxDepth: number;
  parallaxX: number;
  parallaxY: number;
  targetParallaxX: number;
  targetParallaxY: number;
  scaleSpring: number;
  scaleVel: number;
  squashX: number;
  squashXVel: number;
  hovered: boolean;
  dragging: boolean;
  grabOffsetX: number;
  grabOffsetY: number;
  lastPtrX: number;
  lastPtrY: number;
  floatPhase: number;
  z: number;
}

export default function Scene01Hero({
  onRegisterScrollElements,
}: Scene01HeroProps = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const wordmarkBarRef = useRef<HTMLDivElement>(null);
  const wordmarkFitRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const croppedLeftRef = useRef<HTMLDivElement>(null);
  const croppedRightRef = useRef<HTMLDivElement>(null);

  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const shapeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const topZRef = useRef(30);

  const prefersReducedMotion = usePrefersReducedMotion();

  // Per-character 120fps spring hover wave (grounded baseline)
  const charPhysicsRef = useRef(
    CHARS.map(() => ({
      energy: 0,
      vel: 0,
      target: 0,
      impulse: 0,
      impulseVel: 0,
    }))
  );
  const pointerCharIdxRef = useRef<number | null>(null);

  // Geometric specimen states (gentle float + mouse parallax + full-canvas flexible drag)
  const shapeStatesRef = useRef<FlexibleSpecimenState[]>(
    SHAPE_PRESETS.map((preset, i) => ({
      initialized: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: preset.baseRot,
      baseRot: preset.baseRot,
      spinAngle: 0,
      spinVel: preset.autoSpin,
      autoSpin: preset.autoSpin,
      size: preset.size,
      parallaxDepth: preset.parallaxDepth,
      parallaxX: 0,
      parallaxY: 0,
      targetParallaxX: 0,
      targetParallaxY: 0,
      scaleSpring: 1,
      scaleVel: 0,
      squashX: 0,
      squashXVel: 0,
      hovered: false,
      dragging: false,
      grabOffsetX: 0,
      grabOffsetY: 0,
      lastPtrX: 0,
      lastPtrY: 0,
      floatPhase: i * 1.15,
      z: 24 + i,
    }))
  );

  useEffect(() => {
    if (onRegisterScrollElements) {
      onRegisterScrollElements({
        wordRow1: null,
        wordRow2: null,
        wordRow3: null,
        heroContent: wordmarkFitRef.current,
      });
    }
  }, [onRegisterScrollElements]);

  // Fit KHALED AMR cleanly across the bottom of the Hero (exact Screenshot 3 proportions)
  const fitHigherWordmark = useCallback(() => {
    const barEl = wordmarkBarRef.current;
    const fitEl = wordmarkFitRef.current;
    const measureEl = measureRef.current;
    const sectionEl = sectionRef.current;
    if (!barEl || !fitEl || !measureEl || !sectionEl) return;

    const isMobile = window.innerWidth < 768;
    const availW = isMobile ? Math.max(0, barEl.clientWidth - 32) : barEl.clientWidth;
    const heroH = sectionEl.clientHeight;
    const refW = measureEl.getBoundingClientRect().width;
    if (availW <= 0 || heroH <= 0 || refW <= 0) return;

    const baseStatureY = isMobile ? 1.24 : 1.22;
    const widthFittedFontSize = REF_FONT_SIZE * (availW / refW);
    const maxVisualCapHeight = heroH * 0.43;
    const maxAllowedFontSize = maxVisualCapHeight / (0.75 * baseStatureY);
    const finalFontSize = Math.min(widthFittedFontSize, maxAllowedFontSize);

    fitEl.style.fontSize = `${finalFontSize.toFixed(2)}px`;
    fitEl.style.transform = `scale3d(1, ${baseStatureY}, 1)`;
    fitEl.style.opacity = "1";
  }, []);

  // Initialize or keep specimens inside full Hero bounds
  const syncShapeBounds = useCallback(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;
    const w = sectionEl.clientWidth;
    const h = sectionEl.clientHeight;
    if (w <= 0 || h <= 0) return;

    shapeStatesRef.current.forEach((st, idx) => {
      const preset = SHAPE_PRESETS[idx];
      if (!st.initialized) {
        st.x = Math.max(
          14,
          Math.min(w - st.size - 14, w * preset.xPct - st.size / 2)
        );
        st.y = Math.max(
          14,
          Math.min(h - st.size - 14, h * preset.yPct - st.size / 2)
        );
        st.initialized = true;
      } else {
        st.x = Math.max(10, Math.min(w - st.size - 10, st.x));
        st.y = Math.max(10, Math.min(h - st.size - 10, st.y));
      }
    });
  }, []);

  const triggerDominoWave = useCallback((originIdx = 0) => {
    charPhysicsRef.current.forEach((st, idx) => {
      if (CHARS[idx] === " ") return;
      const dist = Math.abs(idx - originIdx);
      setTimeout(() => {
        st.impulseVel += 0.34;
      }, dist * 38);
    });
  }, []);

  // GSAP Entrance + Subtle Scroll Parallax on Cropped Background Typography
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const sectionEl = sectionRef.current;
    const barEl = wordmarkBarRef.current;
    if (!sectionEl || !barEl) return;

    fitHigherWordmark();
    syncShapeBounds();

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.from(".hero-formal-copy", {
          y: 18,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });

        gsap.from(".hero-specimen-inner", {
          scale: 0.5,
          opacity: 0,
          duration: 0.85,
          stagger: 0.055,
          delay: 0.14,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });

        const validLetters = letterRefs.current.filter(
          (el): el is HTMLSpanElement => el !== null
        );
        if (validLetters.length > 0) {
          gsap.from(validLetters, {
            yPercent: 32,
            opacity: 0,
            duration: 0.95,
            stagger: 0.035,
            ease: "power4.out",
            delay: 0.05,
            clearProps: "opacity",
          });
        }

        // Subtle opposite scroll parallax strictly on the cropped background fragments
        if (croppedLeftRef.current) {
          gsap.to(croppedLeftRef.current, {
            yPercent: -16,
            ease: "none",
            scrollTrigger: {
              trigger: sectionEl,
              start: "top top",
              end: "bottom top",
              scrub: 0.65,
            },
          });
        }

        if (croppedRightRef.current) {
          gsap.to(croppedRightRef.current, {
            yPercent: 14,
            ease: "none",
            scrollTrigger: {
              trigger: sectionEl,
              start: "top top",
              end: "bottom top",
              scrub: 0.65,
            },
          });
        }
      }
    }, sectionEl);

    let resizeRaf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        fitHigherWordmark();
        syncShapeBounds();
      });
    });
    ro.observe(barEl);
    ro.observe(sectionEl);

    let mounted = true;
    if ("fonts" in document) {
      document.fonts.ready
        .then(() => {
          if (mounted) {
            fitHigherWordmark();
            ScrollTrigger.refresh();
          }
        })
        .catch(() => {});
    }

    return () => {
      mounted = false;
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      ctx.revert();
    };
  }, [fitHigherWordmark, syncShapeBounds, prefersReducedMotion]);

  // 120fps Loop: Grounded KHALED AMR Hover Wave + Flexible Full-Canvas Specimens
  useEffect(() => {
    let rafId = 0;

    const STIFFNESS = 0.14;
    const DAMPING = 0.75;
    const SPREAD = 1.55;
    const MAX_STRETCH = 0.18;

    const tick = (now: number) => {
      const timeSec = now * 0.001;

      // 1. Wordmark Variable-Height Spring Wave (Bottom Baseline Locked & Unclipped)
      const ptrIdx = pointerCharIdxRef.current;
      const charStates = charPhysicsRef.current;

      for (let i = 0; i < CHARS.length; i++) {
        if (CHARS[i] === " ") continue;
        const st = charStates[i];

        if (ptrIdx !== null && !prefersReducedMotion) {
          const d = Math.abs(i - ptrIdx);
          st.target = Math.exp(-(d * d) / (2 * SPREAD * SPREAD));
        } else {
          st.target = 0;
        }

        st.vel = (st.vel + (st.target - st.energy) * STIFFNESS) * DAMPING;
        st.energy += st.vel;

        st.impulseVel = (st.impulseVel - st.impulse * 0.13) * 0.76;
        st.impulse += st.impulseVel;

        const power = Math.max(0, Math.min(1.35, st.energy + st.impulse));
        const letterEl = letterRefs.current[i];

        if (letterEl) {
          const sy = 1 + power * MAX_STRETCH;
          const sx = 1 - power * 0.018;
          letterEl.style.transform = `scale3d(${sx.toFixed(4)}, ${sy.toFixed(4)}, 1)`;

          // Subtle architectural color shift: Burnt Orange #B83B0C (184,59,12) -> Dark Brown #541B0D (84,27,13) / Deep Rust
          const mix = Math.min(1, power * 0.75);
          const r = Math.round(184 + (84 - 184) * mix);
          const g = Math.round(59 + (27 - 59) * mix);
          const b = Math.round(12 + (13 - 12) * mix);
          letterEl.style.color = `rgb(${r}, ${g}, ${b})`;
        }
      }

      // 2. Geometric Specimens: Calm Float + Subtle Mouse Parallax + Full-Hero Flexible Drag
      const sectionEl = sectionRef.current;
      const heroW = sectionEl ? sectionEl.clientWidth : 1200;
      const heroH = sectionEl ? sectionEl.clientHeight : 800;
      const sStates = shapeStatesRef.current;

      // Soft specimen-to-specimen elastic collision
      for (let i = 0; i < sStates.length; i++) {
        for (let j = i + 1; j < sStates.length; j++) {
          const a = sStates[i];
          const b = sStates[j];
          if (!a.initialized || !b.initialized) continue;

          const ax = a.x + a.size * 0.5;
          const ay = a.y + a.size * 0.5;
          const bx = b.x + b.size * 0.5;
          const by = b.y + b.size * 0.5;
          const dx = bx - ax;
          const dy = by - ay;
          const dist = Math.hypot(dx, dy);
          const minDist = (a.size + b.size) * 0.46;

          if (dist > 0.01 && dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = minDist - dist;

            if (!a.dragging) {
              a.x -= nx * overlap * 0.5;
              a.y -= ny * overlap * 0.5;
              a.vx -= nx * overlap * 0.2;
              a.vy -= ny * overlap * 0.2;
              a.squashXVel += 0.06;
            }
            if (!b.dragging) {
              b.x += nx * overlap * 0.5;
              b.y += ny * overlap * 0.5;
              b.vx += nx * overlap * 0.2;
              b.vy += ny * overlap * 0.2;
              b.squashXVel += 0.06;
            }
          }
        }
      }

      for (let i = 0; i < sStates.length; i++) {
        const st = sStates[i];
        const el = shapeRefs.current[i];
        if (!el || !st.initialized) continue;

        const minX = 8;
        const maxX = Math.max(minX, heroW - st.size - 8);
        const minY = 8;
        const maxY = Math.max(minY, heroH - st.size - 8);

        // Smooth mouse parallax interpolation
        st.parallaxX += (st.targetParallaxX - st.parallaxX) * 0.07;
        st.parallaxY += (st.targetParallaxY - st.parallaxY) * 0.07;

        if (!st.dragging) {
          st.x += st.vx;
          st.y += st.vy;
          st.vx *= 0.962;
          st.vy *= 0.962;

          if (Math.abs(st.vx) < 0.02) st.vx = 0;
          if (Math.abs(st.vy) < 0.02) st.vy = 0;

          if (st.x < minX) {
            st.x = minX;
            st.vx = Math.abs(st.vx) * 0.76;
            st.squashXVel -= Math.min(0.2, Math.abs(st.vx) * 0.022 + 0.05);
          } else if (st.x > maxX) {
            st.x = maxX;
            st.vx = -Math.abs(st.vx) * 0.76;
            st.squashXVel -= Math.min(0.2, Math.abs(st.vx) * 0.022 + 0.05);
          }

          if (st.y < minY) {
            st.y = minY;
            st.vy = Math.abs(st.vy) * 0.76;
            st.squashXVel += Math.min(0.2, Math.abs(st.vy) * 0.022 + 0.05);
          } else if (st.y > maxY) {
            st.y = maxY;
            st.vy = -Math.abs(st.vy) * 0.76;
            st.squashXVel += Math.min(0.2, Math.abs(st.vy) * 0.022 + 0.05);
          }

          st.rot += (st.baseRot + st.vx * 0.85 - st.rot) * 0.11;
        } else {
          st.x = Math.max(0, Math.min(heroW - st.size, st.x));
          st.y = Math.max(0, Math.min(heroH - st.size, st.y));
        }

        const targetScale = st.dragging ? 1.12 : st.hovered ? 1.06 : 1.0;
        st.scaleVel =
          (st.scaleVel + (targetScale - st.scaleSpring) * 0.22) * 0.68;
        st.scaleSpring += st.scaleVel;

        const velocityStretch = Math.min(
          0.16,
          (Math.abs(st.vx) - Math.abs(st.vy)) * 0.0075
        );
        st.squashXVel =
          (st.squashXVel + (velocityStretch - st.squashX) * 0.24) * 0.66;
        st.squashX += st.squashXVel;

        const floatY =
          !prefersReducedMotion &&
          !st.dragging &&
          Math.hypot(st.vx, st.vy) < 0.35
            ? Math.sin(timeSec * 1.15 + st.floatPhase) * 4.5
            : 0;

        if (st.autoSpin !== 0 && !prefersReducedMotion) {
          st.spinAngle = (st.spinAngle + st.spinVel) % 360;
          st.spinVel += (st.autoSpin - st.spinVel) * 0.035;
        }

        const sx = st.scaleSpring * (1 + st.squashX);
        const sy = st.scaleSpring * (1 - st.squashX * 0.85);
        const rot = st.autoSpin !== 0 ? st.spinAngle : st.rot;
        const renderX = st.x + (st.dragging ? 0 : st.parallaxX);
        const renderY = st.y + floatY + (st.dragging ? 0 : st.parallaxY);

        el.style.zIndex = String(st.z);
        el.style.transform = `translate3d(${renderX.toFixed(2)}px, ${renderY.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale3d(${sx.toFixed(4)}, ${sy.toFixed(4)}, 1)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  // Subtle Mouse Parallax across Hero
  const handleHeroPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (prefersReducedMotion) return;
      const sectionEl = sectionRef.current;
      if (!sectionEl) return;

      const rect = sectionEl.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;

      shapeStatesRef.current.forEach((st) => {
        st.targetParallaxX = nx * st.parallaxDepth;
        st.targetParallaxY = ny * st.parallaxDepth * 0.85;
      });
    },
    [prefersReducedMotion]
  );

  const handleHeroPointerLeave = useCallback(() => {
    shapeStatesRef.current.forEach((st) => {
      st.targetParallaxX = 0;
      st.targetParallaxY = 0;
    });
  }, []);

  // Flexible Full-Hero Drag & Throw Handler for Specimens
  const handleShapePointerDown = useCallback(
    (index: number, e: React.PointerEvent<HTMLDivElement>) => {
      e.stopPropagation();
      const sectionEl = sectionRef.current;
      const el = e.currentTarget;
      const st = shapeStatesRef.current[index];
      if (!st || !sectionEl) return;

      const heroRect = sectionEl.getBoundingClientRect();
      const localX = e.clientX - heroRect.left;
      const localY = e.clientY - heroRect.top;

      // Bake current parallax offset smoothly into x/y on grab so there is zero snap
      st.x += st.parallaxX;
      st.y += st.parallaxY;
      st.parallaxX = 0;
      st.parallaxY = 0;
      st.targetParallaxX = 0;
      st.targetParallaxY = 0;

      topZRef.current += 1;
      st.z = topZRef.current;
      st.dragging = true;
      st.vx = 0;
      st.vy = 0;
      st.grabOffsetX = localX - st.x;
      st.grabOffsetY = localY - st.y;
      st.lastPtrX = e.clientX;
      st.lastPtrY = e.clientY;
      st.squashXVel += 0.1;
      st.scaleVel += 0.07;

      el.setPointerCapture(e.pointerId);

      const onMove = (ev: PointerEvent) => {
        const curRect = sectionEl.getBoundingClientRect();
        const nextX = ev.clientX - curRect.left;
        const nextY = ev.clientY - curRect.top;

        const dx = ev.clientX - st.lastPtrX;
        const dy = ev.clientY - st.lastPtrY;
        st.lastPtrX = ev.clientX;
        st.lastPtrY = ev.clientY;

        st.x = nextX - st.grabOffsetX;
        st.y = nextY - st.grabOffsetY;
        st.vx = st.vx * 0.35 + dx * 0.75;
        st.vy = st.vy * 0.35 + dy * 0.75;
        st.rot = st.baseRot + Math.max(-22, Math.min(22, dx * 0.8));

        if (st.autoSpin !== 0) {
          st.spinVel = Math.max(-9, Math.min(9, dx * 0.45));
        }
      };

      const onUp = () => {
        st.dragging = false;
        st.squashXVel -= 0.07;
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onUp);
      };

      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);
    },
    []
  );

  const handleShapeHover = useCallback((index: number, entered: boolean) => {
    const st = shapeStatesRef.current[index];
    if (!st) return;
    st.hovered = entered;
    if (entered && !st.dragging) {
      st.squashXVel += 0.045;
    }
  }, []);

  const handleWordmarkMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const fitEl = wordmarkFitRef.current;
      if (!fitEl) return;
      const rect = fitEl.getBoundingClientRect();
      const rel = (e.clientX - rect.left) / Math.max(1, rect.width);
      pointerCharIdxRef.current = Math.max(
        0,
        Math.min(CHARS.length - 1, rel * (CHARS.length - 1))
      );
    },
    []
  );

  const handleWordmarkLeave = useCallback(() => {
    pointerCharIdxRef.current = null;
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Khaled Amr Hero"
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      className="relative w-full h-[100svh] min-h-[640px] bg-[#F3F2E9] text-[#541B0D] overflow-hidden flex flex-col justify-between pt-16 sm:pt-20 pb-10 sm:pb-14 md:pb-16 select-none"
    >
      {/* Subtle Non-Interactive Archival Paper Film Grain */}
      <svg
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 z-50 h-full w-full opacity-[0.028] mix-blend-multiply"
      >
        <filter id="specimen-hero-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.84"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#specimen-hero-grain)" />
      </svg>

      {/* Offscreen Unscaled Reference Node for Exact Bottom Wordmark Fit */}
      <div
        ref={measureRef}
        aria-hidden="true"
        style={{ fontSize: `${REF_FONT_SIZE}px` }}
        className="font-higher uppercase whitespace-nowrap leading-none tracking-[-0.024em] inline-flex items-baseline fixed top-0 left-0 invisible pointer-events-none -z-10"
      >
        {CHARS.map((ch, idx) =>
          ch === " " ? (
            <span key={idx} className="inline-block w-[0.14em]" />
          ) : (
            <span key={idx} className="inline-block">
              {ch}
            </span>
          )
        )}
      </div>

      {/* ================================================================= */}
      {/* CROPPED BACKGROUND WATERMARK TYPOGRAPHY (SCREENSHOTS 1 & 2)       */}
      {/* ================================================================= */}
      <div
        ref={croppedLeftRef}
        aria-hidden="true"
        className="pointer-events-none absolute -left-[4.5vw] top-[8%] z-0 will-change-transform"
      >
        <span className="font-higher uppercase leading-none tracking-[-0.03em] specimen-fragment-outline block text-[clamp(16rem,36vw,39rem)]">
          KA
        </span>
      </div>

      <div
        ref={croppedRightRef}
        aria-hidden="true"
        className="pointer-events-none absolute -right-[3.8vw] top-[10%] z-0 will-change-transform"
      >
        <span className="font-higher uppercase leading-none tracking-[-0.03em] text-[#B83B0C]/[0.055] block text-[clamp(16rem,35vw,38rem)]">
          MR
        </span>
      </div>

      {/* ================================================================= */}
      {/* GEOMETRIC SPECIMEN SHAPES (FLEXIBLE & FREE ACROSS ENTIRE HERO)    */}
      {/* ================================================================= */}
      <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden">
        {/* Specimen 0: Concentric Circles */}
        <div
          ref={(el) => {
            shapeRefs.current[0] = el;
          }}
          onPointerDown={(e) => handleShapePointerDown(0, e)}
          onPointerEnter={() => handleShapeHover(0, true)}
          onPointerLeave={() => handleShapeHover(0, false)}
          className="absolute top-0 left-0 pointer-events-auto cursor-grab active:cursor-grabbing touch-none will-change-transform"
        >
          <div className="hero-specimen-inner">
            <svg
              viewBox="0 0 72 72"
              className="w-13 h-13 sm:w-16 sm:h-16 overflow-visible"
              aria-hidden="true"
            >
              <circle
                cx="36"
                cy="36"
                r="31"
                fill="none"
                stroke="#541B0D"
                strokeWidth="1.5"
              />
              <circle
                cx="36"
                cy="36"
                r="19"
                fill="none"
                stroke="#B83B0C"
                strokeWidth="2.2"
              />
              <circle cx="36" cy="36" r="6.5" fill="#541B0D" />
            </svg>
          </div>
        </div>

        {/* Specimen 1: Sculpted "R" Letterform Specimen + Offset Frame */}
        <div
          ref={(el) => {
            shapeRefs.current[1] = el;
          }}
          onPointerDown={(e) => handleShapePointerDown(1, e)}
          onPointerEnter={() => handleShapeHover(1, true)}
          onPointerLeave={() => handleShapeHover(1, false)}
          className="absolute top-0 left-0 pointer-events-auto cursor-grab active:cursor-grabbing touch-none will-change-transform"
        >
          <div className="hero-specimen-inner">
            <svg
              viewBox="0 0 48 68"
              className="w-10 h-14 sm:w-11 sm:h-16 overflow-visible"
              aria-hidden="true"
            >
              <rect
                x="10"
                y="7"
                width="30"
                height="56"
                fill="none"
                stroke="#541B0D"
                strokeWidth="1.3"
              />
              {/* Authentic geometric "R" with counter aperture & 45-deg notch */}
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M2 2 H34 V26 L25 33 L34 40 V60 H21 V38 H15 V60 H2 V2 Z M15 11 V25 H22 V11 H15 Z"
                fill="#B83B0C"
              />
            </svg>
          </div>
        </div>

        {/* Specimen 2: 12-Point Geometric Starburst + Outlined Orbit */}
        <div
          ref={(el) => {
            shapeRefs.current[2] = el;
          }}
          onPointerDown={(e) => handleShapePointerDown(2, e)}
          onPointerEnter={() => handleShapeHover(2, true)}
          onPointerLeave={() => handleShapeHover(2, false)}
          className="absolute top-0 left-0 pointer-events-auto cursor-grab active:cursor-grabbing touch-none will-change-transform"
        >
          <div className="hero-specimen-inner">
            <svg
              viewBox="0 0 88 88"
              className="w-14 h-14 sm:w-[68px] sm:h-[68px] overflow-visible"
              aria-hidden="true"
            >
              <circle
                cx="50"
                cy="38"
                r="29"
                fill="none"
                stroke="#541B0D"
                strokeWidth="1.35"
              />
              <polygon
                points="38,6 44,21 58,11 55,27 70,27 59,38 70,49 55,49 58,65 44,55 38,70 32,55 18,65 21,49 6,49 17,38 6,27 21,27 18,11 32,21"
                fill="#B83B0C"
              />
            </svg>
          </div>
        </div>

        {/* Specimen 3: Modular Vertical Stem Bars (Screenshot 1) */}
        <div
          ref={(el) => {
            shapeRefs.current[3] = el;
          }}
          onPointerDown={(e) => handleShapePointerDown(3, e)}
          onPointerEnter={() => handleShapeHover(3, true)}
          onPointerLeave={() => handleShapeHover(3, false)}
          className="hidden sm:block absolute top-0 left-0 pointer-events-auto cursor-grab active:cursor-grabbing touch-none will-change-transform"
        >
          <div className="hero-specimen-inner flex items-end gap-[5px] p-1">
            <span className="w-[6px] h-11 bg-[#541B0D] block" />
            <span className="w-[6px] h-8 bg-[#B83B0C] block" />
            <span className="w-[6px] h-13 border border-[#541B0D] block" />
            <span className="w-[6px] h-6 bg-[#541B0D] block" />
          </div>
        </div>

        {/* Specimen 4: Inverted Apex Triangle & Crossbars (Screenshot 2) */}
        <div
          ref={(el) => {
            shapeRefs.current[4] = el;
          }}
          onPointerDown={(e) => handleShapePointerDown(4, e)}
          onPointerEnter={() => handleShapeHover(4, true)}
          onPointerLeave={() => handleShapeHover(4, false)}
          className="hidden sm:block absolute top-0 left-0 pointer-events-auto cursor-grab active:cursor-grabbing touch-none will-change-transform"
        >
          <div className="hero-specimen-inner">
            <svg
              viewBox="0 0 48 56"
              className="w-10 h-12 overflow-visible"
              aria-hidden="true"
            >
              <polygon points="4,4 44,4 24,28" fill="#541B0D" />
              <rect x="4" y="36" width="40" height="7" fill="#B83B0C" />
              <rect
                x="10"
                y="47"
                width="28"
                height="5"
                fill="none"
                stroke="#541B0D"
                strokeWidth="1.25"
              />
            </svg>
          </div>
        </div>

        {/* Specimen 5: Interlocking Counter Rectangles */}
        <div
          ref={(el) => {
            shapeRefs.current[5] = el;
          }}
          onPointerDown={(e) => handleShapePointerDown(5, e)}
          onPointerEnter={() => handleShapeHover(5, true)}
          onPointerLeave={() => handleShapeHover(5, false)}
          className="hidden md:block absolute top-0 left-0 pointer-events-auto cursor-grab active:cursor-grabbing touch-none will-change-transform"
        >
          <div className="hero-specimen-inner">
            <svg
              viewBox="0 0 54 64"
              className="w-11 h-13 overflow-visible"
              aria-hidden="true"
            >
              <rect
                x="16"
                y="4"
                width="26"
                height="52"
                fill="none"
                stroke="#B83B0C"
                strokeWidth="1.6"
              />
              <rect x="6" y="14" width="16" height="44" fill="#541B0D" />
            </svg>
          </div>
        </div>

        {/* Specimen 6: Paired Geometric Triangles */}
        <div
          ref={(el) => {
            shapeRefs.current[6] = el;
          }}
          onPointerDown={(e) => handleShapePointerDown(6, e)}
          onPointerEnter={() => handleShapeHover(6, true)}
          onPointerLeave={() => handleShapeHover(6, false)}
          className="hidden lg:block absolute top-0 left-0 pointer-events-auto cursor-grab active:cursor-grabbing touch-none will-change-transform"
        >
          <div className="hero-specimen-inner">
            <svg
              viewBox="0 0 60 48"
              className="w-12 h-9 overflow-visible"
              aria-hidden="true"
            >
              <polygon points="4,40 24,6 44,40" fill="#B83B0C" />
              <polygon
                points="22,44 40,14 58,44"
                fill="none"
                stroke="#541B0D"
                strokeWidth="1.5"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* UPPER STAGE: CLEAN FORMAL CENTERED PARAGRAPH (SCREENSHOT 3)       */}
      {/* ================================================================= */}
      <div className="relative z-10 flex-1 w-full max-w-[1600px] mx-auto px-6 sm:px-10 md:px-14 flex items-center justify-center">
        <div className="max-w-[540px] mx-auto text-center px-2">
          <p className="hero-formal-copy font-sans font-normal text-[clamp(1.25rem,2.15vw,1.95rem)] leading-[1.3] tracking-[-0.022em] text-[#541B0D] text-balance">
            Designing and engineering refined web architectures with intentional
            motion and typographic precision.
          </p>
        </div>
      </div>

      {/* ================================================================= */}
      {/* BOTTOM MONUMENTAL WORDMARK — "KHALED AMR" (SCREENSHOT 3 LAYOUT)   */}
      {/* ================================================================= */}
      <div
        ref={wordmarkBarRef}
        className="relative z-20 w-full max-w-[1600px] mx-auto px-4 sm:px-8 md:px-10 pt-2"
      >
        <div className="w-full flex items-end justify-center">
          <div
            ref={wordmarkFitRef}
            onPointerMove={handleWordmarkMove}
            onPointerLeave={handleWordmarkLeave}
            style={{ opacity: 0 }}
            className="origin-bottom will-change-transform flex items-end justify-center mb-[-0.06em]"
          >
            <h1
              aria-label={WORDMARK}
              className="font-higher uppercase whitespace-nowrap leading-none tracking-[-0.024em] text-[#B83B0C] inline-flex items-baseline m-0 p-0 cursor-default"
            >
              {CHARS.map((ch, idx) => {
                if (ch === " ") {
                  return (
                    <span
                      key={idx}
                      aria-hidden="true"
                      className="inline-block w-[0.14em]"
                    />
                  );
                }

                return (
                  <span
                    key={idx}
                    onClick={() => triggerDominoWave(idx)}
                    ref={(el) => {
                      letterRefs.current[idx] = el;
                    }}
                    className="inline-block text-[#B83B0C] origin-bottom will-change-transform"
                  >
                    {ch}
                  </span>
                );
              })}
            </h1>
          </div>
        </div>
      </div>
    </section>
  );
}
