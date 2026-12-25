import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ArrowUpRight, Globe } from "lucide-react";
import { PROJECTS } from "@/data/projectsData";
import Navbar from "@/components/layout/Navbar";
import Scene05Contact from "@/components/scenes/Scene05Contact";

export async function generateStaticParams() {
  return PROJECTS.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);

  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: `${project.title} — Khaled Amr | Case Study`,
    description: project.overview,
    openGraph: {
      title: `${project.title} — Case Study`,
      description: project.overview,
      images: [project.coverImage],
    },
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  const prevProject =
    PROJECTS.find((p) => p.slug === project.prevSlug) || PROJECTS[0];
  const nextProject =
    PROJECTS.find((p) => p.slug === project.nextSlug) || PROJECTS[0];

  return (
    <div className="min-h-screen bg-[#F3F2E9] text-[#541B0D] selection:bg-[#B83B0C] selection:text-[#F3F2E9]">
      <Navbar />

      <main className="pt-24 sm:pt-28">
        {/* Top Return Navigation Strip */}
        <div className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 md:px-12 pb-6 border-b border-[#541B0D]/20 flex items-center justify-between font-space-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em]">
          <Link
            href="/#work"
            className="inline-flex items-center gap-2 text-[#541B0D] hover:text-[#B83B0C] font-bold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Selected Work</span>
          </Link>

          <div className="flex items-center gap-3 text-[#541B0D]/65">
            <span>
              SPECIMEN {project.num} /{" "}
              {PROJECTS.length.toString().padStart(2, "0")}
            </span>
            <span className="hidden sm:inline">/</span>
            <span className="hidden sm:inline">{project.year}</span>
          </div>
        </div>

        {/* Case Study Hero */}
        <section className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 md:px-12 py-12 sm:py-16 space-y-8">
          <div className="space-y-4">
            <span className="inline-block px-3 py-1 bg-[#541B0D] text-[#F3F2E9] font-space-mono text-[10px] uppercase tracking-[0.18em]">
              {project.status}
            </span>
            <h1 className="font-higher uppercase leading-[0.82] tracking-[-0.02em] text-[#B83B0C] text-[clamp(4rem,11vw,10rem)]">
              {project.title}
            </h1>
            <p className="font-sans text-lg sm:text-2xl text-[#541B0D]/85 max-w-3xl leading-[1.4]">
              {project.subtitle}
            </p>
          </div>

          {/* Metadata Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-[#541B0D]/20">
            <div className="space-y-1">
              <span className="font-space-mono text-[10px] uppercase tracking-[0.18em] text-[#541B0D]/55 block">
                Role
              </span>
              <span className="font-sans text-sm font-semibold text-[#541B0D]">
                {project.role}
              </span>
            </div>

            <div className="space-y-1">
              <span className="font-space-mono text-[10px] uppercase tracking-[0.18em] text-[#541B0D]/55 block">
                Category
              </span>
              <span className="font-sans text-sm font-semibold text-[#541B0D]">
                {project.category}
              </span>
            </div>

            <div className="space-y-1">
              <span className="font-space-mono text-[10px] uppercase tracking-[0.18em] text-[#541B0D]/55 block">
                Year
              </span>
              <span className="font-sans text-sm font-semibold text-[#541B0D]">
                {project.year}
              </span>
            </div>

            <div className="space-y-1">
              <span className="font-space-mono text-[10px] uppercase tracking-[0.18em] text-[#541B0D]/55 block">
                Links
              </span>
              <div className="flex flex-wrap gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 font-space-mono text-xs font-bold text-[#B83B0C] hover:text-[#541B0D] transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Live</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 font-space-mono text-xs font-bold text-[#541B0C] hover:text-[#B83B0C] transition-colors"
                  >
                    <span>Source</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Primary Showcase Frame */}
        <section className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 md:px-12">
          <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#541B0D]/25 bg-[#EAE8DC]">
            <Image
              src={project.coverImage}
              alt={project.title}
              fill
              priority
              sizes="(max-width: 1200px) 100vw, 1440px"
              className="object-cover object-top"
            />
          </div>
        </section>

        {/* Narrative & Engineering Breakdown */}
        <section className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 md:px-12 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-8 space-y-14">
            <div className="space-y-3">
              <h2 className="font-space-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#B83B0C] border-b border-[#541B0D]/20 pb-2.5">
                01 — Overview
              </h2>
              <p className="font-sans text-base sm:text-lg leading-[1.7] text-[#541B0D]/90">
                {project.overview}
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-space-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#B83B0C] border-b border-[#541B0D]/20 pb-2.5">
                02 — Architectural Challenge
              </h2>
              <p className="font-sans text-base sm:text-lg leading-[1.7] text-[#541B0D]/85">
                {project.challenge}
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-space-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#B83B0C] border-b border-[#541B0D]/20 pb-2.5">
                03 — Solution &amp; Implementation
              </h2>
              <p className="font-sans text-base sm:text-lg leading-[1.7] text-[#541B0D]/85">
                {project.solution}
              </p>
            </div>

            {project.keyDecisions.length > 0 && (
              <div className="space-y-5">
                <h2 className="font-space-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#B83B0C] border-b border-[#541B0D]/20 pb-2.5">
                  04 — Key Engineering Decisions
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.keyDecisions.map((decision, idx) => (
                    <div
                      key={decision.title}
                      className="p-6 border border-[#541B0D]/20 bg-[#EAE8DC] space-y-2"
                    >
                      <span className="font-space-mono text-[10px] font-bold text-[#B83B0C]">
                        0{idx + 1}
                      </span>
                      <h3 className="font-sans text-base font-semibold text-[#541B0D]">
                        {decision.title}
                      </h3>
                      <p className="font-sans text-sm leading-relaxed text-[#541B0D]/80">
                        {decision.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Additional Gallery Frames */}
            {project.galleryImages.length > 1 && (
              <div className="space-y-5">
                <h2 className="font-space-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#B83B0C] border-b border-[#541B0D]/20 pb-2.5">
                  05 — Interface Frames
                </h2>
                <div className="grid grid-cols-1 gap-6">
                  {project.galleryImages.map((img, i) => (
                    <div
                      key={img}
                      className="relative aspect-[16/10] w-full overflow-hidden border border-[#541B0D]/20 bg-[#EAE8DC]"
                    >
                      <Image
                        src={img}
                        alt={`${project.title} frame ${i + 1}`}
                        fill
                        sizes="(max-width: 1024px) 100vw, 66vw"
                        className="object-cover object-top"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar: Stack & Highlights */}
          <aside className="lg:col-span-4 space-y-8">
            <div className="border border-[#541B0D]/22 bg-[#EAE8DC] p-6 space-y-6">
              <div className="space-y-3">
                <h3 className="font-space-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#541B0D]/65">
                  Technical Stack
                </h3>
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1.5 border border-[#541B0D]/22 bg-[#F3F2E9] font-space-mono text-[11px] text-[#541B0D]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {project.verifiableMetrics.length > 0 && (
                <div className="space-y-3 border-t border-[#541B0D]/15 pt-5">
                  <h3 className="font-space-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#541B0D]/65">
                    Key Highlights
                  </h3>
                  <ul className="space-y-2.5">
                    {project.verifiableMetrics.map((metric) => (
                      <li
                        key={metric}
                        className="flex items-start gap-2.5 font-sans text-sm text-[#541B0D]/85"
                      >
                        <span className="w-1.5 h-1.5 bg-[#B83B0C] mt-2 shrink-0" />
                        <span>{metric}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-none bg-[#541B0D] text-[#F3F2E9] hover:bg-[#B83B0C] font-space-mono text-[11px] font-bold uppercase tracking-[0.18em] transition-colors"
                >
                  <span>Visit Live Platform</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </aside>
        </section>

        {/* Prev / Next Case Study Navigation */}
        <section className="w-full border-t border-[#541B0D]/20 bg-[#EAE8DC]">
          <div className="w-full max-w-[1600px] mx-auto grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#541B0D]/20">
            <Link
              href={`/work/${prevProject.slug}`}
              className="group p-8 sm:p-12 flex flex-col gap-2 hover:bg-[#541B0D] hover:text-[#F3F2E9] transition-colors"
            >
              <span className="inline-flex items-center gap-2 font-space-mono text-[10px] uppercase tracking-[0.2em] text-[#B83B0C] group-hover:text-[#F3F2E9]/70">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous Project</span>
              </span>
              <span className="font-higher text-4xl sm:text-6xl uppercase leading-[0.86]">
                {prevProject.title}
              </span>
            </Link>

            <Link
              href={`/work/${nextProject.slug}`}
              className="group p-8 sm:p-12 flex flex-col items-end text-right gap-2 hover:bg-[#541B0D] hover:text-[#F3F2E9] transition-colors"
            >
              <span className="inline-flex items-center gap-2 font-space-mono text-[10px] uppercase tracking-[0.2em] text-[#B83B0C] group-hover:text-[#F3F2E9]/70">
                <span>Next Project</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <span className="font-higher text-4xl sm:text-6xl uppercase leading-[0.86]">
                {nextProject.title}
              </span>
            </Link>
          </div>
        </section>
      </main>

      <Scene05Contact />
    </div>
  );
}
