"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const SESSION_KEY = "ka-intro-v5";
const HERO_WORDMARK = "KHALED AMR";
const HERO_COPY =
  "Designing and engineering refined web architectures with intentional motion and typographic precision.";

export default function IntroLoader() {
  const isReducedMotion = usePrefersReducedMotion();

  const overlayRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorIconRef = useRef<SVGSVGElement>(null);
  const selBoxRef = useRef<HTMLDivElement>(null);
  const plainTextRef = useRef<HTMLDivElement>(null);
  const higherWrapRef = useRef<HTMLDivElement>(null);
  const colorFloodRef = useRef<HTMLSpanElement>(null);
  const fontMenuRef = useRef<HTMLDivElement>(null);
  const fontOptionRef = useRef<HTMLDivElement>(null);
  const swatchMenuRef = useRef<HTMLDivElement>(null);
  const swatchRedRef = useRef<HTMLDivElement>(null);
  const publishBtnRef = useRef<HTMLDivElement>(null);
  const guideHRef = useRef<HTMLDivElement>(null);
  const guideVRef = useRef<HTMLDivElement>(null);
  const shapeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyWrapRef = useRef<HTMLDivElement>(null);

  const finishedRef = useRef(false);
  const startedRef = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const capTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [dismissed, setDismissed] = useState(false);
  const [typedName, setTypedName] = useState("");
  const [typedCopy, setTypedCopy] = useState("");
  const [fontPicked, setFontPicked] = useState(false);

  const finishIntro = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    if (capTimerRef.current) {
      clearTimeout(capTimerRef.current);
      capTimerRef.current = null;
    }

    tlRef.current?.kill();

    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore storage errors
    }

    document.documentElement.removeAttribute("data-intro-active");
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.refresh();
    window.dispatchEvent(new CustomEvent("intro-complete"));

    setDismissed(true);
  }, []);

  useEffect(() => {
    if (dismissed) return;

    let alreadySeen = false;
    let isReload = false;
    try {
      const navEntry = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined;
      isReload = navEntry?.type === "reload";
      alreadySeen = !isReload && sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    // Skip only on non-root routes, reduced motion, or in-app return in the same session.
    // Always replay on explicit page reload (even if URL has a #section hash).
    const isCaseStudyRoute = window.location.pathname !== "/";
    const isHashNavigation = !isReload && Boolean(window.location.hash);
    if (isReducedMotion || alreadySeen || isCaseStudyRoute || isHashNavigation) {
      finishIntro();
      return;
    }

    // Prevent React 19 Strict Mode from launching two timelines simultaneously
    if (startedRef.current) return;
    startedRef.current = true;

    finishedRef.current = false;
    document.documentElement.removeAttribute("data-intro-skip");
    document.documentElement.setAttribute("data-intro-active", "true");
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const isDesktop = window.innerWidth >= 768;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Hard safety cap so intro never lingers
    capTimerRef.current = setTimeout(() => {
      finishIntro();
    }, isDesktop ? 6200 : 4800);

    let cancelled = false;

    const bootTimeline = () => {
      if (cancelled || finishedRef.current) return;

      // Measure real hero name & paragraph positions AFTER fonts are ready for pixel-exact handover
      const heroH1 = document.querySelector<HTMLElement>('h1[aria-label="KHALED AMR"]');
      const heroRect = heroH1?.getBoundingClientRect();
      const targetBox =
        heroRect && heroRect.width > 40
          ? {
              left: heroRect.left,
              top: heroRect.top,
              width: Math.min(heroRect.width, vw - 16),
              height: heroRect.height,
            }
          : {
              left: vw * 0.06,
              top: vh * 0.56,
              width: vw * 0.88,
              height: vh * 0.34,
            };

      const heroCopyEl = document.querySelector<HTMLElement>(".hero-formal-copy");
      const copyRect = heroCopyEl?.getBoundingClientRect();
      const targetCopy =
        copyRect && copyRect.width > 40
          ? {
              left: copyRect.left,
              top: copyRect.top,
              width: copyRect.width,
            }
          : {
              left: Math.max(24, (vw - 540) / 2),
              top: vh * 0.34,
              width: Math.min(540, vw - 48),
            };

      // Dynamically fit display font size inside targetBox so the name is NEVER cropped
      const higherInner = higherWrapRef.current?.firstElementChild as HTMLElement | null;
      if (higherInner && heroH1) {
        const heroFontSize = parseFloat(window.getComputedStyle(heroH1).fontSize);
        if (heroFontSize > 10) {
          higherInner.style.fontSize = `${heroFontSize.toFixed(1)}px`;
        }
      }

    const overlayEl = overlayRef.current;
    const chromeEl = chromeRef.current;
    const cursorEl = cursorRef.current;
    const cursorIconEl = cursorIconRef.current;
    const selBoxEl = selBoxRef.current;
    const plainEl = plainTextRef.current;
    const higherWrapEl = higherWrapRef.current;
    const floodEl = colorFloodRef.current;
    const fontMenuEl = fontMenuRef.current;
    const fontOptEl = fontOptionRef.current;
    const swatchMenuEl = swatchMenuRef.current;
    const swatchRedEl = swatchRedRef.current;
    const publishEl = publishBtnRef.current;
    const guideH = guideHRef.current;
    const guideV = guideVRef.current;
    const copyEl = copyWrapRef.current;

    if (
      !overlayEl ||
      !chromeEl ||
      !cursorEl ||
      !cursorIconEl ||
      !selBoxEl ||
      !plainEl ||
      !higherWrapEl ||
      !floodEl ||
      !fontMenuEl ||
      !fontOptEl ||
      !swatchMenuEl ||
      !swatchRedEl ||
      !publishEl ||
      !guideH ||
      !guideV ||
      !copyEl
    ) {
      finishIntro();
      return;
    }

    // Position the selection box & copy frame directly over the real hero positions
    gsap.set(selBoxEl, {
      left: targetBox.left,
      top: targetBox.top,
      width: targetBox.width * 0.42,
      height: targetBox.height * 0.38,
      opacity: 0,
    });
    gsap.set(copyEl, {
      left: targetCopy.left,
      top: targetCopy.top,
      width: targetCopy.width,
    });
    gsap.set(higherWrapEl, {
      scale: 0.42,
      transformOrigin: "0% 0%",
      opacity: 0,
    });
    gsap.set(floodEl, {
      clipPath: "inset(0% 100% 0% 0%)",
    });
    gsap.set([fontMenuEl, swatchMenuEl], {
      opacity: 0,
      scale: 0.9,
      y: 8,
    });
    gsap.set([guideH, guideV], { opacity: 0 });
    gsap.set(cursorEl, { x: vw * 0.12, y: vh * 0.16, opacity: 0 });

    shapeRefs.current.forEach((s) => {
      if (s) gsap.set(s, { opacity: 0, scale: 0.6 });
    });

    // Helper: click squash on cursor
    const addClick = (tl: gsap.core.Timeline, at: number) => {
      tl.to(cursorIconEl, { scale: 0.72, duration: 0.06, ease: "power2.in" }, at);
      tl.to(cursorIconEl, { scale: 1, duration: 0.14, ease: "back.out(2.2)" }, at + 0.06);
    };

    // Helper: curved cursor glide using slightly offset X/Y easing
    const addCursorMove = (
      tl: gsap.core.Timeline,
      x: number,
      y: number,
      at: number,
      dur: number
    ) => {
      tl.to(cursorEl, { x, duration: dur, ease: "power2.inOut" }, at);
      tl.to(cursorEl, { y, duration: dur, ease: "sine.inOut" }, at);
    };

    const tl = gsap.timeline({
      onComplete: finishIntro,
    });
    tlRef.current = tl;

    if (isDesktop) {
      // ================================================================
      // DESKTOP (~4.5s total) — Full live design-tool session
      // ================================================================

      // 1. 0.0 - 0.4s: Cursor glides in over grid & rulers
      tl.to(cursorEl, { opacity: 1, duration: 0.15 }, 0);
      addCursorMove(tl, targetBox.left, targetBox.top, 0.04, 0.34);

      // 2. 0.4 - 1.2s: Drags selection box + types "Khaled Amr" in default sans
      tl.to(selBoxEl, { opacity: 1, duration: 0.08 }, 0.4);
      addCursorMove(
        tl,
        targetBox.left + targetBox.width * 0.42,
        targetBox.top + targetBox.height * 0.38,
        0.42,
        0.38
      );
      const nameObj = { n: 0 };
      tl.to(
        nameObj,
        {
          n: HERO_WORDMARK.length,
          duration: 0.44,
          ease: "none",
          onUpdate: () => {
            if (!cancelled) {
              setTypedName(HERO_WORDMARK.slice(0, Math.round(nameObj.n)));
            }
          },
        },
        0.72
      );

      // 3. 1.2 - 2.0s: Font menu opens, picks "Higher", snaps font, drags corner to full hero size
      const menuLeft = Math.min(vw - 190, targetBox.left + 12);
      const menuTop = Math.max(48, targetBox.top - 128);
      gsap.set(fontMenuEl, { left: menuLeft, top: menuTop });

      tl.to(fontMenuEl, { opacity: 1, scale: 1, y: 0, duration: 0.18, ease: "power3.out" }, 1.2);
      addCursorMove(tl, menuLeft + 74, menuTop + 88, 1.24, 0.24);
      addClick(tl, 1.48);

      // Highlight "Higher" option & snap name to display font
      tl.to(fontOptEl, { backgroundColor: "#541B0D", color: "#F3F2E9", duration: 0.08 }, 1.46);
      tl.call(
        () => {
          if (!cancelled) setFontPicked(true);
        },
        [],
        1.52
      );
      tl.to(plainEl, { opacity: 0, duration: 0.06 }, 1.5);
      tl.to(higherWrapEl, { opacity: 1, duration: 0.06 }, 1.52);
      tl.to(fontMenuEl, { opacity: 0, scale: 0.94, duration: 0.14 }, 1.56);

      // Drag bottom-right corner handle to full hero size
      addCursorMove(
        tl,
        targetBox.left + targetBox.width * 0.42,
        targetBox.top + targetBox.height * 0.38,
        1.58,
        0.14
      );
      addCursorMove(
        tl,
        targetBox.left + targetBox.width,
        targetBox.top + targetBox.height,
        1.72,
        0.32
      );
      tl.to(
        selBoxEl,
        {
          width: targetBox.width,
          height: targetBox.height,
          duration: 0.32,
          ease: "power3.inOut",
        },
        1.72
      );
      tl.to(
        higherWrapEl,
        {
          scale: 1,
          duration: 0.32,
          ease: "power3.inOut",
        },
        1.72
      );

      // 4. 2.0 - 2.6s: Swatch picker opens, clicks rust red, color floods left -> right
      const swLeft = Math.min(vw - 170, targetBox.left + targetBox.width - 150);
      const swTop = Math.max(48, targetBox.top - 72);
      gsap.set(swatchMenuEl, { left: swLeft, top: swTop });

      tl.to(swatchMenuEl, { opacity: 1, scale: 1, y: 0, duration: 0.16, ease: "power3.out" }, 2.04);
      addCursorMove(tl, swLeft + 102, swTop + 26, 2.06, 0.2);
      addClick(tl, 2.26);
      tl.to(swatchRedEl, { scale: 1.22, duration: 0.1, ease: "back.out(2)" }, 2.26);
      tl.to(
        floodEl,
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.34,
          ease: "power2.inOut",
        },
        2.28
      );
      tl.to(swatchMenuEl, { opacity: 0, scale: 0.94, duration: 0.14 }, 2.48);

      // 5. 2.6 - 3.7s: Drag hero shapes in one by one with snapping alignment guides + paragraph types
      const shapeDestinations = [
        { x: vw * 0.08, y: vh * 0.18 },
        { x: vw * 0.24, y: vh * 0.12 },
        { x: vw * 0.86, y: vh * 0.16 },
      ];
      shapeDestinations.forEach((dest, i) => {
        const sEl = shapeRefs.current[i];
        if (!sEl) return;
        const startT = 2.62 + i * 0.32;
        gsap.set(sEl, { left: dest.x - 28, top: dest.y - 28 });

        addCursorMove(tl, dest.x, dest.y, startT, 0.22);
        tl.fromTo(
          sEl,
          { x: i % 2 === 0 ? -90 : 90, y: -60, opacity: 0, scale: 0.65 },
          { x: 0, y: 0, opacity: 1, scale: 1, duration: 0.24, ease: "power3.out" },
          startT
        );
        // Flash snapping alignment guides
        tl.set(guideH, { top: dest.y }, startT + 0.14);
        tl.set(guideV, { left: dest.x }, startT + 0.14);
        tl.to([guideH, guideV], { opacity: 0.7, duration: 0.08 }, startT + 0.14);
        tl.to([guideH, guideV], { opacity: 0, duration: 0.12 }, startT + 0.24);
      });

      // Paragraph types swiftly over the real hero copy position
      const copyObj = { n: 0 };
      tl.to(
        copyObj,
        {
          n: HERO_COPY.length,
          duration: 0.92,
          ease: "none",
          onUpdate: () => {
            if (!cancelled) {
              setTypedCopy(HERO_COPY.slice(0, Math.round(copyObj.n)));
            }
          },
        },
        2.72
      );

      // 6. 3.7 - 4.5s: Cursor clicks "Publish" -> grid, rulers & handles wipe away onto real hero
      const pubRect = publishEl.getBoundingClientRect();
      const pubX = pubRect.width > 0 ? pubRect.left + pubRect.width * 0.5 : vw - 86;
      const pubY = pubRect.height > 0 ? pubRect.top + pubRect.height * 0.5 : 46;

      addCursorMove(tl, pubX, pubY, 3.72, 0.32);
      addClick(tl, 4.04);
      tl.to(publishEl, { scale: 0.92, duration: 0.08, ease: "power2.in" }, 4.04);
      tl.to(
        publishEl,
        { scale: 1, backgroundColor: "#B83B0C", duration: 0.16, ease: "power2.out" },
        4.12
      );
      tl.to(chromeEl, { opacity: 0, duration: 0.24, ease: "power2.inOut" }, 4.18);
      tl.to(overlayEl, { opacity: 0, duration: 0.28, ease: "power2.out" }, 4.24);
    } else {
      // ================================================================
      // MOBILE (~3.0s total) — Fewer steps, bigger UI, smooth 60fps
      // ================================================================
      tl.to(cursorEl, { opacity: 1, duration: 0.12 }, 0);
      addCursorMove(tl, targetBox.left, targetBox.top, 0.04, 0.28);

      // Drag box & type name
      tl.to(selBoxEl, { opacity: 1, duration: 0.08 }, 0.32);
      const nameObj = { n: 0 };
      tl.to(
        nameObj,
        {
          n: HERO_WORDMARK.length,
          duration: 0.36,
          ease: "none",
          onUpdate: () => {
            if (!cancelled) {
              setTypedName(HERO_WORDMARK.slice(0, Math.round(nameObj.n)));
            }
          },
        },
        0.4
      );

      // Pick Higher + scale + flood rust red
      tl.call(
        () => {
          if (!cancelled) setFontPicked(true);
        },
        [],
        0.92
      );
      tl.to(plainEl, { opacity: 0, duration: 0.06 }, 0.9);
      tl.to(higherWrapEl, { opacity: 1, duration: 0.06 }, 0.92);
      tl.to(
        selBoxEl,
        { width: targetBox.width, height: targetBox.height, duration: 0.42, ease: "power3.inOut" },
        1.0
      );
      tl.to(higherWrapEl, { scale: 1, duration: 0.42, ease: "power3.inOut" }, 1.0);
      tl.to(
        floodEl,
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.42, ease: "power2.inOut" },
        1.32
      );

      // Type paragraph swiftly
      const copyObj = { n: 0 };
      tl.to(
        copyObj,
        {
          n: HERO_COPY.length,
          duration: 0.65,
          ease: "none",
          onUpdate: () => {
            if (!cancelled) {
              setTypedCopy(HERO_COPY.slice(0, Math.round(copyObj.n)));
            }
          },
        },
        1.48
      );

      // Click Publish & reveal real hero
      const pubRect = publishEl.getBoundingClientRect();
      addCursorMove(
        tl,
        pubRect.width > 0 ? pubRect.left + pubRect.width * 0.5 : vw - 76,
        pubRect.height > 0 ? pubRect.top + pubRect.height * 0.5 : 44,
        2.18,
        0.34
      );
      addClick(tl, 2.52);
      tl.to(chromeEl, { opacity: 0, duration: 0.2 }, 2.66);
      tl.to(overlayEl, { opacity: 0, duration: 0.28, ease: "power2.out" }, 2.74);
    }
    }; // end bootTimeline

    // Start only after fonts are loaded (capped at 700ms so slow networks never stall)
    const fontsGate = Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((resolve) => setTimeout(resolve, 700)),
    ]);
    fontsGate.then(() => {
      requestAnimationFrame(bootTimeline);
    });

    return () => {
      cancelled = true;
      startedRef.current = false;
      if (capTimerRef.current) {
        clearTimeout(capTimerRef.current);
        capTimerRef.current = null;
      }
      tlRef.current?.kill();
      document.documentElement.removeAttribute("data-intro-active");
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [dismissed, finishIntro, isReducedMotion]);

  if (dismissed) return null;

  return (
    <div
      id="ka-intro-overlay"
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label="Designing Khaled Amr portfolio live"
      className="fixed inset-0 z-[var(--z-intro)] bg-[#F3F2E9] text-[#541B0D] overflow-hidden select-none"
    >
      {/* Design-tool Chrome Layer (Grid, Rulers, Handles, Toolbar — wiped on Publish) */}
      <div ref={chromeRef} className="absolute inset-0 pointer-events-none">
        {/* Faint Architectural Layout Grid */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(84,27,13,0.075) 1px, transparent 1px), linear-gradient(to bottom, rgba(84,27,13,0.075) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
          className="absolute inset-0"
        />

        {/* Top & Left Rulers */}
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-6 border-b border-[#541B0D]/20 bg-[#EAE8DC]/85 flex items-center justify-between px-8 font-space-mono text-[10px] text-[#541B0D]/55"
        >
          <span>0</span>
          <span className="hidden sm:inline">320</span>
          <span>640</span>
          <span className="hidden sm:inline">960</span>
          <span>1280</span>
          <span className="hidden md:inline">1440</span>
        </div>
        <div
          aria-hidden="true"
          className="hidden sm:flex absolute top-6 left-0 bottom-0 w-6 border-r border-[#541B0D]/20 bg-[#EAE8DC]/85 flex-col items-center justify-between py-6 font-space-mono text-[9px] text-[#541B0D]/55"
        >
          <span>0</span>
          <span>240</span>
          <span>480</span>
          <span>720</span>
        </div>

        {/* Snapping Alignment Guides */}
        <div
          ref={guideHRef}
          aria-hidden="true"
          className="absolute inset-x-0 h-0 border-t border-dashed border-[#B83B0C] opacity-0"
        />
        <div
          ref={guideVRef}
          aria-hidden="true"
          className="absolute inset-y-0 w-0 border-l border-dashed border-[#B83B0C] opacity-0"
        />

        {/* Publish Button (top-right, custom palette) */}
        <div
          ref={publishBtnRef}
          className="absolute top-8 right-4 sm:right-6 z-40 px-4 py-2 bg-[#541B0D] text-[#F3F2E9] font-sans text-[14px] font-semibold tracking-tight will-change-transform"
        >
          Publish
        </div>

        {/* Font Picker Popover (starts strictly hidden on first paint) */}
        <div
          ref={fontMenuRef}
          className="absolute left-0 top-0 opacity-0 z-40 w-44 bg-[#F3F2E9] border border-[#541B0D]/35 p-1.5 will-change-transform"
        >
          <div className="px-2.5 py-1.5 font-sans text-[12px] text-[#541B0D]/60">
            Inter
          </div>
          <div className="px-2.5 py-1.5 font-manrope text-[12px] text-[#541B0D]/60">
            Manrope
          </div>
          <div
            ref={fontOptionRef}
            className="px-2.5 py-1.5 font-higher uppercase text-[18px] leading-none text-[#541B0D]"
          >
            Higher
          </div>
        </div>

        {/* Color Swatch Picker Popover (starts strictly hidden on first paint) */}
        <div
          ref={swatchMenuRef}
          className="absolute left-0 top-0 opacity-0 z-40 flex items-center gap-2.5 bg-[#F3F2E9] border border-[#541B0D]/35 p-2.5 will-change-transform"
        >
          <span className="w-6 h-6 bg-[#541B0D] border border-[#541B0D]/20 block" />
          <span className="w-6 h-6 bg-[#EAE8DC] border border-[#541B0D]/30 block" />
          <div
            ref={swatchRedRef}
            className="w-6 h-6 bg-[#B83B0C] border border-[#541B0D] will-change-transform"
          />
        </div>
      </div>

      {/* Hero Paragraph Typing Frame */}
      <div
        ref={copyWrapRef}
        className="absolute z-20 text-center px-2 pointer-events-none"
      >
        <p className="font-sans font-normal text-[clamp(1.25rem,2.15vw,1.95rem)] leading-[1.3] tracking-[-0.022em] text-[#541B0D]">
          {typedCopy}
        </p>
      </div>

      {/* 3 Dragged Hero Specimen Shapes (Desktop — hidden on first paint) */}
      <div aria-hidden="true" className="hidden md:block pointer-events-none">
        <div
          ref={(el) => {
            shapeRefs.current[0] = el;
          }}
          className="absolute left-0 top-0 opacity-0 z-20 will-change-transform"
        >
          <svg viewBox="0 0 72 72" className="w-15 h-15 overflow-visible">
            <circle cx="36" cy="36" r="31" fill="none" stroke="#541B0D" strokeWidth="1.6" />
            <circle cx="36" cy="36" r="19" fill="none" stroke="#B83B0C" strokeWidth="2.4" />
            <circle cx="36" cy="36" r="6.5" fill="#541B0D" />
          </svg>
        </div>

        <div
          ref={(el) => {
            shapeRefs.current[1] = el;
          }}
          className="absolute left-0 top-0 opacity-0 z-20 will-change-transform"
        >
          <svg viewBox="0 0 48 68" className="w-11 h-15 overflow-visible">
            <rect x="10" y="7" width="30" height="56" fill="none" stroke="#541B0D" strokeWidth="1.4" />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M2 2 H34 V26 L25 33 L34 40 V60 H21 V38 H15 V60 H2 V2 Z M15 11 V25 H22 V11 H15 Z"
              fill="#B83B0C"
            />
          </svg>
        </div>

        <div
          ref={(el) => {
            shapeRefs.current[2] = el;
          }}
          className="absolute left-0 top-0 opacity-0 z-20 will-change-transform"
        >
          <svg viewBox="0 0 88 88" className="w-16 h-16 overflow-visible">
            <circle cx="50" cy="38" r="29" fill="none" stroke="#541B0D" strokeWidth="1.4" />
            <polygon
              points="38,6 44,21 58,11 55,27 70,27 59,38 70,49 55,49 58,65 44,55 38,70 32,55 18,65 21,49 6,49 17,38 6,27 21,27 18,11 32,21"
              fill="#B83B0C"
            />
          </svg>
        </div>
      </div>

      {/* Hero Name Selection Box + Resize Handles + Live Font/Color Swap (hidden on first paint) */}
      <div
        ref={selBoxRef}
        className="absolute left-0 top-0 opacity-0 z-30 border border-[#B83B0C] pointer-events-none flex items-end"
      >
        {/* 4 Square Resize Handles */}
        <span className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-[#F3F2E9] border border-[#B83B0C]" />
        <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-[#F3F2E9] border border-[#B83B0C]" />
        <span className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-[#F3F2E9] border border-[#B83B0C]" />
        <span className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-[#F3F2E9] border border-[#B83B0C]" />

        {/* Plain Default Typing Name */}
        <div
          ref={plainTextRef}
          className={`p-2 font-sans font-semibold text-[clamp(1.6rem,3.6vw,3.2rem)] leading-none tracking-tight text-[#541B0D] whitespace-nowrap ${
            fontPicked ? "opacity-0" : "opacity-100"
          }`}
        >
          {typedName}
        </div>

        {/* Display Font Wordmark + Left-to-Right Rust-Red Color Flood */}
        <div
          ref={higherWrapRef}
          aria-hidden="true"
          className="absolute inset-0 opacity-0 flex items-end justify-start will-change-transform"
        >
          <div
            style={{ fontSize: "clamp(4.4rem, 18.2vw, 19rem)" }}
            className="relative font-higher uppercase leading-[0.86] tracking-[-0.024em] whitespace-nowrap text-[#541B0D]"
          >
            <span>{HERO_WORDMARK}</span>
            <span
              ref={colorFloodRef}
              className="absolute inset-0 text-[#B83B0C] will-change-[clip-path]"
            >
              {HERO_WORDMARK}
            </span>
          </div>
        </div>
      </div>

      {/* Live "Khaled" Design Cursor (hidden on first paint) */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="absolute top-0 left-0 opacity-0 z-50 pointer-events-none flex items-start will-change-transform"
      >
        <svg
          ref={cursorIconRef}
          viewBox="0 0 24 24"
          className="w-6 h-6 sm:w-5 sm:h-5 -translate-x-0.5 -translate-y-0.5 origin-top-left drop-shadow-sm"
        >
          <path
            d="M3 2 L20 11 L12 13 L9 21 Z"
            fill="#541B0D"
            stroke="#F3F2E9"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
        <span className="ml-1 mt-3 px-2 py-0.5 bg-[#B83B0C] text-[#F3F2E9] font-sans text-[11px] sm:text-[12px] font-semibold tracking-tight whitespace-nowrap">
          Khaled
        </span>
      </div>

      {/* Always-available Skip Button */}
      <button
        type="button"
        onClick={finishIntro}
        className="absolute right-4 sm:right-6 bottom-5 sm:bottom-6 z-[60] px-4 py-2 border border-[#541B0D]/40 bg-[#F3F2E9]/90 text-[#541B0D] hover:bg-[#541B0D] hover:text-[#F3F2E9] font-sans text-[14px] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83B0C]"
      >
        Skip
      </button>
    </div>
  );
}
