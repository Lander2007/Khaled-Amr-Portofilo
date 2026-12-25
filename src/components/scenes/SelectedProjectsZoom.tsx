"use client";

import {
  useRef,
  useEffect,
  useState,
  useCallback,
  forwardRef,
  useMemo,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROJECTS, type CaseStudy } from "@/data/projectsData";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import ProjectArchive from "@/components/scenes/ProjectArchive";
import MobileProjectsPoster from "@/components/scenes/MobileProjectsPoster";

const FEATURED_SLUGS = [
  "codesystem",
  "retone",
  "el3almia-leather",
  "portal",
  "monolith",
] as const;

// Clean sentence-case display titles for the focused view
const DISPLAY_TITLES: Record<string, string> = {
  codesystem: "Code Systems",
  retone: "Retone",
  "el3almia-leather": "El Almia Leather",
  portal: "Portal",
  monolith: "Monolith",
};

interface GridSlot {
  id: string;
  col: number; // 0..4
  row: number; // 0..2
  project: CaseStudy;
  featuredIndex: number | null;
  flyX: number;
  flyY: number;
}

// Well-spaced coordinates for the 5 featured projects inside the 5×3 wall
const FEATURED_COORDS: Array<{ col: number; row: number }> = [
  { col: 2, row: 1 }, // 01 Code Systems — dead center
  { col: 1, row: 0 }, // 02 Retone — upper inner left
  { col: 3, row: 2 }, // 03 El Almia Leather — lower inner right
  { col: 0, row: 2 }, // 04 Portal — lower far left
  { col: 4, row: 0 }, // 05 Monolith — upper far right
];

// Deterministic off-screen fly-in vectors for staggered assembly
const FLY_VECTORS: Array<{ x: number; y: number }> = [
  { x: -90, y: -80 },
  { x: -45, y: -110 },
  { x: 0, y: -120 },
  { x: 50, y: -105 },
  { x: 95, y: -85 },
  { x: -110, y: 0 },
  { x: -65, y: -55 },
  { x: 0, y: 80 },
  { x: 65, y: -55 },
  { x: 115, y: 15 },
  { x: -100, y: 90 },
  { x: -50, y: 115 },
  { x: 0, y: 120 },
  { x: 55, y: 110 },
  { x: 105, y: 85 },
];

interface FocusStop {
  diveStart: number;
  holdStart: number;
  holdEnd: number;
  pullEnd: number;
}

const ASSEMBLY_END = 0.14;
const PROJECT_COUNT = FEATURED_SLUGS.length;
const SLICE = (1 - ASSEMBLY_END) / PROJECT_COUNT;

const FOCUS_STOPS: FocusStop[] = Array.from({ length: PROJECT_COUNT }, (_, i) => {
  const base = ASSEMBLY_END + i * SLICE;
  const isLast = i === PROJECT_COUNT - 1;
  const diveStart = base;
  const holdStart = base + SLICE * (i === 0 ? 0.34 : 0.32);
  const holdEnd = base + SLICE * (isLast ? 0.96 : 0.72);
  const pullEnd = isLast ? 1 : base + SLICE;
  return { diveStart, holdStart, holdEnd, pullEnd };
});

const TILE_GAP_PX = 96;

function emitMenuFocusState(focused: boolean) {
  window.dispatchEvent(
    new CustomEvent("portfolio-project-focus", { detail: { focused } })
  );
}

