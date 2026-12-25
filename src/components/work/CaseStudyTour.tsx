"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { CaseStudy } from "@/data/projectsData";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface CaseStudyTourProps {
  project: CaseStudy;
  nextProject: CaseStudy;
}

export default function CaseStudyTour({
  project,
  nextProject,
}: CaseStudyTourProps) {
  const isReducedMotion = usePrefersReducedMotion();

  const tourStageRef = useRef<HTMLDivElement>(null);
  const frameImgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dimRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const nextWrapRef = useRef<HTMLDivElement>(null);
  const nextImgRef = useRef<HTMLDivElement>(null);

  const stops = project.tourStops ?? [];
  const hasTour = stops.length === 3;
  const [activeStop, setActiveStop] = useState(0); // 0, 1, 2, or 3 (pull-back end)

  const domain = project.liveUrl
    ? project.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")
    : project.slug;

  useEffect(() => {
    if (isReducedMotion) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      // Desktop pinned guided-tour camera
      if (hasTour && tourStageRef.current) {
        const imgs = frameImgRefs.current.slice(0, 3);
        const dimEl = dimRef.current;
        const stackEl = stackRef.current;

        imgs.forEach((el, i) => {
          if (!el) return;
          gsap.set(el, {
            opacity: i === 0 ? 1 : 0,
            scale: 1,
            xPercent: 0,
            yPercent: 0,
            transformOrigin: `${stops[i].focusX}% ${stops[i].focusY}%`,
          });
        });
        if (dimEl) gsap.set(dimEl, { opacity: 0 });
        if (stackEl) gsap.set(stackEl, { opacity: 0, y: 18 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: tourStageRef.current,
            start: "top top",
            end: "+=320%",
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              const nextIdx = p < 0.3 ? 0 : p < 0.58 ? 1 : p < 0.84 ? 2 : 3;
              setActiveStop((prev) => (prev === nextIdx ? prev : nextIdx));
            },
          },
        });

        tl.to({}, { duration: 1 }, 0);

        // Stop 1 (0.04 -> 0.28): Zoom into decision 1 + dim periphery
        if (imgs[0]) {
          tl.to(imgs[0], { scale: stops[0].zoom, duration: 0.14, ease: "power2.inOut" }, 0.04);
          tl.to(imgs[0], { scale: 1, duration: 0.08, ease: "power2.inOut" }, 0.24);
        }
        if (dimEl) {
          tl.to(dimEl, { opacity: 0.55, duration: 0.12 }, 0.06);
          tl.to(dimEl, { opacity: 0, duration: 0.06 }, 0.25);
        }

        // Stop 2 (0.31 -> 0.56): Swap cleanly to decision 2 + zoom + dim
        if (imgs[0]) tl.to(imgs[0], { opacity: 0, duration: 0.06 }, 0.3);
        if (imgs[1]) {
          tl.to(imgs[1], { opacity: 1, duration: 0.06 }, 0.3);
          tl.to(imgs[1], { scale: stops[1].zoom, duration: 0.14, ease: "power2.inOut" }, 0.32);
          tl.to(imgs[1], { scale: 1, duration: 0.08, ease: "power2.inOut" }, 0.52);
        }
        if (dimEl) {
          tl.to(dimEl, { opacity: 0.55, duration: 0.12 }, 0.34);
          tl.to(dimEl, { opacity: 0, duration: 0.06 }, 0.52);
        }

        // Stop 3 (0.58 -> 0.82): Swap cleanly to decision 3 + zoom + dim
        if (imgs[1]) tl.to(imgs[1], { opacity: 0, duration: 0.06 }, 0.57);
        if (imgs[2]) {
          tl.to(imgs[2], { opacity: 1, duration: 0.06 }, 0.57);
          tl.to(imgs[2], { scale: stops[2].zoom, duration: 0.14, ease: "power2.inOut" }, 0.59);
          tl.to(imgs[2], { scale: 1, duration: 0.09, ease: "power2.inOut" }, 0.78);
        }
        if (dimEl) {
          tl.to(dimEl, { opacity: 0.55, duration: 0.12 }, 0.61);
          tl.to(dimEl, { opacity: 0, duration: 0.08 }, 0.78);
        }

        // End of tour (0.84 -> 1.0): Full pull-back + stack tags reveal
        if (stackEl) {
          tl.to(stackEl, { opacity: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.84);
        }
      }

      // Next project screenshot rises gently on scroll
      if (nextWrapRef.current && nextImgRef.current) {
        gsap.fromTo(
          nextImgRef.current,
          { yPercent: 28, opacity: 0.45 },
          {
            yPercent: 0,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: nextWrapRef.current,
              start: "top 82%",
              end: "center 55%",
              scrub: 0.5,
            },
          }
        );
      }
    });

    return () => mm.revert();
  }, [hasTour, isReducedMotion, stops]);

  const currentCaption = activeStop < 3 ? stops[activeStop] : null;
  const visibleStack = project.techStack.slice(0, 5);

  return (
    <div className="min-h-screen bg-[#F3F2E9] text-[#541B0D] selection:bg-[#B83B0C] selection:text-[#F3F2E9]">
      {/* 1. OPENING */}
      <header className="w-full max-w-[1520px] mx-auto px-5 sm:px-10 md:px-14 pt-24 sm:pt-28 pb-12 sm:pb-16 space-y-6">
        <Link
          href="/#work"
          className="inline-flex items-center gap-2 font-sans text-[14px] font-medium text-[#541B0D]/80 hover:text-[#B83B0C] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to work</span>
        </Link>

        <h1 className="font-higher uppercase leading-[0.88] tracking-[-0.02em] text-[#B83B0C] text-[clamp(3.6rem,11.5vw,10.5rem)] pt-[0.06em]">
          {project.title}
        </h1>

        <p className="font-sans text-[clamp(1.1rem,2vw,1.6rem)] leading-[1.35] text-[#541B0D]/85 max-w-[46ch]">
          {project.subtitle}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#541B0D]/20">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 font-sans text-[15px] text-[#541B0D]">
            <span>
              <strong className="font-semibold">Role:</strong> {project.role}
            </span>
            <span>
              <strong className="font-semibold">Year:</strong> {project.year}
            </span>
          </div>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#541B0D] text-[#F3F2E9] hover:bg-[#B83B0C] font-sans text-[14px] font-semibold transition-colors"
            >
              <span>Visit live site</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          )}
        </div>
      </header>

      {/* 2. GUIDED TOUR (Desktop pinned browser frame + zoom / Mobile stacked crops) */}
      {hasTour ? (
        <>
          {/* Desktop Pinned Browser Frame */}
          {!isReducedMotion && (
            <div
              ref={tourStageRef}
              className="hidden md:flex flex-col justify-center items-center w-full h-[100svh] bg-[#2A0D06] px-10 lg:px-14 overflow-hidden"
            >
              <div className="w-full max-w-[1280px] flex flex-col">
                {/* Browser Chrome Bar */}
                <div className="h-10 bg-[#1B0703] border-b border-[#F3F2E9]/14 px-4 flex items-center justify-between rounded-t-[10px]">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F3F2E9]/25" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F3F2E9]/25" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#B83B0C]" />
                  </div>
                  <span className="font-sans text-[13px] text-[#F3F2E9]/65 truncate">
                    {domain}
                  </span>
                  <span className="font-space-mono text-[12px] text-[#F3F2E9]/60">
                    {activeStop < 3 ? `0${activeStop + 1} / 03` : "STACK"}
                  </span>
                </div>

                {/* Zoomable Viewport */}
                <div className="relative w-full aspect-[16/9] bg-[#1B0703] overflow-hidden">
                  {stops.map((stop, idx) => (
                    <div
                      key={stop.image}
                      ref={(el) => {
                        frameImgRefs.current[idx] = el;
                      }}
                      className="absolute inset-0 will-change-transform"
                    >
                      <Image
                        src={stop.image}
                        alt={`${project.title} — ${stop.label}`}
                        fill
                        sizes="90vw"
                        quality={90}
                        priority={idx === 0}
                        className="object-cover object-top"
                      />
                    </div>
                  ))}

                  {/* Soft periphery dim during zoomed decisions */}
                  <div
                    ref={dimRef}
                    aria-hidden="true"
                    style={{
                      background:
                        "radial-gradient(circle at center, transparent 36%, rgba(20,7,3,0.88) 100%)",
                    }}
                    className="pointer-events-none absolute inset-0 opacity-0"
                  />
                </div>

                {/* Bottom Caption / Pull-back Stack Band */}
                <div className="min-h-[104px] bg-[#F3F2E9] text-[#541B0D] px-8 py-5 flex items-center justify-between gap-8 rounded-b-[10px]">
                  {currentCaption ? (
                    <div className="space-y-1 max-w-[68ch]">
                      <p className="font-sans text-[13px] font-semibold uppercase tracking-[0.12em] text-[#B83B0C]">
                        0{activeStop + 1} — {currentCaption.label}
                      </p>
                      <p className="font-manrope font-semibold text-[clamp(1.15rem,1.8vw,1.55rem)] leading-[1.25] tracking-[-0.02em] text-[#541B0D]">
                        {currentCaption.sentence}
                      </p>
                    </div>
                  ) : (
                    <div ref={stackRef} className="w-full flex flex-wrap items-center justify-between gap-4">
                      <p className="font-sans text-[14px] font-semibold uppercase tracking-[0.12em] text-[#B83B0C]">
                        Built with
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {visibleStack.map((tech) => (
                          <span
                            key={tech}
                            className="px-3.5 py-1.5 bg-[#EAE8DC] border border-[#541B0D]/20 font-sans text-[14px] font-medium text-[#541B0D]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Mobile & Reduced Motion: Clean Stacked Crops + Sentences */}
          <section
            className={`${
              isReducedMotion ? "block" : "md:hidden"
            } w-full max-w-[1440px] mx-auto px-5 sm:px-10 py-10 space-y-12`}
          >
            {stops.map((stop, idx) => (
              <div key={stop.image} className="space-y-4">
                <div className="w-full overflow-hidden border border-[#541B0D]/20 bg-[#EAE8DC]">
                  <Image
                    src={stop.image}
                    alt={`${project.title} — ${stop.label}`}
                    width={1200}
                    height={675}
                    sizes="100vw"
                    quality={80}
                    loading={idx === 0 ? "eager" : "lazy"}
                    className="w-full h-auto block"
                  />
                </div>
                <p className="font-sans text-[13px] font-semibold uppercase tracking-[0.12em] text-[#B83B0C]">
                  0{idx + 1} — {stop.label}
                </p>
                <p className="font-manrope font-semibold text-[19px] leading-[1.35] text-[#541B0D]">
                  {stop.sentence}
                </p>
              </div>
            ))}

            <div className="pt-4 flex flex-wrap gap-2">
              {visibleStack.map((tech) => (
                <span
                  key={tech}
                  className="px-3.5 py-1.5 bg-[#EAE8DC] border border-[#541B0D]/20 font-sans text-[14px] font-medium text-[#541B0D]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>
        </>
      ) : (
        /* Short version for projects without tourStops yet */
        <section className="w-full max-w-[1520px] mx-auto px-5 sm:px-10 md:px-14 pb-20 space-y-10">
          <div className="w-full overflow-hidden border border-[#541B0D]/20 bg-[#EAE8DC]">
            <Image
              src={project.coverImage}
              alt={project.title}
              width={1600}
              height={900}
              sizes="100vw"
              quality={85}
              priority
              className="w-full h-auto block"
            />
          </div>
          <p className="font-manrope font-medium text-[clamp(1.15rem,2vw,1.6rem)] leading-[1.4] text-[#541B0D]/90 max-w-[60ch]">
            {project.overview}
          </p>
          <div className="flex flex-wrap gap-2">
            {visibleStack.map((tech) => (
              <span
                key={tech}
                className="px-3.5 py-1.5 bg-[#EAE8DC] border border-[#541B0D]/20 font-sans text-[14px] font-medium text-[#541B0D]"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* 3. NEXT PROJECT HANDOFF (name fills width + rising screenshot) */}
      <section
        ref={nextWrapRef}
        className="w-full bg-[#2A0D06] text-[#F3F2E9] pt-16 sm:pt-24 pb-0 overflow-hidden"
      >
        <Link
          href={`/work/${nextProject.slug}`}
          className="group block w-full max-w-[1520px] mx-auto px-5 sm:px-10 md:px-14 space-y-8"
        >
          <div className="flex items-center justify-between font-sans text-[14px] uppercase tracking-[0.14em] text-[#F3F2E9]/70">
            <span>Next project</span>
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1.5" />
          </div>

          <h2 className="font-higher uppercase leading-[0.9] tracking-[-0.02em] text-[#F3F2E9] group-hover:text-[#B83B0C] transition-colors text-[clamp(3.8rem,12vw,11rem)] pt-[0.06em]">
            {nextProject.title}
          </h2>

          <div
            ref={nextImgRef}
            className="w-full max-w-[1160px] mx-auto overflow-hidden border-t border-x border-[#F3F2E9]/20 bg-[#1B0703] will-change-transform"
          >
            <Image
              src={nextProject.coverImage}
              alt={nextProject.title}
              width={1600}
              height={900}
              sizes="(max-width: 1200px) 100vw, 1160px"
              quality={80}
              loading="lazy"
              className="w-full h-auto block"
            />
          </div>
        </Link>
      </section>

      {/* Minimal Footer Link — No full Contact section */}
      <footer className="w-full bg-[#2A0D06] border-t border-[#F3F2E9]/15 px-5 sm:px-10 md:px-14 py-8 flex items-center justify-between font-sans text-[15px] text-[#F3F2E9]/80">
        <Link href="/#work" className="hover:text-[#F3F2E9] transition-colors">
          All projects
        </Link>
        <Link
          href="/#contact-form"
          className="inline-flex items-center gap-1.5 text-[#F3F2E9] hover:text-[#B83B0C] font-semibold transition-colors"
        >
          <span>Start a project</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </footer>
    </div>
  );
}
