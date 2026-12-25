"use client";

import { useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROJECTS } from "@/data/projectsData";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export interface TransformScrollElements {
  progressBar: HTMLDivElement | null;
  stagePill1: HTMLDivElement | null;
  stagePill2: HTMLDivElement | null;
  stagePill3: HTMLDivElement | null;
  wordForm: HTMLDivElement | null;
  wordShift: HTMLDivElement | null;
  stmt1: HTMLDivElement | null;
  stmt2: HTMLDivElement | null;
  stmt3: HTMLDivElement | null;
  stage3Header: HTMLDivElement | null;
  projectCard: HTMLDivElement | null;
}

interface Scene02TransformProps {
  isEmbedded?: boolean;
  onRegisterTransformElements?: (elements: TransformScrollElements) => void;
}

const PRINCIPLES = [
  {
    num: "01",
    title: "FORM",
    statement:
      "Every interface begins with strict typographic proportion, visual rhythm, and clean architectural hierarchy.",
    detail: "Layout Systems & Visual Structure",
  },
  {
    num: "02",
    title: "SHIFT",
    statement:
      "Motion is never decoration. State transitions and scroll choreography clarify intent and give software physical weight.",
    detail: "Engineered Kinetics & 60/120fps Physics",
  },
  {
    num: "03",
    title: "CRAFT",
    statement:
      "Production code built for longevity—strict TypeScript, semantic accessibility, zero layout shift, and bilingual precision.",
    detail: "Next.js App Router & RTL/LTR Systems",
  },
];

