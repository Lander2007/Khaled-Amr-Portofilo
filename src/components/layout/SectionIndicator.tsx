"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSmoothScroll } from "@/components/motion/SmoothScrollProvider";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface SectionDef {
  id: string;
  label: string;
}

interface SectionSpan {
  id: string;
  start: number;
  end: number;
  jumpY: number;
}

type SurfaceTone = "cream" | "maroon" | "rust";

const SECTIONS: SectionDef[] = [
  { id: "hero", label: "Hero" },
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "skills", label: "Craft" },
  { id: "contact", label: "Contact" },
];

function parseRgb(color: string): [number, number, number, number] | null {
  const match = color.match(
    /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/
  );
  if (!match) return null;
  return [
    parseFloat(match[1]),
    parseFloat(match[2]),
    parseFloat(match[3]),
    match[4] !== undefined ? parseFloat(match[4]) : 1,
  ];
}

function classifyBgColor(rgb: [number, number, number]): SurfaceTone {
  const [r, g, b] = rgb;
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (luminance > 0.55) return "cream";
  if (r > 135 && r > g * 2.1 && r > b * 2.5) return "rust";
  return "maroon";
}

function detectSurfaceToneAt(navEl: HTMLElement | null): SurfaceTone {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return "cream";
  }

  const x = Math.max(0, window.innerWidth - 36);
  const y = Math.max(0, Math.round(window.innerHeight * 0.5));
  const stack = document.elementsFromPoint(x, y);

  for (const el of stack) {
    if (navEl && (el === navEl || navEl.contains(el))) continue;
    const style = window.getComputedStyle(el as HTMLElement);
    const parsed = parseRgb(style.backgroundColor);
    if (parsed && parsed[3] > 0.85) {
      return classifyBgColor([parsed[0], parsed[1], parsed[2]]);
    }
  }

  return "cream";
}

