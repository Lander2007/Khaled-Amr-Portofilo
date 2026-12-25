"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import type { CaseStudy } from "@/data/projectsData";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface ProjectArchiveProps {
  projects: CaseStudy[];
}

export default function ProjectArchive({ projects }: ProjectArchiveProps) {
  const isReducedMotion = usePrefersReducedMotion();

  const sectionRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const rowsWrapRef = useRef<HTMLUListElement>(null);
  const shapeRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const previewXTo = useRef<gsap.QuickToFunc | null>(null);
  const previewYTo = useRef<gsap.QuickToFunc | null>(null);
  const skewTo = useRef<gsap.QuickToFunc | null>(null);
  const skewResetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [mobileExpandedSlug, setMobileExpandedSlug] = useState<string | null>(null);

  // Setup GSAP scroll-velocity skew, entrance clip-path, and cursor preview quickTo
  useEffect(() => {
    if (isReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const sectionEl = sectionRef.current;
    const rowsEl = rowsWrapRef.current;
    const previewEl = previewRef.current;
    if (!sectionEl || !rowsEl) return;

    const ctx = gsap.context(() => {
      // Subtle geometric hero shape drifting in to bridge Projects -> Archive
      if (shapeRef.current) {
        gsap.fromTo(
          shapeRef.current,
          { y: -36, rotation: -12 },
          {
            y: 36,
            rotation: 12,
            ease: "none",
            scrollTrigger: {
              trigger: sectionEl,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      }

      // Header clip-path wipe reveal from the Projects camera pull-back
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { clipPath: "inset(100% 0% 0% 0%)", y: 24 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionEl,
              start: "top 88%",
              end: "top 58%",
              scrub: 0.5,
            },
          }
        );
      }

      // Scroll-velocity subtle skew on the ruled list rows (GPU transform only)
      skewTo.current = gsap.quickTo(rowsEl, "skewY", {
        duration: 0.35,
        ease: "power3.out",
      });

      ScrollTrigger.create({
        trigger: sectionEl,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          if (!skewTo.current) return;
          const raw = self.getVelocity() / 420;
          const clamped = Math.max(-5.5, Math.min(5.5, raw));
          skewTo.current(clamped);

          if (skewResetTimer.current) clearTimeout(skewResetTimer.current);
          skewResetTimer.current = setTimeout(() => {
            skewTo.current?.(0);
          }, 90);
        },
      });

      // Damped cursor-following preview (desktop pointer only)
      if (previewEl) {
        previewXTo.current = gsap.quickTo(previewEl, "x", {
          duration: 0.45,
          ease: "power3.out",
        });
        previewYTo.current = gsap.quickTo(previewEl, "y", {
          duration: 0.45,
          ease: "power3.out",
        });
      }
    }, sectionEl);

    return () => {
      if (skewResetTimer.current) clearTimeout(skewResetTimer.current);
      previewXTo.current = null;
      previewYTo.current = null;
      skewTo.current = null;
      ctx.revert();
    };
  }, [isReducedMotion]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (isReducedMotion || e.pointerType !== "mouse") return;
      if (!previewXTo.current || !previewYTo.current) return;
      // Offset preview neatly beside cursor inside viewport bounds
      const offsetX = e.clientX > window.innerWidth * 0.62 ? -390 : 28;
      const offsetY = Math.max(
        24,
        Math.min(window.innerHeight - 250, e.clientY - 110)
      );
      previewXTo.current(e.clientX + offsetX);
      previewYTo.current(offsetY);
    },
    [isReducedMotion]
  );

  const activePreview =
    hoveredIdx !== null ? projects[hoveredIdx] ?? null : null;

  return (
    <div
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHoveredIdx(null)}
      className="relative w-full max-w-[1600px] mx-auto px-5 sm:px-8 md:px-12 py-20 sm:py-28"
    >
      {/* Returning Hero Geometric Shape (Concentric Circles) */}
      <div
        ref={shapeRef}
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute right-6 lg:right-12 top-16 z-0 opacity-80"
      >
        <svg viewBox="0 0 72 72" className="w-14 h-14 overflow-visible">
          <circle
            cx="36"
            cy="36"
            r="31"
            fill="none"
            stroke="#F3F2E9"
            strokeOpacity="0.28"
            strokeWidth="1.5"
          />
          <circle
            cx="36"
            cy="36"
            r="19"
            fill="none"
            stroke="#B83B0C"
            strokeWidth="2.4"
          />
          <circle cx="36" cy="36" r="6" fill="#B83B0C" />
        </svg>
      </div>

      {/* Section Header */}
      <div
        ref={headerRef}
        className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#F3F2E9]/22 pb-8 mb-4"
      >
        <div className="space-y-2">
          <p className="font-space-mono text-[14px] uppercase tracking-[0.14em] text-[#B83B0C]">
            Archive · 06—15
          </p>
          <h2 className="font-luckiest-guy uppercase leading-[0.95] tracking-[0.02em] text-[#F3F2E9] text-[clamp(2.8rem,6vw,5.4rem)]">
            More Projects
          </h2>
        </div>

        <p className="font-sans text-[15px] leading-relaxed text-[#F3F2E9]/78 max-w-[38ch]">
          Additional production builds, e-commerce systems, and interactive
          experiments.
        </p>
      </div>

      {/* Ruled Giant Project Rows */}
      <ul
        ref={rowsWrapRef}
        className="relative z-10 divide-y divide-[#F3F2E9]/16 border-b border-[#F3F2E9]/16 origin-center"
      >
        {projects.map((project, idx) => {
          const isHovered = hoveredIdx === idx;
          const isMobileOpen = mobileExpandedSlug === project.slug;

          return (
            <li
              key={project.slug}
              onMouseEnter={() => {
                if (!isReducedMotion) setHoveredIdx(idx);
              }}
              onFocus={() => {
                if (!isReducedMotion) setHoveredIdx(idx);
              }}
              onBlur={() => setHoveredIdx(null)}
              className="group relative"
            >
              <div
                className={`py-5 sm:py-6 md:py-7 px-2 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors duration-250 ${
                  isHovered ? "bg-[#541B0D]/50" : "bg-transparent"
                }`}
              >
                {/* Left: Index + Huge Display Title */}
                <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                  <span className="font-space-mono text-[14px] font-bold text-[#B83B0C] shrink-0">
                    {project.num}
                  </span>

                  <Link
                    href={`/work/${project.slug}`}
                    className="relative inline-block overflow-hidden py-1 -my-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F3F2E9]"
                  >
                    {/* Split Text Slide Stack */}
                    <span className="relative block overflow-hidden">
                      <span className="block font-luckiest-guy uppercase leading-[1.06] tracking-[0.02em] text-[#F3F2E9] text-[clamp(1.75rem,3.6vw,3.25rem)] truncate transition-transform duration-400 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-full">
                        {project.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 block font-luckiest-guy uppercase leading-[1.06] tracking-[0.02em] text-[#B83B0C] text-[clamp(1.75rem,3.6vw,3.25rem)] truncate translate-y-full transition-transform duration-400 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0"
                      >
                        {project.title}
                      </span>
                    </span>

                    {/* Expanding Left-to-Right Rust-Red Underline */}
                    <span
                      aria-hidden="true"
                      className="block h-[3px] w-full bg-[#B83B0C] origin-left scale-x-0 transition-transform duration-450 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:scale-x-100 mt-0.5"
                    />
                  </Link>
                </div>

                {/* Right: Category, Year, and Links (Minimum 14px) */}
                <div className="flex flex-wrap items-center justify-between md:justify-end gap-x-6 gap-y-2 pl-9 md:pl-0 shrink-0">
                  <span className="hidden lg:inline font-sans text-[14px] text-[#F3F2E9]/72">
                    {project.category}
                  </span>
                  <span className="font-space-mono text-[14px] text-[#F3F2E9]/65">
                    {project.year}
                  </span>

                  <div className="flex items-center gap-4">
                    <Link
                      href={`/work/${project.slug}`}
                      className="inline-flex items-center gap-1 font-sans text-[14px] font-medium text-[#F3F2E9] hover:text-[#B83B0C] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3F2E9]"
                    >
                      <span>Case study</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        aria-label={`Live site for ${project.title}`}
                        className="inline-flex items-center gap-1 font-sans text-[14px] text-[#F3F2E9]/75 hover:text-[#F3F2E9] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3F2E9]"
                      >
                        <span>Live site</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    )}

                    {/* Mobile Preview Toggle */}
                    <button
                      type="button"
                      onClick={() =>
                        setMobileExpandedSlug((prev) =>
                          prev === project.slug ? null : project.slug
                        )
                      }
                      aria-expanded={isMobileOpen}
                      className="md:hidden font-space-mono text-[14px] text-[#B83B0C] underline underline-offset-4 cursor-pointer"
                    >
                      {isMobileOpen ? "Hide" : "Preview"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Mobile Inline Preview Frame */}
              {isMobileOpen && (
                <div className="md:hidden pb-5 px-2">
                  <Link
                    href={`/work/${project.slug}`}
                    className="block relative aspect-[16/10] w-full overflow-hidden border border-[#F3F2E9]/20 bg-[#1B0703]"
                  >
                    <Image
                      src={project.coverImage}
                      alt={project.title}
                      fill
                      sizes="100vw"
                      quality={90}
                      className="object-cover object-top"
                    />
                  </Link>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* Desktop Cursor-Following Screenshot Preview */}
      {!isReducedMotion && (
        <div
          ref={previewRef}
          aria-hidden="true"
          className={`hidden md:block fixed top-0 left-0 z-40 pointer-events-none w-[360px] aspect-[16/10] overflow-hidden bg-[#1B0703] border border-[#B83B0C] shadow-[0_20px_50px_rgba(13,5,2,0.55)] transition-opacity duration-250 ${
            activePreview ? "opacity-100" : "opacity-0"
          }`}
        >
          {activePreview && (
            <Image
              key={activePreview.slug}
              src={activePreview.coverImage}
              alt=""
              fill
              sizes="360px"
              quality={90}
              className="object-cover object-top"
            />
          )}
        </div>
      )}
    </div>
  );
}
