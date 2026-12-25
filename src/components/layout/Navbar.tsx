"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandLogo from "@/components/ui/BrandLogo";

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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [projectFocused, setProjectFocused] = useState(false);
  const [menuKeyboardFocused, setMenuKeyboardFocused] = useState(false);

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

  const shouldHideTrigger =
    projectFocused && !drawerOpen && !menuKeyboardFocused;

  return (
    <>
      {/* Minimal Upper-Left Sharp Menu Bar — Sculpted K Logo + Sliced-Letter Menu */}
      <div
        className={`fixed top-5 left-5 sm:top-7 sm:left-8 md:left-12 z-50 select-none flex items-stretch transition-opacity duration-300 ${
          shouldHideTrigger
            ? "opacity-0 pointer-events-none"
            : "opacity-100 pointer-events-auto"
        }`}
      >
        <Link
          href="/#hero"
          aria-label="Khaled Amr — Home"
          onFocus={() => setMenuKeyboardFocused(true)}
          onBlur={() => setMenuKeyboardFocused(false)}
          onClick={(e) => {
            if (pathname === "/") {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="group inline-flex items-center justify-center p-1.5 rounded-none border border-r-0 border-[#541B0D]/35 bg-[#F3F2E9] hover:border-[#541B0D] transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B83B0C] focus-visible:ring-offset-2"
        >
          <BrandLogo className="w-8 h-8" />
        </Link>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          onFocus={() => setMenuKeyboardFocused(true)}
          onBlur={() => setMenuKeyboardFocused(false)}
          aria-expanded={drawerOpen}
          aria-label="Open navigation menu"
          className="group relative overflow-hidden inline-flex items-center gap-3.5 px-5 py-2.5 rounded-none border border-[#541B0D]/35 bg-[#F3F2E9] text-[#541B0D] transition-colors duration-350 ease-[cubic-bezier(0.76,0,0.24,1)] hover:border-[#541B0D] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B83B0C] focus-visible:ring-offset-2"
        >
          {/* Solid Dark Brown Curtain Sweep */}
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-[#541B0D] translate-y-full group-hover:translate-y-0 transition-transform duration-400 ease-[cubic-bezier(0.76,0,0.24,1)]"
          />

          {/* Dual Architectural Hairlines */}
          <span
            aria-hidden="true"
            className="relative z-10 flex flex-col justify-center gap-[4px] w-4"
          >
            <span className="h-[1.5px] w-4 bg-[#541B0D] group-hover:bg-[#F3F2E9] transition-all duration-350 ease-[cubic-bezier(0.76,0,0.24,1)]" />
            <span className="h-[1.5px] w-2.5 group-hover:w-4 bg-[#B83B0C] group-hover:bg-[#F3F2E9] transition-all duration-350 ease-[cubic-bezier(0.76,0,0.24,1)]" />
          </span>

          {/* Sliced 3D Rolling Letters */}
          <SlicedRollText
            text="Menu"
            className="relative z-10 font-luckiest-guy text-[16px] tracking-[0.04em] leading-[1.15]"
            frontClassName="text-[#541B0D]"
            backClassName="text-[#F3F2E9]"
            staggerMs={42}
          />
        </button>
      </div>

      {/* Slide-Over Navigation Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Site Navigation"
        aria-hidden={!drawerOpen}
        className={`fixed inset-0 z-[60] ${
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
          className={`relative w-full max-w-[460px] h-[100svh] bg-[#541B0D] text-[#F3F2E9] border-r border-[#F3F2E9]/15 flex flex-col justify-between p-6 sm:p-10 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between">
            <Link
              href="/#hero"
              onClick={(e) => {
                setDrawerOpen(false);
                if (pathname === "/") {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              className="group inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3F2E9]"
            >
              <BrandLogo className="w-9 h-9" />
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="group relative overflow-hidden inline-flex items-center gap-3 px-5 py-2.5 rounded-none border border-[#F3F2E9]/35 text-[#F3F2E9] hover:border-[#F3F2E9] transition-colors duration-350 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#F3F2E9]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-[#F3F2E9] translate-y-full group-hover:translate-y-0 transition-transform duration-400 ease-[cubic-bezier(0.76,0,0.24,1)]"
              />
              <SlicedRollText
                text="Close"
                className="relative z-10 font-luckiest-guy text-[16px] tracking-[0.04em] leading-[1.15]"
                frontClassName="text-[#F3F2E9]"
                backClassName="text-[#541B0D]"
                staggerMs={36}
              />
            </button>
          </div>

          {/* Drawer Links — Sliced 3D Rolling Letters */}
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
                  className="font-luckiest-guy text-5xl sm:text-6xl uppercase tracking-[0.03em] leading-[1.02]"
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
}