export default function SectionIndicator() {
  const { scrollTo } = useSmoothScroll();
  const isReducedMotion = usePrefersReducedMotion();

  const navRef = useRef<HTMLElement>(null);
  const spansRef = useRef<SectionSpan[]>([]);
  const lastActiveRef = useRef(0);
  const lastToneRef = useRef<SurfaceTone>("cream");

  const [activeIndex, setActiveIndex] = useState(0);
  const [sectionProgress, setSectionProgress] = useState(0);
  const [overallProgress, setOverallProgress] = useState(0);
  const [tone, setTone] = useState<SurfaceTone>("cream");
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);

  const [projectFocused, setProjectFocused] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [introActive, setIntroActive] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Sync visibility flags from existing global events & intro attribute
  useEffect(() => {
    const syncIntro = () => {
      setIntroActive(document.documentElement.hasAttribute("data-intro-active"));
    };
    syncIntro();

    const onIntroComplete = () => setIntroActive(false);
    const onProjectFocus = (e: Event) => {
      const custom = e as CustomEvent<{ focused?: boolean }>;
      setProjectFocused(Boolean(custom.detail?.focused));
    };
    const onMenuState = (e: Event) => {
      const custom = e as CustomEvent<{ open?: boolean }>;
      setMenuOpen(Boolean(custom.detail?.open));
    };

    window.addEventListener("intro-complete", onIntroComplete);
    window.addEventListener("portfolio-project-focus", onProjectFocus);
    window.addEventListener("portfolio-menu-state", onMenuState);

    const observer = new MutationObserver(syncIntro);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-intro-active"],
    });

    return () => {
      window.removeEventListener("intro-complete", onIntroComplete);
      window.removeEventListener("portfolio-project-focus", onProjectFocus);
      window.removeEventListener("portfolio-menu-state", onMenuState);
      observer.disconnect();
    };
  }, []);

  // Compute exact contiguous spans from DOM + all ScrollTriggers inside each section (incl. pin spacing)
  const syncSpans = useCallback(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const triggers = ScrollTrigger.getAll();
    const scrollY = window.scrollY;
    const docMax = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );

    const computed: SectionSpan[] = SECTIONS.map((sec) => {
      const el = document.getElementById(sec.id);
      if (!el) return { id: sec.id, start: 0, end: 1, jumpY: 0 };

      const rect = el.getBoundingClientRect();
      const elTop = rect.top + scrollY;
      const elBottom = elTop + el.offsetHeight;

      const owned = triggers.filter((st) => {
        const trg = st.trigger as HTMLElement | null;
        return trg && (trg === el || el.contains(trg));
      });

      let start = elTop;
      let end = elBottom;
      if (owned.length > 0) {
        const validStarts = owned
          .map((st) => st.start)
          .filter((v) => typeof v === "number" && Number.isFinite(v));
        const validEnds = owned
          .map((st) => st.end)
          .filter((v) => typeof v === "number" && Number.isFinite(v));
        if (validStarts.length > 0) start = Math.min(elTop, ...validStarts);
        if (validEnds.length > 0) end = Math.max(elBottom, ...validEnds);
      }

      let jumpY = elTop;
      if (sec.id === "hero") {
        jumpY = 0;
      } else if (sec.id === "work") {
        const pinned = owned.find((st) => st.pin);
        jumpY =
          pinned && Number.isFinite(pinned.start)
            ? pinned.start + Math.min(260, (pinned.end - pinned.start) * 0.05)
            : elTop;
      } else if (sec.id === "contact") {
        const formEl = document.getElementById("contact-form");
        jumpY = formEl
          ? formEl.getBoundingClientRect().top + scrollY - 36
          : elTop;
      }

      return {
        id: sec.id,
        start: Math.max(0, start),
        end: Math.max(start + 1, end),
        jumpY: Math.max(0, Math.min(docMax, Math.round(jumpY))),
      };
    });

    // Guarantee exact contiguous non-overlapping partitions for every pixel of scroll
    computed[0].start = 0;
    for (let i = 0; i < computed.length - 1; i++) {
      const nextTop = document.getElementById(computed[i + 1].id);
      const nextStart = nextTop
        ? Math.max(computed[i].start + 1, nextTop.getBoundingClientRect().top + scrollY)
        : computed[i + 1].start;
      computed[i + 1].start = nextStart;
      computed[i].end = nextStart;
    }
    computed[computed.length - 1].end = Math.max(
      computed[computed.length - 1].start + 1,
      docMax
    );

    spansRef.current = computed;
  }, []);

  const updateActive = useCallback(() => {
    const spans = spansRef.current;
    if (spans.length === 0) return;

    const scrollY = window.scrollY;
    const docMax = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const probeY = scrollY + window.innerHeight * 0.5;

    let idx = 0;
    for (let i = 0; i < spans.length; i++) {
      if (probeY >= spans[i].start) {
        idx = i;
      } else {
        break;
      }
    }

    const span = spans[idx];
    const progress = Math.max(
      0,
      Math.min(1, (probeY - span.start) / Math.max(1, span.end - span.start))
    );

    if (idx !== lastActiveRef.current) {
      lastActiveRef.current = idx;
      setActiveIndex(idx);
    }
    setSectionProgress(progress);
    setOverallProgress(Math.max(0, Math.min(1, scrollY / docMax)));

    const nextTone = detectSurfaceToneAt(navRef.current);
    if (nextTone !== lastToneRef.current) {
      lastToneRef.current = nextTone;
      setTone(nextTone);
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    gsap.registerPlugin(ScrollTrigger);

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateActive);
    };

    const onRefresh = () => {
      syncSpans();
      updateActive();
    };

    const onLoadOrFonts = () => {
      ScrollTrigger.refresh();
      syncSpans();
      updateActive();
    };

    const initRaf = requestAnimationFrame(onRefresh);

    if ("fonts" in document) {
      document.fonts.ready.then(onLoadOrFonts).catch(() => {});
    }

    ScrollTrigger.addEventListener("refresh", onRefresh);
    window.addEventListener("load", onLoadOrFonts);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onRefresh, { passive: true });

    return () => {
      cancelAnimationFrame(initRaf);
      cancelAnimationFrame(rafId);
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      window.removeEventListener("load", onLoadOrFonts);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onRefresh);
    };
  }, [mounted, syncSpans, updateActive]);

  const handleJump = useCallback(
    (index: number) => {
      syncSpans();
      const targetY = spansRef.current[index]?.jumpY ?? 0;
      scrollTo(targetY, {
        duration: isReducedMotion ? 0 : 1.1,
        immediate: isReducedMotion,
      });
    },
    [syncSpans, isReducedMotion, scrollTo]
  );

  const isHidden = projectFocused || menuOpen || introActive;
  const showAllLabels = isHovered || isFocusWithin;

  const isLightInk = tone === "maroon" || tone === "rust";
  const labelColorClass = isLightInk ? "text-[#F3F2E9]" : "text-[#541B0D]";
  const mutedLabelClass = isLightInk
    ? "text-[#F3F2E9]/72 hover:text-[#F3F2E9]"
    : "text-[#541B0D]/68 hover:text-[#541B0D]";
  const trackBgClass = isLightInk
    ? "bg-[#F3F2E9]/26"
    : "bg-[#541B0D]/22";
  const fillBgClass = tone === "rust" ? "bg-[#F3F2E9]" : "bg-[#B83B0C]";
  const focusRingClass = isLightInk
    ? "focus-visible:outline-[#F3F2E9]"
    : "focus-visible:outline-[#B83B0C]";

  const indicatorContent = (
    <>
      {/* Mobile (<768px): thin top progress line only */}
      <div
        aria-hidden="true"
        style={{ zIndex: 90 }}
        className={`md:hidden fixed top-0 inset-x-0 h-[3px] pointer-events-none bg-[#541B0D]/12 transition-opacity duration-300 ${
          isHidden ? "opacity-0" : "opacity-100"
        }`}
      >
        <div
          className="h-full w-full origin-left bg-[#B83B0C]"
          style={{ transform: `scaleX(${overallProgress})` }}
        />
      </div>

      {/* Desktop (≥768px): fixed right-side vertically centered vertical track */}
      <nav
        ref={navRef}
        aria-label="Section navigation"
        aria-hidden={isHidden}
        style={{ zIndex: 90 }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsFocusWithin(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsFocusWithin(false);
          }
        }}
        className={`hidden md:flex fixed right-6 lg:right-8 top-1/2 -translate-y-1/2 flex-col items-end gap-2.5 transition-opacity duration-300 pointer-events-none ${
          isHidden ? "opacity-0" : "opacity-100"
        }`}
      >
        {SECTIONS.map((sec, idx) => {
          const isActive = idx === activeIndex;
          const showLabel = isActive || showAllLabels;

          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => handleJump(idx)}
              tabIndex={isHidden ? -1 : 0}
              aria-current={isActive ? "location" : undefined}
              aria-label={`Jump to ${sec.label}`}
              className={`group flex items-center justify-end gap-2.5 py-0.5 pl-2 pr-0.5 cursor-pointer bg-transparent border-0 focus-visible:outline-2 focus-visible:outline-offset-2 rounded-sm ${focusRingClass} ${
                isHidden ? "pointer-events-none" : "pointer-events-auto"
              }`}
            >
              <span
                className={`font-sans text-[13px] tracking-[0.03em] leading-none whitespace-nowrap select-none transition-[opacity,transform,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? `font-semibold ${labelColorClass}`
                    : `font-medium ${mutedLabelClass}`
                } ${
                  showLabel
                    ? "opacity-100 translate-x-0"
                    : "opacity-0 translate-x-1.5"
                }`}
              >
                {sec.label}
              </span>

              <span
                aria-hidden="true"
                className={`relative block w-[4px] rounded-full overflow-hidden transition-[height,background-color] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${trackBgClass} ${
                  isActive ? "h-16" : "h-6 group-hover:h-8"
                }`}
              >
                {isActive && (
                  <span
                    className={`absolute inset-x-0 top-0 h-full w-full origin-top rounded-full ${fillBgClass}`}
                    style={{
                      transform: `scaleY(${Math.max(0.1, sectionProgress)})`,
                    }}
                  />
                )}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );

  if (!mounted) return null;
  return createPortal(indicatorContent, document.body);
}
