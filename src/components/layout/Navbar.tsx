"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";
import { ArrowUpRight } from "lucide-react";
import BrandLogo from "@/components/ui/BrandLogo";
import { useSmoothScroll } from "@/components/motion/SmoothScrollProvider";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

// Curved liquid flood SVG paths inside 56×56 viewBox
const FLOOD_HIDDEN_BOTTOM = "M0,56 Q28,56 56,56 L56,56 L0,56 Z";
const FLOOD_ENTER_CURVE = "M0,32 Q28,8 56,32 L56,56 L0,56 Z";
const FLOOD_FULL = "M0,0 Q28,0 56,0 L56,56 L0,56 Z";
const FLOOD_EXIT_CURVE = "M0,0 L56,0 L56,24 Q28,48 0,24 Z";
const FLOOD_HIDDEN_TOP = "M0,0 L56,0 L56,0 Q28,0 0,0 Z";

// Continuous looping SVG paths ending on OPPOSITE centered X diagonals (crossing at 28,28):
// Line 1: top offset right -> loops around top-right -> "/" diagonal (38,18 -> 18,38)
const LINE1_D = "M 22,22 H 38 C 48,22 48,8 38,18 L 18,38";
// Line 2: bottom offset left -> loops around left -> "\" diagonal (18,18 -> 38,38)
const LINE2_D = "M 34,34 H 18 C 8,34 8,8 18,18 L 38,38";

const CLOSED_DASH = 16;
const OPEN_DASH = 28.284; // exact diagonal length sqrt(20^2 + 20^2)

interface NavItem {
  id: string;
  num: string;
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "work", num: "01", label: "Work", href: "/#work" },
  { id: "about", num: "02", label: "About", href: "/#about" },
  { id: "skills", num: "03", label: "Craft", href: "/#skills" },
  { id: "contact", num: "04", label: "Contact", href: "/#contact" },
];

/**
 * Sliced 3D Rolling Letters hover effect:
 * Each character splits into top & bottom horizontal slices that counter-slide
 * and rotate around the X-axis on parent `.group` hover.
 */
