"use client";

const SKILL_GROUPS = [
  {
    num: "01",
    title: "Frontend Architecture",
    subtitle: "Component systems & type contracts",
    skills: [
      {
        name: "Next.js (App Router)",
        detail: "Server components, streaming SSR, parallel routes",
      },
      {
        name: "React 19 & TypeScript",
        detail: "Strict generics, custom hooks, predictable state",
      },
      {
        name: "CSS & Tailwind v4",
        detail: "Fluid clamp tokens, CSS variables, subgrid layouts",
      },
      {
        name: "Semantic HTML5 & ARIA",
        detail: "Accessible landmarks, focus management, screen reader clarity",
      },
    ],
  },
  {
    num: "02",
    title: "Interaction & Motion",
    subtitle: "Hardware-accelerated kinetics",
    skills: [
      {
        name: "GSAP & ScrollTrigger",
        detail: "Context lifecycles, scrubbed timelines, responsive matchMedia",
      },
      {
        name: "Three.js & WebGL",
        detail: "Custom GLSL shaders, interactive spatial canvases",
      },
      {
        name: "Web Audio API",
        detail: "Real-time frequency analysis, generative audio kinetics",
      },
      {
        name: "SVG Geometry & Physics",
        detail: "Custom vector specimens, spring-damper micro-interactions",
      },
    ],
  },
  {
    num: "03",
    title: "Spatial & Bilingual Systems",
    subtitle: "Bi-directional RTL / LTR engineering",
    skills: [
      {
        name: "Native Arabic RTL Engine",
        detail: "Logical CSS properties (inline-start, inline-end)",
      },
      {
        name: "Optical Typography",
        detail: "Dynamic Arabic/Latin leading balance & curated font pairings",
      },
      {
        name: "Fluid Mathematical Scaling",
        detail: "Viewport clamp() algorithms and responsive type grids",
      },
      {
        name: "Internationalization (i18n)",
        detail: "Locale-aware routing, formatting, and directional parity",
      },
    ],
  },
  {
    num: "04",
    title: "Engineering Discipline",
    subtitle: "Performance & runtime standards",
    skills: [
      {
        name: "Zero CLS Layout Stability",
        detail: "Fixed aspect containers, priority asset preloading",
      },
      {
        name: "GPU Layer Compositing",
        detail: "Strict transform/opacity exclusivity and frame-budget discipline",
      },
      {
        name: "Accessibility Standards",
        detail: "prefers-reduced-motion, keyboard flows, high contrast",
      },
      {
        name: "Profiling & Verification",
        detail: "Chrome DevTools performance traces and FPS auditing",
      },
    ],
  },
];

export default function Scene04BehindTheInterface() {
  return (
    <>
      {/* ============================================================== */}
      {/* 02. TECHNICAL CAPABILITIES — SWISS ARCHITECTURAL MATRIX        */}
      {/* ============================================================== */}
      <section
        id="skills"
        aria-label="Technical Capabilities"
        className="relative w-full bg-[#F3F2E9] text-[#541B0D] border-t border-[#541B0D]/18 overflow-hidden py-20 sm:py-28 md:py-36 px-5 sm:px-8 md:px-12"
      >
        <div className="relative z-10 w-full max-w-[1600px] mx-auto space-y-14 sm:space-y-18">
          {/* Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end border-b border-[#541B0D]/20 pb-8 sm:pb-12">
            <div className="lg:col-span-7 space-y-3">
              <span className="font-space-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#541B0D]/60 block">
                04 — SYSTEM REPERTOIRE
              </span>
              <h2 className="font-higher uppercase leading-[0.82] tracking-[-0.02em] text-[#541B0D] text-[clamp(4.2rem,10vw,9.5rem)]">
                CAPABILITIES
              </h2>
            </div>

            <div className="lg:col-span-5">
              <p className="font-sans text-sm sm:text-base leading-[1.55] text-[#541B0D]/80 max-w-[44ch]">
                Core engineering disciplines applied across production client
                platforms, bilingual e-commerce systems, and interactive web
                tools.
              </p>
            </div>
          </div>

          {/* 2x2 Swiss Architectural Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 border border-[#541B0D]/22 divide-y md:divide-y-0">
            {SKILL_GROUPS.map((group, idx) => (
              <div
                key={group.num}
                className={`p-6 sm:p-8 lg:p-10 space-y-6 bg-[#F3F2E9] ${
                  idx % 2 === 0 ? "md:border-r md:border-[#541B0D]/22" : ""
                } ${idx < 2 ? "md:border-b md:border-[#541B0D]/22" : ""}`}
              >
                <div className="flex items-start justify-between gap-4 border-b border-[#541B0D]/15 pb-5">
                  <div className="space-y-1">
                    <h3 className="font-higher text-4xl sm:text-5xl uppercase leading-[0.86] tracking-[-0.015em] text-[#B83B0C]">
                      {group.title}
                    </h3>
                    <p className="font-space-mono text-[10px] uppercase tracking-[0.16em] text-[#541B0D]/60">
                      {group.subtitle}
                    </p>
                  </div>
                  <span className="font-space-mono text-xs font-bold tracking-[0.16em] text-[#541B0D] border border-[#541B0D]/25 px-2.5 py-1 shrink-0">
                    {group.num}
                  </span>
                </div>

                <ul className="space-y-4">
                  {group.skills.map((skill) => (
                    <li
                      key={skill.name}
                      className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4"
                    >
                      <span className="font-sans text-sm sm:text-[15px] font-semibold text-[#541B0D] shrink-0">
                        {skill.name}
                      </span>
                      <span className="font-sans text-xs sm:text-[13px] text-[#541B0D]/68 sm:text-right">
                        {skill.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
