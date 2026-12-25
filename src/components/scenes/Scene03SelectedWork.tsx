"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROJECTS, type CaseStudy } from "@/data/projectsData";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

type CategoryFilter =
  | "All"
  | "Web Platforms"
  | "E-Commerce & RTL"
  | "3D & Interactive"
  | "Creative Tech & Tools";

const CATEGORIES: CategoryFilter[] = [
  "All",
  "Web Platforms",
  "E-Commerce & RTL",
  "3D & Interactive",
  "Creative Tech & Tools",
];

export default function Scene03SelectedWork() {
  const sectionRef = useRef<HTMLElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("All");
  const [selectedSlug, setSelectedSlug] = useState<string>(PROJECTS[0].slug);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return PROJECTS;
    return PROJECTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const activeProject: CaseStudy = useMemo(() => {
    return (
      filteredProjects.find((p) => p.slug === selectedSlug) ||
      filteredProjects[0] ||
      PROJECTS[0]
    );
  }, [filteredProjects, selectedSlug]);

  const handleCategoryChange = (cat: CategoryFilter) => {
    setActiveCategory(cat);
    const nextList =
      cat === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === cat);
    if (nextList.length > 0) {
      setSelectedSlug(nextList[0].slug);
    }
  };

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (watermarkRef.current) {
        gsap.to(watermarkRef.current, {
          yPercent: -12,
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
      id="work"
      aria-label="Selected Work Archive"
      className="relative w-full bg-[#F3F2E9] text-[#541B0D] overflow-x-clip py-20 sm:py-28 md:py-36 px-5 sm:px-8 md:px-12 border-t border-[#541B0D]/15"
    >
      {/* Cropped Oversized Background Specimen Number */}
      <div
        ref={watermarkRef}
        aria-hidden="true"
        className="pointer-events-none select-none absolute -left-[3vw] top-[4%] z-0 will-change-transform"
      >
        <span className="font-higher uppercase leading-none tracking-[-0.03em] specimen-fragment-outline block text-[clamp(16rem,34vw,38rem)]">
          15
        </span>
      </div>

      <div className="relative z-10 w-full max-w-[1600px] mx-auto space-y-12 sm:space-y-16">
        {/* Section Editorial Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#541B0D]/20 pb-8 sm:pb-12">
          <div className="lg:col-span-7 space-y-3">
            <span className="font-space-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#541B0D]/60 block">
              02 — ARCHIVE INDEX ({PROJECTS.length} PROJECTS)
            </span>
            <h2 className="font-higher uppercase leading-[0.82] tracking-[-0.02em] text-[#B83B0C] text-[clamp(4.2rem,10vw,9.5rem)]">
              SELECTED WORK
            </h2>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <p className="font-sans text-sm sm:text-base leading-[1.55] text-[#541B0D]/80 max-w-[44ch]">
              Production platforms, bilingual Arabic/English e-commerce engines,
              and interactive 3D web experiences engineered from scratch.
            </p>

            {/* Sharp Rectangular Category Filters */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap gap-2"
            >
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat;
                const count =
                  cat === "All"
                    ? PROJECTS.length
                    : PROJECTS.filter((p) => p.category === cat).length;

                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleCategoryChange(cat)}
                    className={`px-3.5 py-2 rounded-none border font-space-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-200 cursor-pointer ${
                      isActive
                        ? "bg-[#541B0D] text-[#F3F2E9] border-[#541B0D] font-bold"
                        : "bg-transparent text-[#541B0D] border-[#541B0D]/25 hover:border-[#B83B0C] hover:text-[#B83B0C]"
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main 2-Column Interactive Specimen Index + Sticky Preview Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Swiss Ruled Project Archive List */}
          <div className="lg:col-span-7 border-t border-[#541B0D]/20">
            {filteredProjects.map((project) => {
              const isSelected = project.slug === activeProject.slug;

              return (
                <div
                  key={project.slug}
                  className="border-b border-[#541B0D]/20"
                >
                  <button
                    type="button"
                    onMouseEnter={() => setSelectedSlug(project.slug)}
                    onFocus={() => setSelectedSlug(project.slug)}
                    onClick={() => setSelectedSlug(project.slug)}
                    className={`group w-full text-left py-4 sm:py-5 px-3 sm:px-4 grid grid-cols-12 gap-3 items-center transition-colors duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-[#541B0D] text-[#F3F2E9]"
                        : "bg-transparent text-[#541B0D] hover:bg-[#EAE8DC]"
                    }`}
                  >
                    {/* Index Number */}
                    <span
                      className={`col-span-2 sm:col-span-1 font-space-mono text-xs tracking-[0.12em] ${
                        isSelected ? "text-[#F3F2E9]/75" : "text-[#B83B0C] font-bold"
                      }`}
                    >
                      {project.num}
                    </span>

                    {/* Project Title */}
                    <span className="col-span-8 sm:col-span-6 font-sans text-base sm:text-lg font-medium tracking-[-0.015em] truncate">
                      {project.title}
                    </span>

                    {/* Category (Desktop/Tablet) */}
                    <span
                      className={`hidden sm:block sm:col-span-3 font-space-mono text-[10px] uppercase tracking-[0.14em] truncate ${
                        isSelected ? "text-[#F3F2E9]/70" : "text-[#541B0D]/60"
                      }`}
                    >
                      {project.category}
                    </span>

                    {/* Year + Arrow */}
                    <span className="col-span-2 flex items-center justify-end gap-2 font-space-mono text-[11px]">
                      <span
                        className={
                          isSelected ? "text-[#F3F2E9]/70" : "text-[#541B0D]/55"
                        }
                      >
                        {project.year}
                      </span>
                      <ArrowUpRight
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isSelected
                            ? "text-[#F3F2E9] translate-x-0.5 -translate-y-0.5"
                            : "text-[#B83B0C] opacity-60 group-hover:opacity-100"
                        }`}
                      />
                    </span>
                  </button>

                  {/* Inline Mobile Preview Accordion (Visible < lg when selected) */}
                  {isSelected && (
                    <div className="lg:hidden bg-[#EAE8DC] p-4 sm:p-5 space-y-4 border-t border-[#541B0D]/15">
                      <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#541B0D]/20 bg-[#F3F2E9]">
                        <Image
                          src={project.coverImage}
                          alt={project.title}
                          fill
                          sizes="100vw"
                          className="object-cover object-top"
                        />
                      </div>

                      <div className="space-y-2">
                        <p className="font-space-mono text-[10px] uppercase tracking-[0.16em] text-[#B83B0C]">
                          {project.role}
                        </p>
                        <p className="font-sans text-sm leading-relaxed text-[#541B0D]/85">
                          {project.overview}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {project.techStack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="px-2.5 py-1 border border-[#541B0D]/20 font-space-mono text-[10px] text-[#541B0D]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-2.5 pt-1">
                        <Link
                          href={`/work/${project.slug}`}
                          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#541B0D] text-[#F3F2E9] hover:bg-[#B83B0C] font-space-mono text-[10px] font-bold uppercase tracking-[0.16em] transition-colors"
                        >
                          <span>Case Study</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#541B0D]/30 text-[#541B0D] hover:bg-[#541B0D] hover:text-[#F3F2E9] font-space-mono text-[10px] uppercase tracking-[0.16em] transition-colors"
                          >
                            <span>Live</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Column: Sticky Desktop Specimen Preview Stage */}
          <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-10">
            <div className="border border-[#541B0D]/22 bg-[#EAE8DC] p-6 space-y-6">
              {/* Top Specimen Header */}
              <div className="flex items-center justify-between border-b border-[#541B0D]/15 pb-3 font-space-mono text-[10px] uppercase tracking-[0.18em]">
                <span className="text-[#B83B0C] font-bold">
                  SPECIMEN {activeProject.num} /{" "}
                  {String(PROJECTS.length).padStart(2, "0")}
                </span>
                <span className="text-[#541B0D]/65">{activeProject.status}</span>
              </div>

              {/* Clean Unobstructed 16:10 Project Frame */}
              <Link
                href={`/work/${activeProject.slug}`}
                className="group block relative aspect-[16/10] w-full overflow-hidden border border-[#541B0D]/20 bg-[#F3F2E9]"
              >
                <Image
                  key={activeProject.slug}
                  src={activeProject.coverImage}
                  alt={`${activeProject.title} interface preview`}
                  fill
                  sizes="42vw"
                  className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </Link>

              {/* Editorial Summary */}
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-higher text-5xl uppercase leading-[0.86] tracking-[-0.015em] text-[#541B0D]">
                    {activeProject.title}
                  </h3>
                  <span className="font-space-mono text-[11px] text-[#541B0D]/60 shrink-0">
                    {activeProject.year}
                  </span>
                </div>

                <p className="font-space-mono text-[10px] uppercase tracking-[0.16em] text-[#B83B0C]">
                  {activeProject.role}
                </p>

                <p className="font-sans text-sm leading-[1.6] text-[#541B0D]/82 line-clamp-3">
                  {activeProject.overview}
                </p>
              </div>

              {/* Engineering Highlights */}
              {activeProject.verifiableMetrics.length > 0 && (
                <ul className="space-y-1.5 border-t border-[#541B0D]/15 pt-4">
                  {activeProject.verifiableMetrics.slice(0, 3).map((metric) => (
                    <li
                      key={metric}
                      className="flex items-start gap-2.5 font-space-mono text-[11px] text-[#541B0D]/80"
                    >
                      <span className="w-1.5 h-1.5 bg-[#B83B0C] mt-1.5 shrink-0" />
                      <span>{metric}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Tech Stack */}
              <div className="flex flex-wrap gap-1.5">
                {activeProject.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 border border-[#541B0D]/20 bg-[#F3F2E9] font-space-mono text-[10px] text-[#541B0D]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* Action Row */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href={`/work/${activeProject.slug}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-none bg-[#541B0D] text-[#F3F2E9] hover:bg-[#B83B0C] font-space-mono text-[11px] font-bold uppercase tracking-[0.16em] transition-colors duration-250"
                >
                  <span>View Case Study</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>

                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 px-4 py-3 rounded-none border border-[#541B0D]/30 text-[#541B0D] hover:bg-[#541B0D] hover:text-[#F3F2E9] font-space-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-250"
                  >
                    <span>Live</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}

                {activeProject.githubUrl && (
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 px-4 py-3 rounded-none border border-[#541B0D]/30 text-[#541B0D] hover:bg-[#541B0D] hover:text-[#F3F2E9] font-space-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-250"
                  >
                    <span>Code</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
