"use client";

import { useRef, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { PERSONAL_DETAILS, PROJECTS } from "@/data/projectsData";
import { useSmoothScroll } from "@/components/motion/SmoothScrollProvider";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const WORDMARK = "KHALED AMR";
const NON_SPACE_LETTERS = 9; // K H A L E D A M R
const MAPPED_PROJECTS = PROJECTS.slice(0, NON_SPACE_LETTERS);

function RollingLink({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  const letters = label.split("");
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      aria-label={label}
      className="group inline-flex items-baseline font-inter-tight font-medium text-[clamp(1.7rem,3vw,2.6rem)] leading-[1.08] tracking-[-0.025em] text-[#F3F2E9] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B83B0C]"
    >
      {letters.map((ch, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className="relative inline-block overflow-hidden"
        >
          <span
            style={{ transitionDelay: `${idx * 22}ms` }}
            className="block transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full"
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
          <span
            style={{ transitionDelay: `${idx * 22}ms` }}
            className="absolute inset-0 block translate-y-full text-[#B83B0C] transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0"
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        </span>
      ))}
    </a>
  );
}

export default function CurtainFooter() {
  const isReducedMotion = usePrefersReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const router = useRouter();

  const footerRef = useRef<HTMLElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const measureTextRef = useRef<SVGTextElement>(null);
  const circleRef = useRef<SVGCircleElement>(null);
  const maskImageRef = useRef<SVGImageElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  // Smoothed SVG spotlight state (kept in refs for 60fps zero-re-render tracking)
  const targetRef = useRef({ x: 0, y: 0, r: 0, active: false });
  const curRef = useRef({ x: 0, y: 0, r: 0 });
  const lastInteractRef = useRef(0);
  const viewBoxRef = useRef({ x: 0, y: 0, w: 1200, h: 300 });

  const [useFixedCurtain, setUseFixedCurtain] = useState(true);
  const [footerHeight, setFooterHeight] = useState(640);
  const [alexandriaTime, setAlexandriaTime] = useState("");
  const [shouldLoadImages, setShouldLoadImages] = useState(false);
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [isLabelVisible, setIsLabelVisible] = useState(false);
  const [viewBoxStr, setViewBoxStr] = useState("0 0 1200 300");
  const [vbDims, setVbDims] = useState({ w: 1200, h: 300 });

  // Live local time in Alexandria (Africa/Cairo)
  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: "Africa/Cairo",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(new Date());
        setAlexandriaTime(formatted);
      } catch {
        setAlexandriaTime("");
      }
    };
    updateClock();
    const id = setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, []);

  // Measure footer height for curtain spacer & short-screen static fallback
  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const syncMetrics = () => {
      const h = el.getBoundingClientRect().height;
      setFooterHeight(h);
      const fitsViewport = h <= window.innerHeight - 2;
      setUseFixedCurtain(!isReducedMotion && fitsViewport);
    };

    syncMetrics();
    const ro = new ResizeObserver(syncMetrics);
    ro.observe(el);
    window.addEventListener("resize", syncMetrics);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", syncMetrics);
    };
  }, [isReducedMotion]);

  // Measure exact SVG text bounding box so full glyphs fit edge-to-edge with zero clipping
  useEffect(() => {
    const measure = () => {
      const textEl = measureTextRef.current;
      if (!textEl) return;
      try {
        const bb = textEl.getBBox();
        if (bb.width <= 0 || bb.height <= 0) return;
        const padX = bb.width * 0.008;
        const padTop = bb.height * 0.06;
        const padBottom = bb.height * 0.08; // Guarantee nothing cropped at bottom
        const vb = {
          x: bb.x - padX,
          y: bb.y - padTop,
          w: bb.width + padX * 2,
          h: bb.height + padTop + padBottom,
        };
        viewBoxRef.current = vb;
        setVbDims({ w: vb.w, h: vb.h });
        setViewBoxStr(
          `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`
        );
        // Initialize spotlight near center vertically
        if (curRef.current.y === 0) {
          curRef.current.x = vb.x + vb.w * 0.5;
          curRef.current.y = vb.y + vb.h * 0.5;
          targetRef.current.x = curRef.current.x;
          targetRef.current.y = curRef.current.y;
        }
      } catch {
        // ignore SVG bbox errors before layout
      }
    };

    measure();
    document.fonts?.ready?.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Lazy-load project screenshots only when footer approaches viewport
  useEffect(() => {
    const target = useFixedCurtain ? spacerRef.current : footerRef.current;
    if (!target) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoadImages(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px" }
    );
    io.observe(target);
    return () => io.disconnect();
  }, [useFixedCurtain]);

  // 60fps lagging radial-gradient spotlight circle + opposite image drift + 6s idle sweep
  // Paused automatically when offscreen to eliminate background CPU/battery drain
  useEffect(() => {
    if (isReducedMotion) return;

    const target = useFixedCurtain ? spacerRef.current : footerRef.current;
    if (!target) return;

    let rafId = 0;
    let isVisible = false;
    const startTime = performance.now();

    const step = (now: number) => {
      if (!isVisible) return;
      const vb = viewBoxRef.current;
      const idleElapsed = now - lastInteractRef.current;
      const tSec = (now - startTime) / 1000;

      // Soft ~22vw diameter circle -> radius ~11% of SVG width
      const fullRadius = vb.w * 0.115;

      // One slow idle sweep across the name every 6s when cursor isn't active
      const cycle = tSec % 6;
      const idleSweepOn = !targetRef.current.active && idleElapsed > 1600 && cycle < 2.8;

      if (idleSweepOn) {
        const norm = cycle / 2.8;
        targetRef.current.x = vb.x + vb.w * (0.04 + norm * 0.92);
        targetRef.current.y = vb.y + vb.h * 0.5;
        targetRef.current.r = fullRadius * Math.sin(norm * Math.PI);
        const mappedIdx = Math.min(
          MAPPED_PROJECTS.length - 1,
          Math.max(0, Math.floor(norm * MAPPED_PROJECTS.length))
        );
        setActiveProjectIdx((prev) => (prev === mappedIdx ? prev : mappedIdx));
      } else if (!targetRef.current.active) {
        targetRef.current.r = 0;
      }

      // Smooth lag lerp
      curRef.current.x += (targetRef.current.x - curRef.current.x) * 0.14;
      curRef.current.y += (targetRef.current.y - curRef.current.y) * 0.14;
      curRef.current.r += (targetRef.current.r - curRef.current.r) * 0.14;

      if (circleRef.current) {
        circleRef.current.setAttribute("cx", curRef.current.x.toFixed(1));
        circleRef.current.setAttribute("cy", curRef.current.y.toFixed(1));
        circleRef.current.setAttribute("r", Math.max(0, curRef.current.r).toFixed(1));
      }

      // Drift screenshot slightly opposite to cursor for tactile parallax
      if (maskImageRef.current) {
        const relX = (curRef.current.x - (vb.x + vb.w / 2)) / (vb.w / 2);
        const relY = (curRef.current.y - (vb.y + vb.h / 2)) / (vb.h / 2);
        const driftX = -relX * vb.w * 0.025;
        const driftY = -relY * vb.h * 0.06;
        maskImageRef.current.setAttribute(
          "transform",
          `translate(${driftX.toFixed(1)} ${driftY.toFixed(1)})`
        );
      }

      // Keep hovered project label positioned cleanly above the spotlight area
      if (labelRef.current && svgRef.current) {
        const pct = Math.max(
          8,
          Math.min(92, ((curRef.current.x - vb.x) / vb.w) * 100)
        );
        labelRef.current.style.left = `${pct.toFixed(2)}%`;
      }

      rafId = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const nowVisible = entries.some((e) => e.isIntersecting);
        if (nowVisible && !isVisible) {
          isVisible = true;
          rafId = requestAnimationFrame(step);
        } else if (!nowVisible && isVisible) {
          isVisible = false;
          cancelAnimationFrame(rafId);
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(target);

    return () => {
      isVisible = false;
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [isReducedMotion, useFixedCurtain]);

  const updatePointerFromClient = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const vb = viewBoxRef.current;
    const normX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const normY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

    targetRef.current.x = vb.x + normX * vb.w;
    targetRef.current.y = vb.y + normY * vb.h;
    targetRef.current.r = vb.w * 0.115;
    targetRef.current.active = true;
    lastInteractRef.current = performance.now();

    const mappedIdx = Math.min(
      MAPPED_PROJECTS.length - 1,
      Math.max(0, Math.floor(normX * MAPPED_PROJECTS.length))
    );
    setActiveProjectIdx(mappedIdx);
    setIsLabelVisible(true);
  };

  const handleLeave = () => {
    targetRef.current.active = false;
    targetRef.current.r = 0;
    lastInteractRef.current = performance.now();
    setIsLabelVisible(false);
  };

  const handleWordmarkClick = () => {
    const project = MAPPED_PROJECTS[activeProjectIdx];
    if (project) {
      router.push(`/work/${project.slug}`);
    }
  };

  const scrollToForm = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.getElementById("contact-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollToTop = () => {
    scrollTo(0, { duration: 1.4 });
  };

  const activeProject = MAPPED_PROJECTS[activeProjectIdx];

  return (
    <>
      {/* Spacer matching fixed footer height so the contact section lifts off it */}
      {useFixedCurtain && (
        <div
          ref={spacerRef}
          aria-hidden="true"
          style={{ height: `${footerHeight}px` }}
          className="relative z-0 w-full pointer-events-none bg-transparent"
        />
      )}

      <footer
        ref={footerRef}
        aria-label="Footer"
        className={`${
          useFixedCurtain ? "fixed inset-x-0 bottom-0 z-[var(--z-footer)]" : "relative z-[var(--z-page)]"
        } w-full bg-[#2A0D06] text-[#F3F2E9] pt-14 sm:pt-20 pb-4 sm:pb-6 flex flex-col justify-between overflow-hidden`}
      >
        {/* Top Calm Area: 3-column editorial layout */}
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 md:px-14 pb-10 sm:pb-14 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 items-start">
          {/* Left: Very large "Let's build something" linking to the form */}
          <div className="md:col-span-5">
            <a
              href="#contact-form"
              onClick={scrollToForm}
              className="group inline-block font-inter-tight font-semibold tracking-[-0.03em] leading-[1.02] text-[#F3F2E9] hover:text-[#B83B0C] transition-colors text-[clamp(2.2rem,4.5vw,4.1rem)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B83B0C]"
            >
              Let&apos;s build
              <br />
              something
            </a>
          </div>

          {/* Middle: Large GitHub, LinkedIn, X links with rolling letters */}
          <nav
            aria-label="Social links"
            className="md:col-span-4 flex flex-col items-start gap-2.5"
          >
            <RollingLink href={PERSONAL_DETAILS.github} label="GitHub" />
            <RollingLink href={PERSONAL_DETAILS.linkedin} label="LinkedIn" />
            <RollingLink href={PERSONAL_DETAILS.twitter} label="X" />
          </nav>

          {/* Right: Live Alexandria local time + Back to top */}
          <div className="md:col-span-3 flex flex-col items-start md:items-end justify-between gap-4 font-sans text-[16px]">
            <div className="md:text-right">
              <p className="text-[#F3F2E9]/70 text-[15px]">Alexandria, EG</p>
              <p className="text-[#F3F2E9] font-medium tabular-nums text-[18px]">
                {alexandriaTime || "--:--"}
              </p>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-2 text-[#F3F2E9] hover:text-[#B83B0C] transition-colors cursor-pointer font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B83B0C]"
            >
              <span>Back to top</span>
              <ArrowUp className="w-4 h-4 transition-transform group-hover:-translate-y-1" />
            </button>
          </div>
        </div>

        {/* One thin line of copyright */}
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 md:px-14 pb-3 border-t border-[#F3F2E9]/18 pt-4">
          <p className="font-sans text-[14px] text-[#F3F2E9]/70">
            © {new Date().getFullYear()} Khaled Amr
          </p>
        </div>

        {/* Full-width SVG wordmark with soft-edge spotlight screenshot mask */}
        <div
          onPointerMove={(e) => {
            if (!isReducedMotion) updatePointerFromClient(e.clientX, e.clientY);
          }}
          onPointerLeave={handleLeave}
          onTouchMove={(e) => {
            if (!isReducedMotion && e.touches[0]) {
              updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
            }
          }}
          onTouchEnd={handleLeave}
          onClick={handleWordmarkClick}
          className="relative w-full px-[2vw] pt-8 sm:pt-10 select-none cursor-pointer touch-pan-y"
        >
          {/* Floating clean 16px project name directly above hovered letter */}
          <div
            ref={labelRef}
            aria-hidden="true"
            className={`pointer-events-none absolute top-1 -translate-x-1/2 font-sans text-[16px] font-medium text-[#F3F2E9] whitespace-nowrap transition-opacity duration-200 ${
              isLabelVisible && activeProject ? "opacity-100" : "opacity-0"
            }`}
          >
            {activeProject?.title}
          </div>

          <svg
            ref={svgRef}
            viewBox={viewBoxStr}
            role="img"
            aria-label={`${WORDMARK} — click to open ${activeProject?.title ?? "project"} case study`}
            className="w-full h-auto block overflow-visible"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              {/* Soft-edged circular gradient for the spotlight */}
              <radialGradient id="ka-footer-soft-spot">
                <stop offset="0%" stopColor="white" stopOpacity="1" />
                <stop offset="68%" stopColor="white" stopOpacity="1" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </radialGradient>

              <mask id="ka-footer-spot-mask">
                <rect x="-1000" y="-1000" width="5000" height="3000" fill="black" />
                <circle
                  ref={circleRef}
                  cx="600"
                  cy="150"
                  r="0"
                  fill="url(#ka-footer-soft-spot)"
                />
              </mask>

              {/* Exact letter shapes mask */}
              <mask id="ka-footer-letter-mask">
                <rect x="-1000" y="-1000" width="5000" height="3000" fill="black" />
                <text
                  x="0"
                  y="240"
                  fill="white"
                  fontFamily="Higher, Impact, sans-serif"
                  fontSize="260"
                  letterSpacing="-4"
                >
                  {WORDMARK}
                </text>
              </mask>
            </defs>

            {/* Base Layer: Solid cream letters (never stretch, never leave box) */}
            <text
              ref={measureTextRef}
              x="0"
              y="240"
              fill="#F3F2E9"
              fontFamily="Higher, Impact, sans-serif"
              fontSize="260"
              letterSpacing="-4"
            >
              {WORDMARK}
            </text>

            {/* Overlay Layer: Lazy-loaded project screenshot revealed inside letters by soft spotlight */}
            {shouldLoadImages && activeProject && (
              <g mask="url(#ka-footer-letter-mask)">
                <g mask="url(#ka-footer-spot-mask)">
                  <image
                    ref={maskImageRef}
                    href={activeProject.coverImage}
                    x="-60"
                    y="-40"
                    width={vbDims.w + 120}
                    height={vbDims.h + 80}
                    preserveAspectRatio="xMidYMid slice"
                  />
                </g>
              </g>
            )}
          </svg>
        </div>
      </footer>
    </>
  );
}