function SlicedRollText({
  text,
  frontClassName = "",
  backClassName = "",
  className = "",
  staggerMs = 38,
}: {
  text: string;
  frontClassName?: string;
  backClassName?: string;
  className?: string;
  staggerMs?: number;
}) {
  return (
    <span className={`relative inline-flex items-baseline ${className}`}>
      <span className="sr-only">{text}</span>
      {text.split("").map((char, idx) => {
        const delay = `${idx * staggerMs}ms`;
        const display = char === " " ? "\u00A0" : char;

        return (
          <span
            key={idx}
            aria-hidden="true"
            className="relative inline-block overflow-hidden [perspective:260px]"
          >
            {/* Invisible baseline sizer so width/height never shift */}
            <span className="invisible inline-block">{display}</span>

            {/* Current Top Slice — rotates up & shifts left on hover */}
            <span
              style={{
                transitionDelay: delay,
                clipPath: "inset(0 0 49% 0)",
              }}
              className={`absolute inset-0 inline-block origin-center transition-transform duration-450 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-[58%] group-hover:-translate-x-[6%] group-hover:[transform:translate3d(-6%,-58%,0)_rotateX(82deg)] ${frontClassName}`}
            >
              {display}
            </span>

            {/* Current Bottom Slice — rotates down & shifts right on hover */}
            <span
              style={{
                transitionDelay: delay,
                clipPath: "inset(50% 0 0 0)",
              }}
              className={`absolute inset-0 inline-block origin-center transition-transform duration-450 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:[transform:translate3d(6%,58%,0)_rotateX(-82deg)] ${frontClassName}`}
            >
              {display}
            </span>

            {/* Incoming Top Slice — rolls in from below-right */}
            <span
              style={{
                transitionDelay: delay,
                clipPath: "inset(0 0 49% 0)",
              }}
              className={`absolute inset-0 inline-block origin-center [transform:translate3d(6%,58%,0)_rotateX(-82deg)] transition-transform duration-450 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:[transform:translate3d(0,0,0)_rotateX(0deg)] ${backClassName}`}
            >
              {display}
            </span>

            {/* Incoming Bottom Slice — rolls in from above-left */}
            <span
              style={{
                transitionDelay: delay,
                clipPath: "inset(50% 0 0 0)",
              }}
              className={`absolute inset-0 inline-block origin-center [transform:translate3d(-6%,-58%,0)_rotateX(82deg)] transition-transform duration-450 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:[transform:translate3d(0,0,0)_rotateX(0deg)] ${backClassName}`}
            >
              {display}
            </span>
          </span>
        );
      })}
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { lenis, scrollTo } = useSmoothScroll();
  const isReducedMotion = usePrefersReducedMotion();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [contactHovered, setContactHovered] = useState(false);
  const [contactVisibleInView, setContactVisibleInView] = useState(false);
  const [contactFocused, setContactFocused] = useState(false);
  const [projectFocused, setProjectFocused] = useState(false);
  const [menuKeyboardFocused, setMenuKeyboardFocused] = useState(false);
  const [mounted, setMounted] = useState(false);

  const contactFloodRef = useRef<SVGPathElement>(null);
  const contactFloodTlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Lock both native page scroll and Lenis while the menu overlay is open
  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();

    return () => {
      document.body.style.overflow = prevOverflow;
      document.documentElement.style.overflow = "";
      lenis?.start();
    };
  }, [drawerOpen, lenis]);

  const floodPathRef = useRef<SVGPathElement>(null);
  const line1Ref = useRef<SVGPathElement>(null);
  const line2Ref = useRef<SVGPathElement>(null);
  const morphTlRef = useRef<gsap.core.Timeline | null>(null);
  const floodTlRef = useRef<gsap.core.Timeline | null>(null);

  // Fade menu button out while a full-bleed project screenshot is focused,
  // unless the drawer is open or the button receives keyboard focus.
  useEffect(() => {
    const onProjectFocus = (e: Event) => {
      const custom = e as CustomEvent<{ focused?: boolean }>;
      setProjectFocused(Boolean(custom.detail?.focused));
    };
    window.addEventListener("portfolio-project-focus", onProjectFocus);
    return () => {
      window.removeEventListener("portfolio-project-focus", onProjectFocus);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  const handleLinkClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
      setDrawerOpen(false);
      if (pathname === "/") {
        e.preventDefault();
        document.getElementById(item.id)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    },
    [pathname]
  );

  // Build ONE reversible GSAP timeline for the looping-X dash morph (never leaves half state)
  useEffect(() => {
    if (!mounted) return;
    const p1 = line1Ref.current;
    const p2 = line2Ref.current;
    if (!p1 || !p2) return;

    const l1 = p1.getTotalLength();
    const l2 = p2.getTotalLength();

    gsap.set(p1, { strokeDasharray: `${CLOSED_DASH} ${l1}`, strokeDashoffset: 0 });
    gsap.set(p2, { strokeDasharray: `${CLOSED_DASH} ${l2}`, strokeDashoffset: 0 });

    const tl = gsap.timeline({ paused: true });
    tl.to(
      p1,
      {
        strokeDasharray: `${OPEN_DASH} ${l1}`,
        strokeDashoffset: -(l1 - OPEN_DASH),
        duration: 0.6,
        ease: "power3.inOut",
      },
      0
    );
    tl.to(
      p2,
      {
        strokeDasharray: `${OPEN_DASH} ${l2}`,
        strokeDashoffset: -(l2 - OPEN_DASH),
        duration: 0.6,
        ease: "power3.inOut",
      },
      0
    );

    morphTlRef.current = tl;
    return () => {
      tl.kill();
      morphTlRef.current = null;
    };
  }, [mounted]);

  // Play or reverse the single timeline smoothly (instant on reduced motion)
  useEffect(() => {
    const tl = morphTlRef.current;
    const flood = floodPathRef.current;
    if (!tl) return;

    if (isReducedMotion) {
      tl.progress(drawerOpen ? 1 : 0);
      if (flood) gsap.set(flood, { attr: { d: drawerOpen ? FLOOD_FULL : FLOOD_HIDDEN_BOTTOM } });
      return;
    }

    if (drawerOpen) {
      floodTlRef.current?.kill();
      if (flood) gsap.to(flood, { attr: { d: FLOOD_FULL }, duration: 0.25, ease: "power2.out" });
      tl.play();
    } else {
      tl.reverse();
      if (flood && !hovered) {
        floodTlRef.current?.kill();
        gsap.to(flood, { attr: { d: FLOOD_HIDDEN_BOTTOM }, duration: 0.35, ease: "power2.inOut" });
      }
    }
  }, [drawerOpen, hovered, isReducedMotion]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse" || drawerOpen) return;
    setHovered(true);
    const flood = floodPathRef.current;
    if (!flood) return;

    if (isReducedMotion) {
      gsap.set(flood, { attr: { d: FLOOD_FULL } });
      return;
    }

    floodTlRef.current?.kill();
    gsap.set(flood, { attr: { d: FLOOD_HIDDEN_BOTTOM } });
    floodTlRef.current = gsap
      .timeline()
      .to(flood, { attr: { d: FLOOD_ENTER_CURVE }, duration: 0.22, ease: "power2.out" })
      .to(flood, { attr: { d: FLOOD_FULL }, duration: 0.23, ease: "power2.inOut" });
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    setHovered(false);
    if (drawerOpen) return;
    const flood = floodPathRef.current;
    if (!flood) return;

    if (isReducedMotion) {
      gsap.set(flood, { attr: { d: FLOOD_HIDDEN_BOTTOM } });
      return;
    }

    floodTlRef.current?.kill();
    floodTlRef.current = gsap
      .timeline()
      .to(flood, { attr: { d: FLOOD_EXIT_CURVE }, duration: 0.22, ease: "power2.out" })
      .to(flood, { attr: { d: FLOOD_HIDDEN_TOP }, duration: 0.23, ease: "power2.in" })
      .set(flood, { attr: { d: FLOOD_HIDDEN_BOTTOM } });
  };

  // Hide Contact button while the contact section or footer is visible on screen
  useEffect(() => {
    if (pathname !== "/") {
      const raf = requestAnimationFrame(() => setContactVisibleInView(false));
      return () => cancelAnimationFrame(raf);
    }

    const targets = [
      document.getElementById("contact"),
      document.getElementById("contact-form"),
      document.querySelector("footer[aria-label='Footer']"),
    ].filter((el): el is HTMLElement => el !== null);

    if (targets.length === 0) return;

    const visibleSet = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleSet.add(entry.target);
          else visibleSet.delete(entry.target);
        });
        setContactVisibleInView(visibleSet.size > 0);
      },
      { threshold: 0.02 }
    );

    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [pathname, mounted]);

  const handleContactEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    setContactHovered(true);
    const flood = contactFloodRef.current;
    if (!flood) return;

    if (isReducedMotion) {
      gsap.set(flood, { attr: { d: FLOOD_FULL } });
      return;
    }

    contactFloodTlRef.current?.kill();
    gsap.set(flood, { attr: { d: FLOOD_HIDDEN_BOTTOM } });
    contactFloodTlRef.current = gsap
      .timeline()
      .to(flood, { attr: { d: FLOOD_ENTER_CURVE }, duration: 0.22, ease: "power2.out" })
      .to(flood, { attr: { d: FLOOD_FULL }, duration: 0.23, ease: "power2.inOut" });
  };

  const handleContactLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    setContactHovered(false);
    const flood = contactFloodRef.current;
    if (!flood) return;

    if (isReducedMotion) {
      gsap.set(flood, { attr: { d: FLOOD_HIDDEN_BOTTOM } });
      return;
    }

    contactFloodTlRef.current?.kill();
    contactFloodTlRef.current = gsap
      .timeline()
      .to(flood, { attr: { d: FLOOD_EXIT_CURVE }, duration: 0.22, ease: "power2.out" })
      .to(flood, { attr: { d: FLOOD_HIDDEN_TOP }, duration: 0.23, ease: "power2.in" })
      .set(flood, { attr: { d: FLOOD_HIDDEN_BOTTOM } });
  };

  const handleContactClick = () => {
    if (pathname !== "/") {
      router.push("/#contact-form");
      return;
    }

    const formEl = document.getElementById("contact-form");
    if (!formEl) return;

    scrollTo(formEl, {
      offset: -32,
      duration: isReducedMotion ? 0 : 1.25,
      immediate: isReducedMotion,
    });

    // Focus name input once scroll settles so user can type immediately
    setTimeout(
      () => {
        const nameInput = formEl.querySelector<HTMLInputElement>('input[name="name"]');
        nameInput?.focus({ preventScroll: true });
      },
      isReducedMotion ? 50 : 900
    );
  };

  const shouldHideTrigger =
    projectFocused && !drawerOpen && !menuKeyboardFocused;
  const shouldHideContact =
    drawerOpen ||
    contactVisibleInView ||
    (projectFocused && !contactFocused);
  const linesLight = drawerOpen || hovered;

  const menuContent = (
    <>
      {/* 56px (48px mobile) Rounded Curved-Flood + Looping-X Menu Button */}
      <button
        type="button"
        onClick={() => setDrawerOpen((prev) => !prev)}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onFocus={() => setMenuKeyboardFocused(true)}
        onBlur={() => setMenuKeyboardFocused(false)}
        aria-expanded={drawerOpen}
        aria-label={drawerOpen ? "Close menu" : "Open menu"}
        className={`fixed top-5 left-5 sm:top-7 sm:left-8 md:left-12 z-[var(--z-menu-button)] w-12 h-12 md:w-14 md:h-14 rounded-[14px] overflow-hidden flex items-center justify-center cursor-pointer select-none transition-[opacity,border-color,background-color] duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B83B0C] focus-visible:ring-offset-2 ${
          drawerOpen
            ? "bg-[#B83B0C] border-2 border-transparent"
            : "bg-[#F3F2E9] border-2 border-[#541B0D]"
        } ${
          shouldHideTrigger
            ? "opacity-0 pointer-events-none"
            : "opacity-100 pointer-events-auto"
        }`}
      >
        {/* Curved Rust-Red Liquid Flood SVG */}
        <svg
          aria-hidden="true"
          viewBox="0 0 56 56"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <path ref={floodPathRef} d={FLOOD_HIDDEN_BOTTOM} fill="#B83B0C" />
        </svg>

        {/* Two Offset Lines -> Looping Path Travel -> X */}
        <svg
          aria-hidden="true"
          viewBox="0 0 56 56"
          className="relative z-10 w-full h-full pointer-events-none overflow-visible"
        >
          <path
            ref={line1Ref}
            d={LINE1_D}
            fill="none"
            stroke={linesLight ? "#F3F2E9" : "#541B0D"}
            strokeWidth="2.8"
            strokeLinecap="round"
            style={{
              transform: !drawerOpen && hovered ? "translateX(-4px)" : "translateX(0px)",
              transition: "transform 380ms cubic-bezier(0.22, 1, 0.36, 1), stroke 220ms ease",
            }}
          />
          <path
            ref={line2Ref}
            d={LINE2_D}
            fill="none"
            stroke={linesLight ? "#F3F2E9" : "#541B0D"}
            strokeWidth="2.8"
            strokeLinecap="round"
            style={{
              transform: !drawerOpen && hovered ? "translateX(4px)" : "translateX(0px)",
              transition: "transform 380ms cubic-bezier(0.22, 1, 0.36, 1), stroke 220ms ease",
            }}
          />
        </svg>
      </button>

      {/* Top-Right Contact Button (sibling of menu button, same metrics & curved rust-red flood) */}
      <button
        type="button"
        onClick={handleContactClick}
        onPointerEnter={handleContactEnter}
        onPointerLeave={handleContactLeave}
        onFocus={() => setContactFocused(true)}
        onBlur={() => setContactFocused(false)}
        tabIndex={shouldHideContact ? -1 : 0}
        aria-hidden={shouldHideContact}
        className={`fixed top-5 right-5 sm:top-7 sm:right-8 md:right-12 z-[var(--z-menu-button)] h-12 md:h-14 px-4 md:px-5 rounded-[14px] overflow-hidden inline-flex items-center justify-center gap-2 bg-[#F3F2E9] border-2 border-[#541B0D] cursor-pointer select-none transition-opacity duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B83B0C] focus-visible:ring-offset-2 ${
          shouldHideContact
            ? "opacity-0 pointer-events-none"
            : "opacity-100 pointer-events-auto"
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 56 56"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <path ref={contactFloodRef} d={FLOOD_HIDDEN_BOTTOM} fill="#B83B0C" />
        </svg>

        {/* Rolling "Contact" label */}
        <span className="relative z-10 inline-block h-[1.25em] overflow-hidden font-sans text-[16px] font-semibold leading-[1.25]">
          <span
            className={`block transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              contactHovered && !isReducedMotion ? "-translate-y-full text-[#F3F2E9]" : "translate-y-0 text-[#541B0D]"
            }`}
          >
            Contact
          </span>
          <span
            aria-hidden="true"
            className={`block transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] text-[#F3F2E9] ${
              contactHovered && !isReducedMotion ? "-translate-y-full" : "translate-y-0"
            }`}
          >
            Contact
          </span>
        </span>

        {/* Diagonal exit & re-enter arrow */}
        <span aria-hidden="true" className="relative z-10 inline-block w-4 h-4 overflow-hidden">
          <ArrowUpRight
            className={`absolute inset-0 w-4 h-4 transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              contactHovered && !isReducedMotion
                ? "translate-x-full -translate-y-full text-[#F3F2E9]"
                : contactHovered
                  ? "text-[#F3F2E9]"
                  : "translate-x-0 translate-y-0 text-[#541B0D]"
            }`}
          />
          <ArrowUpRight
            className={`absolute inset-0 w-4 h-4 text-[#F3F2E9] transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              contactHovered && !isReducedMotion
                ? "translate-x-0 translate-y-0"
                : "-translate-x-full translate-y-full"
            }`}
          />
        </span>
      </button>

      {/* Slide-Over Navigation Drawer (portaled directly into document.body at --z-menu-overlay) */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Site Navigation"
        aria-hidden={!drawerOpen}
        className={`fixed inset-0 h-[100dvh] z-[var(--z-menu-overlay)] ${
          drawerOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div
          onClick={() => setDrawerOpen(false)}
          className={`absolute inset-0 bg-[#541B0D]/40 transition-opacity duration-400 ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        <aside
          className={`relative w-full max-w-[460px] h-[100dvh] bg-[#541B0D] text-[#F3F2E9] border-r border-[#F3F2E9]/15 flex flex-col justify-between p-6 sm:p-10 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Drawer Header: BrandLogo aligned right so it never touches the floating X button */}
          <div className="h-14 shrink-0 flex items-center justify-end">
            <Link
              href="/#hero"
              aria-label="Khaled Amr — Home"
              onClick={(e) => {
                setDrawerOpen(false);
                if (pathname === "/") {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              className="group inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3F2E9]"
            >
              <BrandLogo className="w-10 h-10" />
            </Link>
          </div>

          {/* Drawer Links — Sliced 3D Rolling Letters in Luckiest Guy */}
          <nav className="flex flex-col divide-y divide-[#F3F2E9]/15 border-y border-[#F3F2E9]/15 my-auto">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item)}
                className="group py-5 flex items-baseline justify-between focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3F2E9]"
              >
                <SlicedRollText
                  text={item.label}
                  className="font-higher text-6xl sm:text-7xl uppercase tracking-[-0.01em] leading-[1.02]"
                  frontClassName="text-[#F3F2E9]"
                  backClassName="text-[#B83B0C]"
                  staggerMs={38}
                />
                <span className="font-space-mono text-xs tracking-[0.16em] text-[#F3F2E9]/60 group-hover:text-[#B83B0C] transition-colors">
                  {item.num}
                </span>
              </Link>
            ))}
          </nav>

          {/* Drawer Footer */}
          <div className="flex items-center justify-between font-space-mono text-xs uppercase tracking-[0.16em] text-[#F3F2E9]/70">
            <span>Khaled Amr</span>
          </div>
        </aside>
      </div>
    </>
  );

  // Portal directly into document.body so no parent transform, filter, or z-index traps menu or button
  if (!mounted) return null;
  return createPortal(menuContent, document.body);
}
