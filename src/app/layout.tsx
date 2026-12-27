import type { Metadata } from "next";
import { Inter_Tight } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import SmoothScrollProvider from "@/components/motion/SmoothScrollProvider";
import PageTransitionProvider from "@/components/motion/PageTransitionProvider";
import DeveloperTerminal from "@/components/ui/DeveloperTerminal";

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter-tight",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://khaledamr.dev"),
  title: "Khaled Amr — FORM / SHIFT | Frontend Architecture & Creative Motion",
  description:
    "Personal portfolio of Khaled Amr. An interactive narrative built around typography and layout transformations, featuring CodeSystem SW, El3almia Leather, Chronos Engine, and bespoke frontend engineering.",
  keywords: [
    "Khaled Amr",
    "Frontend Engineer",
    "Creative Developer",
    "Motion Design",
    "GSAP",
    "Next.js",
    "React",
    "CodeSystem",
    "Alexandria Egypt",
  ],
  authors: [{ name: "Khaled Amr" }],
  creator: "Khaled Amr",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://khaledamr.dev",
    title: "Khaled Amr — FORM / SHIFT",
    description: "I make digital things move. Architecture, typography, and engineered motion.",
    siteName: "Khaled Amr Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Khaled Amr — FORM / SHIFT",
    description: "I make digital things move. Architecture, typography, and engineered motion.",
    creator: "@KhaledA33912144",
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.svg",
    apple: "/apple-icon",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={interTight.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <link
          rel="preload"
          href="/fonts/Higher.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/LuckiestGuy.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@500;600;700&family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600;700;800&family=Inter+Tight:wght@500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Luckiest+Guy&family=Manrope:wght@500;600;700;800&family=Montserrat:wght@500;600;700;800&family=Six+Caps&family=Space+Mono:wght@400;700&family=Syne:wght@500;700;800&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var nav=performance.getEntriesByType('navigation')[0];var isReload=nav&&nav.type==='reload';if(location.pathname!=='/'||(!isReload&&(sessionStorage.getItem('ka-intro-v5')==='1'||location.hash))){document.documentElement.setAttribute('data-intro-skip','true');}}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen bg-[#F3F2E9] text-[#541B0D] antialiased selection:bg-[#B83B0C] selection:text-[#F3F2E9]">
        <ThemeProvider>
          <SmoothScrollProvider>
            <PageTransitionProvider>
              {children}
              <DeveloperTerminal />
            </PageTransitionProvider>
          </SmoothScrollProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
