import Navbar from "@/components/layout/Navbar";
import SectionIndicator from "@/components/layout/SectionIndicator";
import IntroLoader from "@/components/motion/IntroLoader";
import HeroProjectsTransition from "@/components/motion/HeroProjectsTransition";
import SceneBehindTheWork from "@/components/scenes/SceneBehindTheWork";
import SceneCapabilities from "@/components/scenes/SceneCapabilities";
import Scene05Contact from "@/components/scenes/Scene05Contact";
import CurtainFooter from "@/components/layout/CurtainFooter";

export default function HomePage() {
  return (
    <>
      <main className="relative z-[var(--z-page)] w-full min-h-screen bg-[#F3F2E9] text-[#541B0D]">
        {/* One-time session intro loader (skipped on repeat visit, deep links & reduced motion) */}
        <IntroLoader />

        {/* Persistent Minimal Menu Trigger & Slide-Over Index */}
        <Navbar />

        {/* Fixed Right-Side Section Progress Indicator (Top Line on Mobile) */}
        <SectionIndicator />

        {/* Hero (untouched) → Projects Zoom → Chapter 1: Archive */}
        <HeroProjectsTransition />

        {/* Chapter 2: Behind the Work (Shape Wipe + Word-Fill Statement + Stacked Panels) */}
        <SceneBehindTheWork />

        {/* Chapter 3: Capabilities (Pinned Horizontal Journey + Live Demos) */}
        <SceneCapabilities />

        {/* Chapter 4: Contact (Form & Channels — unchanged) */}
        <Scene05Contact />
      </main>

      {/* Fixed Curtain Footer revealed as the contact section lifts */}
      <CurtainFooter />
    </>
  );
}
