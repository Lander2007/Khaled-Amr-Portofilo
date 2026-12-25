"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Scene01Hero from "@/components/scenes/Scene01Hero";
import SelectedProjectsZoom from "@/components/scenes/SelectedProjectsZoom";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/**
 * Act 1 — Scroll-Driven Curtain Overlap (Hero → Selected Projects).
 * Keeps Scene01Hero sticky at z-10 while SelectedProjectsZoom rises cleanly
 * over it at z-20 with subtle depth recession and a dark overlay.
 */
export default function HeroProjectsTransition() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const heroInnerRef = useRef<HTMLDivElement>(null);
  const heroOverlayRef = useRef<HTMLDivElement>(null);
  const projectsCurtainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const heroInner = heroInnerRef.current;
    const heroOverlay = heroOverlayRef.current;
    const curtainEl = projectsCurtainRef.current;
    if (!heroInner || !heroOverlay || !curtainEl) return;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: curtainEl,
          start: "top bottom",
          end: "top top",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      tl.to(
        heroInner,
        {
          scale: 0.94,
          yPercent: -5,
          ease: "none",
          force3D: true,
        },
        0
      ).to(
        heroOverlay,
        {
          opacity: 0.45,
          ease: "none",
        },
        0
      );
    });

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <div className="relative w-full">
      {/* Sticky Hero Wrapper (z-10) */}
      <div className="sticky top-0 h-[100svh] z-10 overflow-hidden bg-[#1C1917]">
        <div
          ref={heroInnerRef}
          className="relative w-full h-full will-change-transform origin-center"
        >
          <Scene01Hero />
        </div>

        {/* Depth Dimming Overlay Scrubbed 0 → 0.45 As Curtain Rises */}
        <div
          ref={heroOverlayRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#1C1917] opacity-0 z-30 will-change-[opacity]"
        />
      </div>

      {/* Rising Projects Curtain (z-20) With Pinned 5-Column Portfolio Zoom */}
      <SelectedProjectsZoom ref={projectsCurtainRef} />
    </div>
  );
}
