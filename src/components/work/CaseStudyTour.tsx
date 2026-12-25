"use client";

import { useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { CaseStudy } from "@/data/projectsData";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import Stamp, { Postmark } from "@/components/ui/Stamp";

interface CaseStudyTourProps {
  project: CaseStudy;
  nextProject: CaseStudy;
}

const STAMP_TILTS = [-3, 2.5, -2];

export default function CaseStudyTour({
  project,
  nextProject,
}: CaseStudyTourProps) {
  const isReducedMotion = usePrefersReducedMotion();

  const stops = useMemo(() => project.tourStops ?? [], [project.tourStops]);
  const hasTour = stops.length === 3;
  const visibleStack = project.techStack.slice(0, 5);

  const stageRef = useRef<HTMLDivElement>(null);
  const bgShotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const perfRectRefs = useRef<(SVGRectElement | null)[]>([]);
  const holeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const liftStampRefs = useRef<(HTMLDivElement | null)[]>([]);
  const postmarkRefs = useRef<(HTMLDivElement | null)[]>([]);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cornerBadgeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const envelopeWrapRef = useRef<HTMLDivElement>(null);
  const envStampRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (isReducedMotion || !hasTour) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const stage = stageRef.current;
      if (!stage) return;

      // Initialize all animated layers cleanly (transform & opacity only)
      bgShotRefs.current.slice(0, 3).forEach((el, i) => {
        if (el) gsap.set(el, { opacity: i === 0 ? 1 : 0 });
      });
      perfRectRefs.current.slice(0, 3).forEach((rectEl) => {
        if (!rectEl) return;
        const perim = rectEl.getTotalLength?.() || 1200;
        gsap.set(rectEl, { strokeDasharray: `12 10`, strokeDashoffset: perim, opacity: 0 });
      });
      holeRefs.current.slice(0, 3).forEach((el) => {
        if (el) gsap.set(el, { opacity: 0 });
      });
      liftStampRefs.current.slice(0, 3).forEach((el, i) => {
        if (el) {
          gsap.set(el, {
            opacity: 0,
            scale: 0.72,
            y: 36,
            rotation: STAMP_TILTS[i] * 0.4,
            x: 0,
          });
        }
      });
      postmarkRefs.current.slice(0, 3).forEach((el) => {
        if (el) gsap.set(el, { opacity: 0, scale: 2.2, rotation: -18 });
      });
      captionRefs.current.slice(0, 3).forEach((el) => {
        if (el) gsap.set(el, { opacity: 0, x: 26 });
      });
      cornerBadgeRefs.current.slice(0, 3).forEach((el) => {
        if (el) gsap.set(el, { opacity: 0, scale: 0.4 });
      });
      if (envelopeWrapRef.current) {
        gsap.set(envelopeWrapRef.current, { opacity: 0, y: 80, scale: 0.94 });
      }
      envStampRefs.current.slice(0, 3).forEach((el) => {
        if (el) gsap.set(el, { opacity: 0, scale: 1.5, y: -24 });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: "+=440%",
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      tl.to({}, { duration: 1 }, 0);

      // 3 decision slices: 0.00->0.26, 0.27->0.53, 0.54->0.80
      stops.forEach((_, i) => {
        const start = i * 0.265;
        const bgEl = bgShotRefs.current[i];
        const prevBg = i > 0 ? bgShotRefs.current[i - 1] : null;
        const perfEl = perfRectRefs.current[i];
        const holeEl = holeRefs.current[i];
        const stampEl = liftStampRefs.current[i];
        const markEl = postmarkRefs.current[i];
        const capEl = captionRefs.current[i];
        const cornerEl = cornerBadgeRefs.current[i];

        if (prevBg) {
          tl.to(prevBg, { opacity: 0, duration: 0.03 }, start);
        }
        if (bgEl && i > 0) {
          tl.to(bgEl, { opacity: 1, duration: 0.03 }, start);
        }

        // 1. Dashed perforation line draws around the decision region
        if (perfEl) {
          tl.to(perfEl, { opacity: 1, duration: 0.015 }, start + 0.01);
          tl.to(
            perfEl,
            { strokeDashoffset: 0, duration: 0.06, ease: "power1.inOut" },
            start + 0.01
          );
        }

        // 2. Faint hole stays behind + collectible stamp tears out & lifts with tilt
        if (holeEl) {
          tl.to(holeEl, { opacity: 1, duration: 0.04 }, start + 0.065);
        }
        if (stampEl) {
          tl.to(
            stampEl,
            {
              opacity: 1,
              scale: 1,
              y: 0,
              rotation: STAMP_TILTS[i],
              duration: 0.065,
              ease: "power3.out",
            },
            start + 0.065
          );
        }

        // 3. Round maroon postmark slams onto corner with tiny shake
        if (markEl) {
          tl.to(
            markEl,
            {
              opacity: 1,
              scale: 1,
              rotation: i % 2 === 0 ? -12 : 9,
              duration: 0.035,
              ease: "power4.in",
            },
            start + 0.115
          );
          if (stampEl) {
            tl.to(stampEl, { x: -4, duration: 0.01 }, start + 0.15);
            tl.to(stampEl, { x: 4, duration: 0.01 }, start + 0.16);
            tl.to(stampEl, { x: 0, duration: 0.012 }, start + 0.17);
          }
        }

        // 4. Large sentence appears beside it
        if (capEl) {
          tl.to(
            capEl,
            { opacity: 1, x: 0, duration: 0.045, ease: "power2.out" },
            start + 0.115
          );
        }

        // 5. Stamp shrinks into top-right corner stack while caption exits
        if (capEl) {
          tl.to(capEl, { opacity: 0, x: -18, duration: 0.03 }, start + 0.22);
        }
        if (perfEl) {
          tl.to(perfEl, { opacity: 0, duration: 0.025 }, start + 0.22);
        }
        if (holeEl) {
          tl.to(holeEl, { opacity: 0, duration: 0.025 }, start + 0.22);
        }
        if (stampEl) {
          tl.to(
            stampEl,
            {
              opacity: 0,
              scale: 0.22,
              x: 260,
              y: -210,
              duration: 0.045,
              ease: "power2.in",
            },
            start + 0.215
          );
        }
        if (cornerEl) {
          tl.to(
            cornerEl,
            { opacity: 1, scale: 1, duration: 0.03, ease: "back.out(2)" },
            start + 0.24
          );
        }
      });

      // Ending (0.80 -> 1.0): Envelope slides in & all 3 stamps stick onto it
      const lastBg = bgShotRefs.current[2];
      if (lastBg) {
        tl.to(lastBg, { opacity: 0.22, duration: 0.05 }, 0.8);
      }
      cornerBadgeRefs.current.slice(0, 3).forEach((el) => {
        if (el) tl.to(el, { opacity: 0, duration: 0.04 }, 0.81);
      });
      if (envelopeWrapRef.current) {
        tl.to(
          envelopeWrapRef.current,
          { opacity: 1, y: 0, scale: 1, duration: 0.08, ease: "power3.out" },
          0.81
        );
      }
      envStampRefs.current.slice(0, 3).forEach((el, i) => {
        if (!el) return;
        tl.to(
          el,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.045,
            ease: "back.out(1.8)",
          },
          0.88 + i * 0.035
        );
      });
    });

    return () => mm.revert();
  }, [hasTour, isReducedMotion, stops]);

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

      {/* 2. COLLECTIBLE STAMP TOUR */}
      {hasTour ? (
        <>
          {/* DESKTOP PINNED STAMP STAGE */}
          {!isReducedMotion && (
            <div
              ref={stageRef}
              className="hidden md:flex relative w-full h-[100svh] bg-[#2A0D06] items-center justify-center px-10 lg:px-14 overflow-hidden"
            >
              {/* Background screenshot layer with recessed tear-out hole & dashed perforation line */}
              <div className="relative w-full max-w-[1260px] aspect-[16/9] overflow-hidden bg-[#1B0703] border border-[#F3F2E9]/14">
                {stops.map((stop, idx) => (
                  <div
                    key={stop.image}
                    ref={(el) => {
                      bgShotRefs.current[idx] = el;
                    }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={stop.image}
                      alt=""
                      fill
                      sizes="90vw"
                      quality={85}
                      priority={idx === 0}
                      className="object-cover object-top opacity-75"
                    />
                  </div>
                ))}

                {/* Dashed perforation cutouts & faint holes */}
                {stops.map((stop, idx) => (
                  <div key={`cut-${idx}`} className="pointer-events-none absolute inset-0">
                    <div
                      ref={(el) => {
                        holeRefs.current[idx] = el;
                      }}
                      className="absolute left-[10%] top-[16%] w-[42%] h-[68%] bg-[#120502]/70 shadow-[inset_0_0_28px_rgba(0,0,0,0.85)] opacity-0"
                    />
                    <svg
                      viewBox="0 0 1000 562"
                      className="absolute inset-0 w-full h-full"
                      preserveAspectRatio="none"
                    >
                      <rect
                        ref={(el) => {
                          perfRectRefs.current[idx] = el;
                        }}
                        x="100"
                        y="90"
                        width="420"
                        height="382"
                        fill="none"
                        stroke="#F3F2E9"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                ))}
              </div>

              {/* Top-Right Collector Stack (keeps shrunk stamps from previous decisions) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-8 right-10 z-20 flex items-center -space-x-6"
              >
                {stops.map((stop, idx) => (
                  <div
                    key={`corner-${idx}`}
                    ref={(el) => {
                      cornerBadgeRefs.current[idx] = el;
                    }}
                    style={{ transform: `rotate(${STAMP_TILTS[idx] * 1.6}deg)` }}
                    className="w-24 opacity-0"
                  >
                    <Stamp
                      num={`0${idx + 1}`}
                      year={project.year}
                      shadow
                      sizeVar="4px"
                      innerClassName="aspect-[16/10]"
                    >
                      <Image
                        src={stop.image}
                        alt=""
                        fill
                        sizes="100px"
                        quality={60}
                        className="object-cover object-top"
                      />
                    </Stamp>
                  </div>
                ))}
              </div>

              {/* Lifted Collectible Stamps + Postmark + Large Decision Sentence */}
              {stops.map((stop, idx) => (
                <div
                  key={`lift-${idx}`}
                  className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-12 lg:px-20 gap-10 lg:gap-14"
                >
                  {/* Left: Lifted Stamp with Slamming Postmark */}
                  <div
                    ref={(el) => {
                      liftStampRefs.current[idx] = el;
                    }}
                    className="relative w-full max-w-[540px] opacity-0 will-change-transform"
                  >
                    <Stamp
                      num={`0${idx + 1}`}
                      year={project.year}
                      shadow
                      sizeVar="9px"
                      innerClassName="aspect-[16/10]"
                    >
                      <Image
                        src={stop.image}
                        alt={`${project.title} — ${stop.label}`}
                        fill
                        sizes="560px"
                        quality={88}
                        className="object-cover object-top"
                      />
                    </Stamp>

                    {/* Round Maroon-Ink Postmark (sits on top-right corner, never over sentence) */}
                    <div
                      ref={(el) => {
                        postmarkRefs.current[idx] = el;
                      }}
                      className="absolute -top-9 -right-9 z-10 opacity-0 will-change-transform"
                    >
                      <Postmark
                        projectName={project.title}
                        year={project.year}
                        decisionLabel={`Decision 0${idx + 1}`}
                      />
                    </div>
                  </div>

                  {/* Right: Large Decision Sentence */}
                  <div
                    ref={(el) => {
                      captionRefs.current[idx] = el;
                    }}
                    className="max-w-[440px] space-y-3 opacity-0 will-change-transform"
                  >
                    <p className="font-space-mono text-[13px] font-bold uppercase tracking-[0.14em] text-[#B83B0C]">
                      Decision 0{idx + 1} — {stop.label}
                    </p>
                    <p className="font-manrope font-semibold text-[clamp(1.45rem,2.3vw,2.1rem)] leading-[1.24] tracking-[-0.025em] text-[#F3F2E9]">
                      {stop.sentence}
                    </p>
                  </div>
                </div>
              ))}

              {/* Ending Envelope — all 3 stamps stick onto it, addressed to Next Project */}
              <div
                ref={envelopeWrapRef}
                className="absolute z-40 w-full max-w-[680px] opacity-0 will-change-transform"
              >
                <Link
                  href={`/work/${nextProject.slug}`}
                  className="group relative block bg-[#EAE8DC] border-2 border-[#541B0D] p-8 lg:p-10 shadow-[0_28px_60px_rgba(13,5,2,0.55)] overflow-hidden"
                >
                  {/* Envelope triangular flap hairline */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 680 140"
                    className="pointer-events-none absolute top-0 inset-x-0 w-full h-auto opacity-30"
                  >
                    <path d="M0,0 L340,125 L680,0" fill="none" stroke="#541B0D" strokeWidth="2" />
                  </svg>

                  {/* 3 Collected Stamps sticking on upper-right */}
                  <div className="flex justify-end items-center gap-3 mb-10 relative z-10">
                    {stops.map((stop, idx) => (
                      <div
                        key={`env-s-${idx}`}
                        ref={(el) => {
                          envStampRefs.current[idx] = el;
                        }}
                        style={{ transform: `rotate(${STAMP_TILTS[idx]}deg)` }}
                        className="w-24 opacity-0 will-change-transform"
                      >
                        <Stamp
                          num={`0${idx + 1}`}
                          year={project.year}
                          shadow={false}
                          sizeVar="4px"
                          innerClassName="aspect-[16/10]"
                        >
                          <Image
                            src={stop.image}
                            alt=""
                            fill
                            sizes="100px"
                            quality={65}
                            className="object-cover object-top"
                          />
                        </Stamp>
                      </div>
                    ))}
                  </div>

                  {/* Address block -> Next Project */}
                  <div className="relative z-10 space-y-2 border-t border-[#541B0D]/20 pt-5">
                    <span className="font-space-mono text-[13px] font-bold uppercase tracking-[0.14em] text-[#B83B0C]">
                      Deliver to next project
                    </span>
                    <div className="flex items-end justify-between gap-4">
                      <h2 className="font-higher uppercase leading-[0.9] text-[#541B0D] group-hover:text-[#B83B0C] transition-colors text-[clamp(3rem,6vw,4.8rem)]">
                        {nextProject.title}
                      </h2>
                      <ArrowUpRight className="w-7 h-7 text-[#541B0D] group-hover:text-[#B83B0C] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 shrink-0" />
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          )}

          {/* MOBILE & REDUCED MOTION: Simple stamps in flow with postmarks + envelope */}
          <section
            className={`${
              isReducedMotion ? "block" : "md:hidden"
            } w-full max-w-[1440px] mx-auto px-5 sm:px-10 py-10 space-y-14 bg-[#2A0D06] text-[#F3F2E9]`}
          >
            {stops.map((stop, idx) => (
              <div key={stop.image} className="space-y-5">
                <div className="relative max-w-[520px]">
                  <Stamp
                    num={`0${idx + 1}`}
                    year={project.year}
                    rotation={STAMP_TILTS[idx] * 0.5}
                    shadow={false}
                    sizeVar="6px"
                    className="w-full"
                  >
                    <Image
                      src={stop.image}
                      alt={`${project.title} — ${stop.label}`}
                      width={1200}
                      height={675}
                      sizes="100vw"
                      quality={78}
                      loading={idx === 0 ? "eager" : "lazy"}
                      className="w-full h-auto block"
                    />
                  </Stamp>
                  <Postmark
                    projectName={project.title}
                    year={project.year}
                    decisionLabel={`Decision 0${idx + 1}`}
                    className="absolute -top-6 -right-3 w-20 h-20"
                  />
                </div>
                <p className="font-space-mono text-[13px] font-bold uppercase tracking-[0.12em] text-[#B83B0C]">
                  Decision 0{idx + 1} — {stop.label}
                </p>
                <p className="font-manrope font-semibold text-[19px] leading-[1.35] text-[#F3F2E9]">
                  {stop.sentence}
                </p>
              </div>
            ))}

            <div className="pt-4 flex flex-wrap gap-2">
              {visibleStack.map((tech) => (
                <span
                  key={tech}
                  className="px-3.5 py-1.5 border border-[#F3F2E9]/25 font-sans text-[14px] text-[#F3F2E9]/90"
                >
                  {tech}
                </span>
              ))}
            </div>

            {/* Addressed Envelope -> Next Project */}
            <Link
              href={`/work/${nextProject.slug}`}
              className="block bg-[#EAE8DC] border-2 border-[#541B0D] p-6 text-[#541B0D] space-y-2"
            >
              <span className="font-space-mono text-[12px] font-bold uppercase tracking-[0.14em] text-[#B83B0C]">
                Deliver to next project
              </span>
              <div className="flex items-end justify-between gap-3">
                <h2 className="font-higher uppercase leading-[0.9] text-[clamp(2.4rem,10vw,3.8rem)]">
                  {nextProject.title}
                </h2>
                <ArrowUpRight className="w-6 h-6 shrink-0" />
              </div>
            </Link>
          </section>
        </>
      ) : (
        /* Short version for projects without tourStops yet */
        <section className="w-full max-w-[1520px] mx-auto px-5 sm:px-10 md:px-14 pb-20 space-y-10">
          <Stamp num={project.num} year={project.year} shadow className="w-full">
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
          </Stamp>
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
          <Link
            href={`/work/${nextProject.slug}`}
            className="inline-flex items-center gap-3 pt-4 font-higher uppercase text-5xl text-[#541B0D] hover:text-[#B83B0C] transition-colors"
          >
            <span>Next: {nextProject.title}</span>
            <ArrowUpRight className="w-7 h-7" />
          </Link>
        </section>
      )}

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