const SelectedProjectsZoom = forwardRef<HTMLElement>(function SelectedProjectsZoom(
  _,
  forwardedRef
) {
  const isReducedMotion = usePrefersReducedMotion();

  const sectionRef = useRef<HTMLElement | null>(null);
  const desktopStageRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const tileInnerRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const focusedViewRefs = useRef<(HTMLDivElement | null)[]>([]);
  const focusedBlockRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileWrapRef = useRef<HTMLDivElement>(null);
  const willChangeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFocusBroadcastRef = useRef(false);

  const [activeProjectIdx, setActiveProjectIdx] = useState(-1);

  const setSectionRef = useCallback(
    (node: HTMLElement | null) => {
      sectionRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef]
  );

  // Partition all 15 real projects from projectsData.ts
  const { featuredProjects, archiveProjects, gridSlots } = useMemo(() => {
    const featured: CaseStudy[] = FEATURED_SLUGS.map((slug) => {
      const found = PROJECTS.find((p) => p.slug === slug);
      return found ?? PROJECTS[0];
    });

    const featuredSet = new Set(featured.map((p) => p.slug));
    const archive = PROJECTS.filter((p) => !featuredSet.has(p.slug));

    const slots: Array<GridSlot | null> = Array(15).fill(null);
    featured.forEach((proj, fIdx) => {
      const coord = FEATURED_COORDS[fIdx];
      const flatIdx = coord.row * 5 + coord.col;
      slots[flatIdx] = {
        id: `slot-${coord.col}-${coord.row}`,
        col: coord.col,
        row: coord.row,
        project: proj,
        featuredIndex: fIdx,
        flyX: FLY_VECTORS[flatIdx].x,
        flyY: FLY_VECTORS[flatIdx].y,
      };
    });

    // Swap King Store (el-king1) out of the 5×3 grid so Co-Fix takes its tile (all projects stay in Archive)
    const gridPool = archive.filter((p) => p.slug !== "el-king1");

    let archiveCursor = 0;
    for (let i = 0; i < 15; i++) {
      if (!slots[i]) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const proj = gridPool[archiveCursor % gridPool.length];
        archiveCursor += 1;
        slots[i] = {
          id: `slot-${col}-${row}`,
          col,
          row,
          project: proj,
          featuredIndex: null,
          flyX: FLY_VECTORS[i].x,
          flyY: FLY_VECTORS[i].y,
        };
      }
    }

    return {
      featuredProjects: featured,
      archiveProjects: archive,
      gridSlots: slots as GridSlot[],
    };
  }, []);

  // Cleanup menu visibility on unmount
  useEffect(() => {
    return () => {
      emitMenuFocusState(false);
    };
  }, []);

  // Desktop single-camera pinned scrubbed timeline (>= 768px)
  // Tiles laid out at full 100vw × 100vh and scaled DOWN for overview; never upscaled beyond 1.
  useEffect(() => {
    if (isReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const stageEl = desktopStageRef.current;
      const cameraEl = cameraRef.current;
      if (!stageEl || !cameraEl) return;

      const setCameraWillChange = (active: boolean) => {
        if (willChangeTimerRef.current) {
          clearTimeout(willChangeTimerRef.current);
          willChangeTimerRef.current = null;
        }
        if (active) {
          cameraEl.style.willChange = "transform";
          willChangeTimerRef.current = setTimeout(() => {
            cameraEl.style.willChange = "auto";
          }, 180);
        } else {
          cameraEl.style.willChange = "auto";
        }
      };

      const broadcastFocus = (focused: boolean) => {
        if (focused !== lastFocusBroadcastRef.current) {
          lastFocusBroadcastRef.current = focused;
          emitMenuFocusState(focused);
        }
      };

      const getLayout = () => {
        const vw = stageEl.clientWidth || window.innerWidth;
        const vh = stageEl.clientHeight || window.innerHeight;
        const tileW = vw;
        const tileH = vh;
        const gridW = 5 * tileW + 4 * TILE_GAP_PX;
        const gridH = 3 * tileH + 2 * TILE_GAP_PX;

        const overviewScale = Math.min(
          1,
          Math.min((vw * 0.92) / gridW, (vh * 0.88) / gridH)
        );
        const overviewX = (vw - gridW * overviewScale) / 2;
        const overviewY = (vh - gridH * overviewScale) / 2;

        return { tileW, tileH, gridW, gridH, overviewScale, overviewX, overviewY };
      };

      const applyFullSizeTiles = () => {
        const { tileW, tileH, gridW, gridH } = getLayout();
        cameraEl.style.width = `${gridW}px`;
        cameraEl.style.height = `${gridH}px`;
        cameraEl.style.gap = `${TILE_GAP_PX}px`;
        cameraEl.style.gridTemplateColumns = `repeat(5, ${tileW}px)`;
        cameraEl.style.gridTemplateRows = `repeat(3, ${tileH}px)`;
      };

      const getOverviewPose = () => {
        const { overviewX, overviewY, overviewScale } = getLayout();
        return { x: overviewX, y: overviewY, scale: overviewScale };
      };

      // Focus camera onto featured tile at exact 1:1 scale (100vw × 100vh)
      const getSlotPose = (fIdx: number) => {
        const { tileW, tileH } = getLayout();
        const coord = FEATURED_COORDS[fIdx];
        const tileLeft = coord.col * (tileW + TILE_GAP_PX);
        const tileTop = coord.row * (tileH + TILE_GAP_PX);

        return {
          x: -tileLeft,
          y: -tileTop,
          scale: 1,
        };
      };

      applyFullSizeTiles();

      const ctx = gsap.context(() => {
        const ov = getOverviewPose();
        gsap.set(cameraEl, {
          x: ov.x,
          y: ov.y,
          scale: ov.scale,
          transformOrigin: "0 0",
          force3D: true,
        });

        gridSlots.forEach((slot) => {
          const inner = tileInnerRefs.current[slot.id];
          if (!inner) return;
          gsap.set(inner, {
            xPercent: slot.flyX,
            yPercent: slot.flyY,
            scale: 0.78,
            opacity: 0,
            force3D: true,
          });
        });

        featuredProjects.forEach((_, i) => {
          const view = focusedViewRefs.current[i];
          const block = focusedBlockRefs.current[i];
          if (view) gsap.set(view, { autoAlpha: 0 });
          if (block) gsap.set(block, { autoAlpha: 0, y: 16 });
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stageEl,
            start: "top top",
            end: "+=540%",
            pin: true,
            scrub: 0.75,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefreshInit: applyFullSizeTiles,
            onLeave: () => {
              setCameraWillChange(false);
              broadcastFocus(false);
            },
            onLeaveBack: () => {
              setCameraWillChange(false);
              broadcastFocus(false);
            },
            onUpdate: (self) => {
              setCameraWillChange(true);
              const p = self.progress;

              let focused = -1;
              FOCUS_STOPS.forEach((stop, idx) => {
                if (p >= stop.holdStart - 0.015 && p <= stop.holdEnd + 0.015) {
                  focused = idx;
                }
              });

              setActiveProjectIdx(focused);
              broadcastFocus(focused >= 0);
            },
          },
        });

        tl.to({}, { duration: 1 }, 0);

        // Phase 0 (0 -> 0.14): Staggered fly-in assembling the 5×3 wall
        gridSlots.forEach((slot, idx) => {
          const inner = tileInnerRefs.current[slot.id];
          if (!inner) return;
          const distFromCenter = Math.hypot(slot.col - 2, slot.row - 1);
          const staggerDelay = distFromCenter * 0.017 + (idx % 3) * 0.004;

          tl.to(
            inner,
            {
              xPercent: 0,
              yPercent: 0,
              scale: 1,
              opacity: 1,
              duration: 0.095,
              ease: "power3.out",
              force3D: true,
            },
            staggerDelay
          );
        });

        // Phases 1..5: Single camera dives into each tile -> full-bleed 100vw×100vh
        FOCUS_STOPS.forEach((stop, i) => {
          const view = focusedViewRefs.current[i];
          const block = focusedBlockRefs.current[i];
          const isLast = i === PROJECT_COUNT - 1;

          tl.to(
            cameraEl,
            {
              x: () => getSlotPose(i).x,
              y: () => getSlotPose(i).y,
              scale: () => getSlotPose(i).scale,
              duration: stop.holdStart - stop.diveStart,
              ease: "power2.inOut",
              force3D: true,
            },
            stop.diveStart
          );

          // Full-viewport screenshot layer (no dimming except soft bottom 35% gradient)
          if (view) {
            tl.to(
              view,
              {
                autoAlpha: 1,
                duration: 0.02,
                ease: "power1.out",
              },
              stop.holdStart - 0.01
            );
          }

          // Centered bottom block fades in and rises 16px once the camera lands
          if (block) {
            tl.to(
              block,
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.028,
                ease: "power3.out",
              },
              stop.holdStart + 0.005
            );
          }

          if (!isLast) {
            // Fade block out BEFORE camera pulls back
            if (block) {
              tl.to(
                block,
                {
                  autoAlpha: 0,
                  y: 12,
                  duration: 0.02,
                  ease: "power2.in",
                },
                stop.holdEnd
              );
            }

            if (view) {
              tl.to(
                view,
                {
                  autoAlpha: 0,
                  duration: 0.018,
                  ease: "power1.in",
                },
                stop.holdEnd + 0.012
              );
            }

            tl.to(
              cameraEl,
              {
                x: () => getOverviewPose().x,
                y: () => getOverviewPose().y,
                scale: () => getOverviewPose().scale,
                duration: stop.pullEnd - (stop.holdEnd + 0.018),
                ease: "power2.inOut",
                force3D: true,
              },
              stop.holdEnd + 0.018
            );
          }
        });
      }, stageEl);

      let raf = 0;
      const ro = new ResizeObserver(() => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          applyFullSizeTiles();
          ScrollTrigger.refresh();
        });
      });
      ro.observe(stageEl);

      return () => {
        if (willChangeTimerRef.current) {
          clearTimeout(willChangeTimerRef.current);
        }
        cancelAnimationFrame(raf);
        ro.disconnect();
        cameraEl.style.willChange = "auto";
        broadcastFocus(false);
        ctx.revert();
      };
    });

    return () => mm.revert();
  }, [featuredProjects, gridSlots, isReducedMotion]);

  // Mobile (< 768px): Vertical card-to-fullscreen zoom
  useEffect(() => {
    if (isReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add("(max-width: 767px)", () => {
      const wrapEl = mobileWrapRef.current;
      if (!wrapEl) return;

      const ctx = gsap.context(() => {
        const cards = gsap.utils.toArray<HTMLElement>(".pz-mobile-card");
        cards.forEach((card) => {
          const media = card.querySelector<HTMLElement>(".pz-mobile-media");
          if (!media) return;

          gsap.fromTo(
            media,
            { clipPath: "inset(6% 8% 6% 8%)", scale: 0.94 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              scale: 1,
              ease: "power2.out",
              force3D: true,
              scrollTrigger: {
                trigger: card,
                start: "top 88%",
                end: "center 45%",
                scrub: 0.55,
              },
            }
          );
        });
      }, wrapEl);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [isReducedMotion]);

  // =========================================================================
  // REDUCED MOTION: Static readable layout (no pins, scrubs, or fly-ins)
  // =========================================================================
  if (isReducedMotion) {
    return (
      <section
        ref={setSectionRef}
        id="work"
        aria-label="Selected Projects"
        className="relative z-20 w-full bg-[#2A0D06] text-[#F3F2E9] border-t border-[#B83B0C]"
      >
        <div className="space-y-2">
          {featuredProjects.map((project, idx) => {
            const label = DISPLAY_TITLES[project.slug] ?? project.title;
            return (
              <article
                key={project.slug}
                className="relative w-full h-[90vh] overflow-hidden bg-[#1B0703]"
              >
                <Image
                  src={project.coverImage}
                  alt={label}
                  fill
                  sizes="100vw"
                  quality={90}
                  loading={idx === 0 ? "eager" : "lazy"}
                  className="object-cover object-top"
                />
                {/* Soft dark gradient on bottom 35% only */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[35%] bg-gradient-to-t from-[#0D0502]/92 via-[#0D0502]/55 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-[6vh] flex flex-col items-center text-center gap-4 px-5">
                  <h2
                    style={{ fontSize: "clamp(34px, 3.8vw, 60px)" }}
                    className="font-luckiest-guy tracking-[0.02em] leading-[1.05] text-[#F3F2E9] drop-shadow-[0_2px_12px_rgba(13,5,2,0.55)]"
                  >
                    {label}
                  </h2>
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/work/${project.slug}`}
                      className="px-6 py-2.5 rounded-full bg-[#F3F2E9] text-[#2A0D06] hover:bg-white font-luckiest-guy text-[15px] tracking-[0.03em] leading-none transition-colors"
                    >
                      Case study
                    </Link>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="px-6 py-2.5 rounded-full border border-[#F3F2E9]/75 text-[#F3F2E9] hover:bg-[#F3F2E9]/15 font-luckiest-guy text-[15px] tracking-[0.03em] leading-none transition-colors"
                      >
                        Live site
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <ProjectArchive projects={archiveProjects} />
      </section>
    );
  }

  return (
    <section
      ref={setSectionRef}
      id="work"
      aria-label="Selected Projects"
      className="relative z-20 w-full bg-[#2A0D06] text-[#F3F2E9] border-t border-[#B83B0C]"
    >
      {/* ================================================================= */}
      {/* DESKTOP (>= 768px): PINNED SINGLE-CAMERA ZOOM -> FULL 100vw×100vh */}
      {/* ================================================================= */}
      <div
        ref={desktopStageRef}
        className="hidden md:block relative w-full h-[100svh] overflow-hidden bg-[#2A0D06]"
      >
        {/* Single Shared Camera Wall — Full 100vw×100vh tiles scaled DOWN for overview */}
        <div
          ref={cameraRef}
          className="absolute top-0 left-0 z-10 grid origin-top-left"
        >
          {gridSlots.map((slot) => (
            <div key={slot.id} className="relative w-full h-full">
              <div
                ref={(el) => {
                  tileInnerRefs.current[slot.id] = el;
                }}
                className="relative w-full h-full overflow-hidden bg-[#1B0703]"
              >
                <Image
                  src={slot.project.coverImage}
                  alt={slot.project.title}
                  fill
                  sizes="100vw"
                  quality={90}
                  loading={slot.featuredIndex === 0 ? "eager" : "lazy"}
                  className="object-cover object-top select-none pointer-events-none"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Focused Full-Viewport Views (100vw × 100vh, soft gradient bottom 35% ONLY) */}
        {featuredProjects.map((project, idx) => {
          const isCurrent = activeProjectIdx === idx;
          const label = DISPLAY_TITLES[project.slug] ?? project.title;

          return (
            <div
              key={`focused-${project.slug}`}
              ref={(el) => {
                focusedViewRefs.current[idx] = el;
              }}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 z-20 overflow-hidden bg-[#1B0703] opacity-0 ${
                isCurrent ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              {/* Full-Bleed Screenshot — object-cover, object-position: top center */}
              <Image
                src={project.coverImage}
                alt={label}
                fill
                sizes="100vw"
                quality={90}
                loading={idx === 0 ? "eager" : "lazy"}
                className="object-cover object-top select-none"
              />

              {/* Soft Dark Gradient on Bottom 35% ONLY (zero dimming anywhere else) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[35%] bg-gradient-to-t from-[#0D0502]/92 via-[#0D0502]/55 to-transparent"
              />

              {/* Single Centered Block Near Bottom (6vh from edge) */}
              <div
                ref={(el) => {
                  focusedBlockRefs.current[idx] = el;
                }}
                className="absolute inset-x-0 bottom-[6vh] z-10 flex flex-col items-center text-center gap-4 px-6 opacity-0"
              >
                <h2
                  style={{ fontSize: "clamp(34px, 3.8vw, 60px)" }}
                  className="font-luckiest-guy tracking-[0.02em] leading-[1.05] text-[#F3F2E9] drop-shadow-[0_2px_12px_rgba(13,5,2,0.55)]"
                >
                  {label}
                </h2>

                <div className="flex items-center justify-center gap-3">
                  <Link
                    href={`/work/${project.slug}`}
                    tabIndex={isCurrent ? 0 : -1}
                    className="px-6 py-2.5 rounded-full bg-[#F3F2E9] text-[#2A0D06] hover:bg-white font-luckiest-guy text-[15px] tracking-[0.03em] leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3F2E9]"
                  >
                    Case study
                  </Link>

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      tabIndex={isCurrent ? 0 : -1}
                      className="px-6 py-2.5 rounded-full border border-[#F3F2E9]/75 bg-transparent text-[#F3F2E9] hover:bg-[#F3F2E9]/15 font-luckiest-guy text-[15px] tracking-[0.03em] leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3F2E9]"
                    >
                      Live site
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* MOBILE (< 768px): PINNED POSTER VIEW (TRANSFORM-ONLY SLIDE)       */}
      {/* ================================================================= */}
      <MobileProjectsPoster projects={featuredProjects} />

      {/* ================================================================= */}
      {/* CHAPTER 1: ARCHIVE (MORE PROJECTS — SKEW ROWS + CURSOR PREVIEW)   */}
      {/* ================================================================= */}
      <div className="border-t border-[#F3F2E9]/20">
        <ProjectArchive projects={archiveProjects} />
      </div>
    </section>
  );
});

export default SelectedProjectsZoom;
