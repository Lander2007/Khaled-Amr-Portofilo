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
import { useSmoothScroll } from "@/components/motion/SmoothScrollProvider";
import ProjectArchive from "@/components/scenes/ProjectArchive";
import MobileProjectsPoster from "@/components/scenes/MobileProjectsPoster";

const FEATURED_SLUGS = [
  "codesystem",
  "retone",
  "el3almia-leather",
  "portal",
  "monolith",
] as const;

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

const FEATURED_COORDS: Array<{ col: number; row: number }> = [
  { col: 2, row: 1 }, // 01 Code Systems — dead center
  { col: 1, row: 0 }, // 02 Retone — upper inner left
  { col: 3, row: 2 }, // 03 El Almia Leather — lower inner right
  { col: 0, row: 2 }, // 04 Portal — lower far left
  { col: 4, row: 0 }, // 05 Monolith — upper far right
];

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

interface CameraLayout {
  tileW: number;
  tileH: number;
  gridW: number;
  gridH: number;
  overviewScale: number;
  overviewX: number;
  overviewY: number;
}

interface CameraPose {
  x: number;
  y: number;
  scale: number;
}

function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

// Single shared camera math for BOTH scroll and click (zero per-frame layout reads)
function computeCameraPose(
  slot: { col: number; row: number },
  progress: number,
  layout: CameraLayout,
  fromPose?: CameraPose
): CameraPose {
  const t = Math.max(0, Math.min(1, progress));
  const startX = fromPose ? fromPose.x : layout.overviewX;
  const startY = fromPose ? fromPose.y : layout.overviewY;
  const startScale = fromPose ? fromPose.scale : layout.overviewScale;
  const endX = -slot.col * (layout.tileW + TILE_GAP_PX);
  const endY = -slot.row * (layout.tileH + TILE_GAP_PX);

  return {
    x: startX + (endX - startX) * t,
    y: startY + (endY - startY) * t,
    scale: startScale + (1 - startScale) * t,
  };
}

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
  const { lenis } = useSmoothScroll();

  const sectionRef = useRef<HTMLElement | null>(null);
  const desktopStageRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const tileInnerRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const focusedViewRefs = useRef<(HTMLDivElement | null)[]>([]);
  const focusedBlockRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileWrapRef = useRef<HTMLDivElement>(null);
  const manualOverlayRef = useRef<HTMLDivElement>(null);

  const willChangeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFocusBroadcastRef = useRef(false);
  const lastActiveIdxRef = useRef(-1);

  const cachedLayoutRef = useRef<CameraLayout | null>(null);
  const currentPoseRef = useRef<CameraPose>({ x: 0, y: 0, scale: 1 });
  const scrollProgressRef = useRef(0);
  const mainTriggerRef = useRef<ScrollTrigger | null>(null);
  const renderScrollStateRef = useRef<((p: number) => void) | null>(null);

  const manualActiveRef = useRef(false);
  const isClosingRef = useRef(false);
  const isAligningRef = useRef(false);
  const savedPoseRef = useRef<CameraPose | null>(null);
  const savedScrollYRef = useRef(0);
  const clickTweenRef = useRef<gsap.core.Tween | null>(null);

  const [activeProjectIdx, setActiveProjectIdx] = useState(-1);
  const [manualSlot, setManualSlot] = useState<GridSlot | null>(null);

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

  const applyCameraPose = useCallback((pose: CameraPose) => {
    const cameraEl = cameraRef.current;
    if (!cameraEl) return;
    currentPoseRef.current = pose;
    gsap.set(cameraEl, {
      x: pose.x,
      y: pose.y,
      scale: pose.scale,
      transformOrigin: "0 0",
      force3D: true,
    });
  }, []);

  const releaseScrollLock = useCallback(() => {
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
    const targetY = savedScrollYRef.current;
    window.scrollTo({ top: targetY, behavior: "auto" });
    if (lenis) {
      lenis.scrollTo(targetY, { immediate: true });
      lenis.start();
    }
  }, [lenis]);

  const closeManualFocus = useCallback(() => {
    if (!manualActiveRef.current || isClosingRef.current) return;
    isClosingRef.current = true;

    const layout = cachedLayoutRef.current;
    const saved = savedPoseRef.current;
    const slot = manualSlot;

    // Immediately hide sharp overlay BEFORE zooming back out
    if (manualOverlayRef.current) {
      gsap.set(manualOverlayRef.current, { autoAlpha: 0 });
    }

    const finalize = () => {
      clickTweenRef.current?.kill();
      clickTweenRef.current = null;
      isAligningRef.current = false;
      releaseScrollLock();
      manualActiveRef.current = false;
      isClosingRef.current = false;
      savedPoseRef.current = null;
      setManualSlot(null);
      emitMenuFocusState(false);
      // Hand camera straight back to the scroll renderer (no dead tweens)
      renderScrollStateRef.current?.(scrollProgressRef.current);
    };

    if (layout && saved && slot) {
      clickTweenRef.current?.kill();
      const proxy = { t: 1 };
      clickTweenRef.current = gsap.to(proxy, {
        t: 0,
        duration: 0.65,
        ease: "power3.inOut",
        onUpdate: () => {
          applyCameraPose(computeCameraPose(slot, proxy.t, layout, saved));
        },
        onComplete: finalize,
      });
    } else {
      finalize();
    }
  }, [manualSlot, applyCameraPose, releaseScrollLock]);

  // Clicking ANY of the 15 visible tiles (opacity >= 0.9) zooms the same camera into it
  const openManualFocus = useCallback(
    (slot: GridSlot) => {
      const layout = cachedLayoutRef.current;
      if (!layout || manualActiveRef.current || lastActiveIdxRef.current >= 0) {
        return;
      }

      const inner = tileInnerRefs.current[slot.id];
      if (inner) {
        const opacity = parseFloat(window.getComputedStyle(inner).opacity);
        if (Number.isFinite(opacity) && opacity < 0.9) return;
      }

      // Check if the stage is partly offscreen (coming in from Hero or leaving into More projects).
      // Clamp to the nearest pinned scroll position inside [st.start, st.end - 1].
      const currentY = window.scrollY;
      const st = mainTriggerRef.current;
      const stageRect = desktopStageRef.current?.getBoundingClientRect();
      const clampedY = st
        ? Math.max(st.start, Math.min(st.end - 1, currentY))
        : currentY;
      const needsAlign =
        Boolean(st) &&
        (Math.abs(currentY - clampedY) > 1 ||
          (stageRect !== undefined && Math.abs(stageRect.top) > 1));

      // Save aligned scroll position so closing stays aligned cleanly (no jump back)
      savedScrollYRef.current = clampedY;
      if (st) {
        const span = Math.max(1, st.end - st.start);
        scrollProgressRef.current = Math.max(
          0,
          Math.min(1, (clampedY - st.start) / span)
        );
      }

      const fromPose: CameraPose = { ...currentPoseRef.current };
      savedPoseRef.current = fromPose;

      manualActiveRef.current = true;
      isClosingRef.current = false;
      setManualSlot(slot);
      emitMenuFocusState(true);

      // Ensure scroll overlays are hidden during manual zoom
      focusedViewRefs.current.forEach((v) => {
        if (v) gsap.set(v, { autoAlpha: 0 });
      });
      focusedBlockRefs.current.forEach((b) => {
        if (b) gsap.set(b, { autoAlpha: 0, y: 16 });
      });

      const lockScrollNow = () => {
        lenis?.stop();
        document.body.style.overflow = "hidden";
        document.documentElement.style.overflow = "hidden";
      };

      if (needsAlign) {
        if (lenis) {
          isAligningRef.current = true;
          lenis.scrollTo(clampedY, {
            duration: 0.9,
            easing: easeInOutCubic,
            lock: true,
            force: true,
            onComplete: () => {
              isAligningRef.current = false;
              if (manualActiveRef.current && !isClosingRef.current) {
                lockScrollNow();
              }
            },
          });
        } else {
          window.scrollTo({ top: clampedY, behavior: "auto" });
          lockScrollNow();
        }
      } else {
        lockScrollNow();
      }

      // Tween plain progress proxy (never gsap.killTweensOf(cameraEl)) using aligned stage coordinates
      clickTweenRef.current?.kill();
      const proxy = { t: 0 };
      clickTweenRef.current = gsap.to(proxy, {
        t: 1,
        duration: 0.9,
        ease: "power3.inOut",
        onUpdate: () => {
          applyCameraPose(computeCameraPose(slot, proxy.t, layout, fromPose));
          if (manualOverlayRef.current && !isClosingRef.current) {
            gsap.set(manualOverlayRef.current, {
              autoAlpha: proxy.t >= 0.995 ? 1 : 0,
            });
          }
        },
        onComplete: () => {
          applyCameraPose(computeCameraPose(slot, 1, layout, fromPose));
          if (manualOverlayRef.current && !isClosingRef.current) {
            gsap.set(manualOverlayRef.current, { autoAlpha: 1 });
          }
        },
      });
    },
    [lenis, applyCameraPose]
  );

  // Swallow wheel/touch/scroll-key momentum while focused; first scroll intent triggers smooth zoom-out
  useEffect(() => {
    if (!manualSlot) return;

    const SCROLL_KEYS = new Set([
      "ArrowDown",
      "ArrowUp",
      "PageDown",
      "PageUp",
      "Home",
      "End",
      " ",
    ]);

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isAligningRef.current && !isClosingRef.current) closeManualFocus();
    };
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isAligningRef.current && !isClosingRef.current) closeManualFocus();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeManualFocus();
      } else if (SCROLL_KEYS.has(e.key)) {
        e.preventDefault();
        if (!isAligningRef.current && !isClosingRef.current) closeManualFocus();
      }
    };
    const onResize = () => {
      if (!isClosingRef.current) closeManualFocus();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [manualSlot, closeManualFocus]);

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

  useEffect(() => {
    return () => {
      emitMenuFocusState(false);
    };
  }, []);

  // Desktop single-camera pinned scrubbed timeline (>= 768px)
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

      const setActiveIdxSafe = (idx: number) => {
        if (idx !== lastActiveIdxRef.current) {
          lastActiveIdxRef.current = idx;
          setActiveProjectIdx(idx);
        }
      };

      // Cache layout strictly on mount / resize / refreshInit (zero per-frame layout reads)
      const computeAndCacheLayout = (): CameraLayout => {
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

        const layout: CameraLayout = {
          tileW,
          tileH,
          gridW,
          gridH,
          overviewScale,
          overviewX,
          overviewY,
        };
        cachedLayoutRef.current = layout;
        return layout;
      };

      const applyFullSizeTiles = () => {
        const { tileW, tileH, gridW, gridH } = computeAndCacheLayout();
        cameraEl.style.width = `${gridW}px`;
        cameraEl.style.height = `${gridH}px`;
        cameraEl.style.gap = `${TILE_GAP_PX}px`;
        cameraEl.style.gridTemplateColumns = `repeat(5, ${tileW}px)`;
        cameraEl.style.gridTemplateRows = `repeat(3, ${tileH}px)`;
      };

      const ensureTilesSettled = () => {
        gridSlots.forEach((slot) => {
          const inner = tileInnerRefs.current[slot.id];
          if (inner) {
            gsap.set(inner, { xPercent: 0, yPercent: 0, scale: 1, opacity: 1 });
          }
        });
      };

      // Single scroll renderer — drives the exact same computeCameraPose without killable tweens on cameraEl
      const renderScrollState = (p: number) => {
        scrollProgressRef.current = p;
        if (manualActiveRef.current) return;

        const layout = cachedLayoutRef.current;
        if (!layout) return;

        let cameraPose: CameraPose = {
          x: layout.overviewX,
          y: layout.overviewY,
          scale: layout.overviewScale,
        };
        let focused = -1;

        for (let i = 0; i < PROJECT_COUNT; i++) {
          const stop = FOCUS_STOPS[i];
          const coord = FEATURED_COORDS[i];
          const isLast = i === PROJECT_COUNT - 1;
          const view = focusedViewRefs.current[i];
          const block = focusedBlockRefs.current[i];

          let zoom = 0;
          let inHold = false;
          let blockAlpha = 0;
          let blockY = 16;

          if (p >= stop.diveStart && p < stop.holdStart) {
            const raw = (p - stop.diveStart) / (stop.holdStart - stop.diveStart);
            zoom = easeInOutQuad(raw);
            cameraPose = computeCameraPose(coord, zoom, layout);
          } else if (p >= stop.holdStart && p <= stop.holdEnd) {
            zoom = 1;
            inHold = true;
            focused = i;
            cameraPose = computeCameraPose(coord, 1, layout);

            const holdSpan = Math.max(0.001, stop.holdEnd - stop.holdStart);
            const holdLocal = (p - stop.holdStart) / holdSpan;
            if (holdLocal < 0.14) {
              const t = Math.min(1, holdLocal / 0.14);
              blockAlpha = t;
              blockY = (1 - t) * 16;
            } else if (!isLast && holdLocal > 0.84) {
              const t = Math.min(1, (1 - holdLocal) / 0.16);
              blockAlpha = t;
              blockY = (1 - t) * 12;
            } else {
              blockAlpha = 1;
              blockY = 0;
            }
          } else if (!isLast && p > stop.holdEnd && p <= stop.pullEnd) {
            const raw = 1 - (p - stop.holdEnd) / (stop.pullEnd - stop.holdEnd);
            zoom = easeInOutQuad(raw);
            cameraPose = computeCameraPose(coord, zoom, layout);
          }

          if (view) {
            gsap.set(view, { autoAlpha: inHold && zoom >= 0.995 ? 1 : 0 });
          }
          if (block) {
            gsap.set(block, { autoAlpha: blockAlpha, y: blockY });
          }
        }

        applyCameraPose(cameraPose);
        setActiveIdxSafe(focused);
        broadcastFocus(focused >= 0);
      };

      applyFullSizeTiles();
      renderScrollStateRef.current = renderScrollState;

      const ctx = gsap.context(() => {
        if (cachedLayoutRef.current) {
          applyCameraPose(computeCameraPose(FEATURED_COORDS[0], 0, cachedLayoutRef.current));
        }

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
            onRefresh: (self) => {
              renderScrollState(self.progress);
            },
            onLeave: () => {
              setCameraWillChange(false);
              setActiveIdxSafe(-1);
              broadcastFocus(false);
              ensureTilesSettled();
            },
            onLeaveBack: () => {
              setCameraWillChange(false);
              setActiveIdxSafe(-1);
              broadcastFocus(false);
            },
            onUpdate: (self) => {
              setCameraWillChange(true);
              renderScrollState(self.progress);
            },
          },
        });
        mainTriggerRef.current = tl.scrollTrigger ?? null;

        tl.to({}, { duration: 1 }, 0);

        // Phase 0 (0 -> 0.105): Staggered fly-in guaranteed settled BEFORE ASSEMBLY_END (0.14)
        gridSlots.forEach((slot, idx) => {
          const inner = tileInnerRefs.current[slot.id];
          if (!inner) return;
          const distFromCenter = Math.hypot(slot.col - 2, slot.row - 1);
          const staggerDelay = Math.min(
            0.055,
            distFromCenter * 0.013 + (idx % 3) * 0.002
          );

          tl.to(
            inner,
            {
              xPercent: 0,
              yPercent: 0,
              scale: 1,
              opacity: 1,
              duration: 0.05,
              ease: "power3.out",
              force3D: true,
            },
            staggerDelay
          );
        });
      }, stageEl);

      let raf = 0;
      const ro = new ResizeObserver(() => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          applyFullSizeTiles();
          renderScrollState(scrollProgressRef.current);
          ScrollTrigger.refresh();
        });
      });
      ro.observe(stageEl);

      return () => {
        mainTriggerRef.current = null;
        clickTweenRef.current?.kill();
        renderScrollStateRef.current = null;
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
  }, [featuredProjects, gridSlots, isReducedMotion, applyCameraPose]);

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

  // Reduced Motion: Static readable layout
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
      {/* DESKTOP (>= 768px): PINNED SINGLE-CAMERA ZOOM -> FULL 100vw×100vh */}
      <div
        ref={desktopStageRef}
        className="hidden md:block relative w-full h-[100svh] overflow-hidden bg-[#2A0D06]"
      >
        {/* Single Shared Camera Wall — ALL 15 tiles are <button> elements (zero href / window.open) */}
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
                <button
                  type="button"
                  onClick={() => openManualFocus(slot)}
                  tabIndex={activeProjectIdx < 0 && !manualSlot ? 0 : -1}
                  aria-label={`View ${slot.project.title}`}
                  className={`relative block w-full h-full focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-[#F3F2E9] ${
                    activeProjectIdx < 0 && !manualSlot
                      ? "cursor-pointer pointer-events-auto"
                      : "cursor-default pointer-events-none"
                  }`}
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
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Manual Clicked Project Focused View (ALL 15 projects, shown ONLY once camera reaches scale 1) */}
        {manualSlot && (
          <div
            ref={manualOverlayRef}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeManualFocus();
            }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-[#2A0D06]/92 p-6 lg:p-10 opacity-0"
          >
            <button
              type="button"
              onClick={closeManualFocus}
              aria-label="Close project preview"
              className="absolute top-6 right-8 z-20 px-4 py-2 rounded-full border border-[#F3F2E9]/70 bg-[#2A0D06] text-[#F3F2E9] hover:bg-[#F3F2E9] hover:text-[#2A0D06] font-sans text-[14px] font-semibold cursor-pointer transition-colors"
            >
              Close
            </button>

            <div className="relative w-full h-full max-w-[1600px] overflow-hidden bg-[#1B0703]">
              <Image
                src={manualSlot.project.coverImage}
                alt={DISPLAY_TITLES[manualSlot.project.slug] ?? manualSlot.project.title}
                fill
                sizes="100vw"
                quality={90}
                className="object-cover object-top select-none"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[35%] bg-gradient-to-t from-[#0D0502]/92 via-[#0D0502]/55 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-[6vh] z-10 flex flex-col items-center text-center gap-4 px-6">
                <h2
                  style={{ fontSize: "clamp(34px, 3.8vw, 60px)" }}
                  className="font-luckiest-guy tracking-[0.02em] leading-[1.05] text-[#F3F2E9] drop-shadow-[0_2px_12px_rgba(13,5,2,0.55)]"
                >
                  {DISPLAY_TITLES[manualSlot.project.slug] ?? manualSlot.project.title}
                </h2>
                <div className="flex items-center justify-center gap-3">
                  <Link
                    href={`/work/${manualSlot.project.slug}`}
                    className="px-6 py-2.5 rounded-full bg-[#F3F2E9] text-[#2A0D06] hover:bg-white font-luckiest-guy text-[15px] tracking-[0.03em] leading-none transition-colors"
                  >
                    Case study
                  </Link>
                  {manualSlot.project.liveUrl && (
                    <a
                      href={manualSlot.project.liveUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="px-6 py-2.5 rounded-full border border-[#F3F2E9]/75 bg-transparent text-[#F3F2E9] hover:bg-[#F3F2E9]/15 font-luckiest-guy text-[15px] tracking-[0.03em] leading-none transition-colors"
                    >
                      Live site
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Scroll-Driven Focused Full-Viewport Views (load full-size eagerly ONLY for focused & next project) */}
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
              <Image
                src={project.coverImage}
                alt={label}
                fill
                sizes="100vw"
                quality={90}
                loading={idx <= Math.max(0, activeProjectIdx + 1) ? "eager" : "lazy"}
                className="object-cover object-top select-none"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[35%] bg-gradient-to-t from-[#0D0502]/92 via-[#0D0502]/55 to-transparent"
              />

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

      {/* MOBILE (< 768px): PINNED POSTER VIEW */}
      <MobileProjectsPoster projects={featuredProjects} />

      {/* CHAPTER 1: ARCHIVE (MORE PROJECTS — strictly below pinned stage) */}
      <div className="relative z-20 bg-[#2A0D06] border-t border-[#F3F2E9]/20">
        <ProjectArchive projects={archiveProjects} />
      </div>
    </section>
  );
});

export default SelectedProjectsZoom;
