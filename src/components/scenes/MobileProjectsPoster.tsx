"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { CaseStudy } from "@/data/projectsData";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const DISPLAY_TITLES: Record<string, string> = {
  codesystem: "Code Systems",
  retone: "Retone",
  "el3almia-leather": "El3almia Leather",
  portal: "Portal",
  monolith: "Monolith",
};

interface MobileProjectsPosterProps {
  projects: CaseStudy[];
}

export default function MobileProjectsPoster({
  projects,
}: MobileProjectsPosterProps) {
  const isReducedMotion = usePrefersReducedMotion();

  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nameTrackRef = useRef<HTMLDivElement>(null);
  const numTrackRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (isReducedMotion) return;

    const track = trackRef.current;
    if (!track) return;

    const total = projects.length;
    if (total <= 1) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const scrolled = Math.max(0, Math.min(maxScroll, -rect.top));
      const progress = (scrolled / maxScroll) * (total - 1); // 0 .. (total - 1)

      // Slide each next screenshot up over the previous one (transform only)
      for (let i = 1; i < total; i++) {
        const el = slideRefs.current[i];
        if (!el) continue;
        const local = Math.max(0, Math.min(1, progress - (i - 1)));
        const yPct = (1 - local) * 100;
        el.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
      }

      // Vertical roll on giant Higher name & index counter
      const activeFloat = Math.max(0, Math.min(total - 1, progress));
      const roundedIdx = Math.round(activeFloat);
      if (nameTrackRef.current) {
        nameTrackRef.current.style.transform = `translate3d(0, -${(roundedIdx * 100).toFixed(1)}%, 0)`;
      }
      if (numTrackRef.current) {
        numTrackRef.current.style.transform = `translate3d(0, -${(roundedIdx * 100).toFixed(1)}%, 0)`;
      }

      setActiveIdx((prev) => (prev === roundedIdx ? prev : roundedIdx));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isReducedMotion, projects.length]);

  // Reduced motion: simple readable vertical list
  if (isReducedMotion) {
    return (
      <div className="md:hidden w-full px-4 py-10 space-y-12 bg-[#2A0D06] text-[#F3F2E9]">
        {projects.map((project, idx) => {
          const label = DISPLAY_TITLES[project.slug] ?? project.title;
          return (
            <article key={project.slug} className="space-y-4">
              <div className="space-y-3">
                <p className="font-space-mono text-[14px] text-[#B83B0C]">
                  {String(idx + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
                </p>
                <h2 className="font-higher uppercase leading-[1.16] pt-[0.15em] -mt-[0.15em] pb-[0.05em] text-[clamp(2.6rem,11.5vw,3.9rem)] text-[#F3F2E9] break-words">
                  {label}
                </h2>
              </div>

              <div className="w-full bg-[#1B0703]">
                <Image
                  src={project.coverImage}
                  alt={label}
                  width={1200}
                  height={600}
                  sizes="100vw"
                  quality={75}
                  loading={idx === 0 ? "eager" : "lazy"}
                  className="w-full h-auto block"
                />
              </div>

              <p className="font-sans text-[15px] text-[#F3F2E9]/82 line-clamp-1">
                {project.subtitle}
              </p>

              <div className="flex items-center gap-3">
                <Link
                  href={`/work/${project.slug}`}
                  className="px-5 py-2.5 rounded-full bg-[#F3F2E9] text-[#2A0D06] font-sans font-semibold text-[14px] leading-none"
                >
                  Case study
                </Link>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="px-5 py-2.5 rounded-full border border-[#F3F2E9]/70 text-[#F3F2E9] font-sans font-semibold text-[14px] leading-none"
                  >
                    Live site
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  const total = projects.length;
  const trackHeightVh = 100 + Math.max(0, total - 1) * 70;
  const currentProject = projects[activeIdx] ?? projects[0];

  return (
    <div
      ref={trackRef}
      style={{ height: `${trackHeightVh}vh` }}
      className="md:hidden relative w-full bg-[#2A0D06] text-[#F3F2E9]"
    >
      {/* Pure CSS sticky poster stage (zero double pin-spacer) */}
      <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-between px-4 py-6 overflow-hidden">
        {/* TOP THIRD: Project number + Huge rolling name in Higher (roomy mask for tall glyphs) */}
        <div className="shrink-0 pt-10 space-y-3">
          <div className="h-[24px] overflow-hidden">
            <div
              ref={numTrackRef}
              className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              {projects.map((p, idx) => (
                <p
                  key={p.slug}
                  className="h-[24px] flex items-center font-space-mono text-[14px] tracking-[0.1em] text-[#B83B0C] font-bold"
                >
                  {String(idx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                </p>
              ))}
            </div>
          </div>

          {/* Generous mask height accommodates 1–2 wrapped lines + Higher ascenders with zero clipping */}
          <div className="h-[8.4rem] overflow-hidden">
            <div
              ref={nameTrackRef}
              className="h-full transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              {projects.map((p) => {
                const label = DISPLAY_TITLES[p.slug] ?? p.title;
                return (
                  <h2
                    key={p.slug}
                    className="h-[8.4rem] flex items-end font-higher uppercase leading-[1.16] tracking-[-0.015em] pt-[0.2em] pb-[0.06em] text-[clamp(2.5rem,11.2vw,3.8rem)] text-[#F3F2E9]"
                  >
                    {label}
                  </h2>
                );
              })}
            </div>
          </div>
        </div>

        {/* MIDDLE: Whole uncropped screenshot stack (next slides up via transform only) */}
        <div className="relative flex-1 min-h-0 my-4 flex items-center justify-center overflow-hidden">
          <div className="relative w-full overflow-hidden bg-[#1B0703]">
            {/* Base sizing image for natural uncropped aspect ratio */}
            <div className="w-full">
              <Image
                src={projects[0].coverImage}
                alt={DISPLAY_TITLES[projects[0].slug] ?? projects[0].title}
                width={1200}
                height={600}
                sizes="100vw"
                quality={75}
                loading="eager"
                className="w-full h-auto block"
              />
            </div>

            {/* Subsequent slides glide up directly over the previous screenshot */}
            {projects.slice(1).map((p, sIdx) => {
              const idx = sIdx + 1;
              const label = DISPLAY_TITLES[p.slug] ?? p.title;
              return (
                <div
                  key={p.slug}
                  ref={(el) => {
                    slideRefs.current[idx] = el;
                  }}
                  style={{ transform: "translate3d(0, 100%, 0)" }}
                  className="absolute inset-0 bg-[#1B0703] flex items-center justify-center"
                >
                  <Image
                    src={p.coverImage}
                    alt={label}
                    width={1200}
                    height={600}
                    sizes="100vw"
                    quality={75}
                    loading="lazy"
                    className="w-full h-auto block"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* BOTTOM: One line of description + two clean buttons */}
        <div className="shrink-0 space-y-4 pb-2">
          <p className="font-sans text-[15px] leading-snug text-[#F3F2E9]/82 line-clamp-1">
            {currentProject.subtitle}
          </p>

          <div className="flex items-center gap-3">
            <Link
              href={`/work/${currentProject.slug}`}
              className="px-5 py-2.5 rounded-full bg-[#F3F2E9] text-[#2A0D06] font-sans font-semibold text-[14px] leading-none"
            >
              Case study
            </Link>
            {currentProject.liveUrl && (
              <a
                href={currentProject.liveUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="px-5 py-2.5 rounded-full border border-[#F3F2E9]/70 text-[#F3F2E9] font-sans font-semibold text-[14px] leading-none"
              >
                Live site
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