export default function Scene02Transform({
  onRegisterTransformElements,
}: Scene02TransformProps = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const flagship = PROJECTS[0];

  useEffect(() => {
    if (onRegisterTransformElements) {
      onRegisterTransformElements({
        progressBar: null,
        stagePill1: null,
        stagePill2: null,
        stagePill3: null,
        wordForm: null,
        wordShift: null,
        stmt1: null,
        stmt2: null,
        stmt3: null,
        stage3Header: null,
        projectCard: null,
      });
    }
  }, [onRegisterTransformElements]);

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.from(".s2-reveal", {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
      });

      if (watermarkRef.current) {
        gsap.to(watermarkRef.current, {
          yPercent: -14,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="philosophy"
      aria-label="Design and Engineering Philosophy"
      className="relative w-full bg-[#541B0D] text-[#F3F2E9] overflow-hidden border-t border-[#F3F2E9]/15 py-20 sm:py-28 md:py-36 px-5 sm:px-8 md:px-12"
    >
      {/* Cropped Oversized Background Specimen Fragment */}
      <div
        ref={watermarkRef}
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-[3vw] top-[8%] z-0 will-change-transform"
      >
        <span className="font-higher uppercase leading-none tracking-[-0.03em] text-[#F3F2E9]/[0.04] block text-[clamp(16rem,34vw,38rem)]">
          FS
        </span>
      </div>

      <div className="relative z-10 w-full max-w-[1600px] mx-auto space-y-16 sm:space-y-24">
        {/* Top Asymmetrical Editorial Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#F3F2E9]/18 pb-10 sm:pb-14">
          <div className="lg:col-span-7 space-y-4">
            <span className="s2-reveal font-space-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#F3F2E9]/60 block">
              01 — METHODOLOGY
            </span>
            <h2 className="s2-reveal font-higher uppercase leading-[0.82] tracking-[-0.02em] text-[#F3F2E9] text-[clamp(4.2rem,10vw,9.5rem)]">
              FORM &amp; SHIFT
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pb-2">
            <p className="s2-reveal font-sans text-[clamp(1.05rem,1.5vw,1.35rem)] leading-[1.45] tracking-[-0.015em] text-[#F3F2E9]/85 max-w-[42ch]">
              Bridging graphic design sensibility with production frontend
              engineering—where every layout, transition, and line of code is
              deliberate.
            </p>
          </div>
        </div>

        {/* 3-Column Swiss Architectural Principles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 border-b border-[#F3F2E9]/18 divide-y md:divide-y-0 md:divide-x divide-[#F3F2E9]/18">
          {PRINCIPLES.map((item, idx) => (
            <div
              key={item.num}
              className={`s2-reveal py-8 md:py-10 ${
                idx === 0
                  ? "md:pr-8 lg:pr-10"
                  : idx === 1
                  ? "md:px-8 lg:px-10"
                  : "md:pl-8 lg:pl-10"
              } flex flex-col justify-between gap-8`}
            >
              <div className="flex items-start justify-between">
                <span className="font-space-mono text-[11px] uppercase tracking-[0.2em] text-[#B83B0C] bg-[#F3F2E9] px-2.5 py-1 font-bold">
                  {item.num}
                </span>

                {/* Minimal Geometric Specimen Mark per Pillar */}
                {idx === 0 && (
                  <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
                    <rect
                      x="3"
                      y="3"
                      width="18"
                      height="26"
                      fill="none"
                      stroke="#F3F2E9"
                      strokeWidth="1.4"
                      opacity="0.7"
                    />
                    <rect x="13" y="9" width="16" height="20" fill="#B83B0C" />
                  </svg>
                )}
                {idx === 1 && (
                  <svg viewBox="0 0 36 32" className="w-8 h-7" aria-hidden="true">
                    <polygon points="2,28 15,4 28,28" fill="#B83B0C" />
                    <polygon
                      points="12,30 23,10 34,30"
                      fill="none"
                      stroke="#F3F2E9"
                      strokeWidth="1.4"
                      opacity="0.7"
                    />
                  </svg>
                )}
                {idx === 2 && (
                  <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
                    <circle
                      cx="16"
                      cy="16"
                      r="13"
                      fill="none"
                      stroke="#F3F2E9"
                      strokeWidth="1.4"
                      opacity="0.7"
                    />
                    <circle cx="16" cy="16" r="5" fill="#B83B0C" />
                  </svg>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="font-higher text-5xl sm:text-6xl uppercase leading-[0.85] tracking-[-0.015em] text-[#F3F2E9]">
                  {item.title}
                </h3>
                <p className="font-sans text-sm sm:text-[15px] leading-[1.6] text-[#F3F2E9]/78">
                  {item.statement}
                </p>
              </div>

              <span className="font-space-mono text-[10px] uppercase tracking-[0.18em] text-[#F3F2E9]/50">
                {item.detail}
              </span>
            </div>
          ))}
        </div>

        {/* Flagship Production Spotlight Strip */}
        <div className="s2-reveal grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="font-space-mono text-[10px] uppercase tracking-[0.22em] text-[#F3F2E9]/55 block">
              FEATURED PRODUCTION — {flagship.year}
            </span>
            <h3 className="font-higher text-5xl sm:text-7xl uppercase leading-[0.84] tracking-[-0.015em] text-[#F3F2E9]">
              {flagship.title}
            </h3>
            <p className="font-sans text-sm sm:text-[15px] leading-[1.6] text-[#F3F2E9]/80">
              {flagship.overview}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={`/work/${flagship.slug}`}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-none bg-[#F3F2E9] text-[#541B0D] hover:bg-[#B83B0C] hover:text-[#F3F2E9] font-space-mono text-[11px] font-bold uppercase tracking-[0.18em] transition-colors duration-250"
              >
                <span>Read Case Study</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>

              {flagship.liveUrl && (
                <a
                  href={flagship.liveUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-none border border-[#F3F2E9]/35 text-[#F3F2E9] hover:border-[#F3F2E9] hover:bg-[#F3F2E9] hover:text-[#541B0D] font-space-mono text-[11px] uppercase tracking-[0.18em] transition-colors duration-250"
                >
                  <span>Live Platform</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <Link
              href={`/work/${flagship.slug}`}
              className="group block relative aspect-[16/10] w-full overflow-hidden border border-[#F3F2E9]/25 bg-[#3D1208]"
            >
              <Image
                src={flagship.coverImage}
                alt={`${flagship.title} production interface`}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
