"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ApertureLogo } from "@/components/ApertureLogo";
import { ClothCanvas } from "@/components/ClothCanvas";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { CYCLING_WORDS, MARQUEE_ITEMS, NAV_ITEMS } from "@/lib/portfolio-data";

interface HeroProps {
  revealActive?: boolean;
}

const GRID_COLS = [25, 50, 75];
const GRID_ROWS = [33.3333, 66.6667];

const ATMOSPHERIC_STILLS = [
  "/portfolio/stills/still-02-dusk.jpg",
  "/portfolio/stills/still-04-golden.jpg",
  "/portfolio/stills/still-07-boat.jpg",
];

/**
 * Clean, high-contrast Hero stage with subtle crossfading darkroom still backdrop,
 * 1px architectural gridlines, kinetic display typography, and interactive Three.js
 * Cloth / Silk Sheet centerpiece.
 */
export function Hero({ revealActive = true }: HeroProps) {
  const { scrollTo } = useSmoothScroll();
  const wordSlotRef = useRef<HTMLSpanElement | null>(null);
  const headlineGroupRef = useRef<HTMLDivElement | null>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  const [bgIndex, setBgIndex] = useState(0);

  // Entrance stagger once Preloader horizontal split wipe starts
  useEffect(() => {
    if (!revealActive || !headlineGroupRef.current) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const nodes = headlineGroupRef.current.querySelectorAll("[data-hero-reveal]");
    gsap.fromTo(
      nodes,
      { y: 28, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.08,
        ease: "expo.out",
        delay: 0.12,
      }
    );
  }, [revealActive]);

  // Kinetic cycling final word: REALITY / PERCEPTION / MEMORY
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const interval = setInterval(() => {
      if (!wordSlotRef.current || prefersReduced) {
        setWordIndex((prev) => (prev + 1) % CYCLING_WORDS.length);
        return;
      }

      gsap.to(wordSlotRef.current, {
        yPercent: -110,
        opacity: 0,
        duration: 0.34,
        ease: "expo.in",
        onComplete: () => {
          setWordIndex((prev) => (prev + 1) % CYCLING_WORDS.length);
          if (wordSlotRef.current) {
            gsap.fromTo(
              wordSlotRef.current,
              { yPercent: 110, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.52,
                ease: "expo.out",
              }
            );
          }
        },
      });
    }, 2600);

    return () => clearInterval(interval);
  }, []);

  // Slow atmospheric still crossfade in background
  useEffect(() => {
    const interval = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % ATMOSPHERIC_STILLS.length);
    }, 5500);
    return () => clearInterval(interval);
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    scrollTo(href);
  };

  return (
    <section
      id="top"
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-x-clip bg-[#080808] text-[#F3ECD2]"
    >
      {/* Subtle Crossfading Full-Bleed Atmospheric Stills Behind Dark Vignette */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {ATMOSPHERIC_STILLS.map((src, idx) => (
          <div
            key={src}
            className={`absolute inset-0 transition-opacity duration-[2200ms] ease-in-out ${
              idx === bgIndex ? "opacity-25" : "opacity-0"
            }`}
          >
            <Image
              src={src}
              alt=""
              fill
              priority={idx === 0}
              sizes="100vw"
              className="object-cover object-center blur-[1px] saturate-75"
            />
          </div>
        ))}

        {/* Deep Dark Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 65% 45%, rgba(8,8,8,0.45) 0%, rgba(8,8,8,0.92) 72%, #080808 100%)",
          }}
        />

        {/* Architectural 1px 4x3 Grid & Crosshairs */}
        {GRID_COLS.map((x) => (
          <div
            key={`hero-v-${x}`}
            className="absolute bottom-0 top-0 w-px bg-white/[0.08]"
            style={{ left: `${x}%` }}
          />
        ))}
        {GRID_ROWS.map((y) => (
          <div
            key={`hero-h-${y}`}
            className="absolute left-0 right-0 h-px bg-white/[0.08]"
            style={{ top: `${y}%` }}
          />
        ))}
        {GRID_ROWS.map((y) =>
          GRID_COLS.map((x) => (
            <span
              key={`hero-x-${x}-${y}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 font-mono text-xs leading-none text-[#F3ECD2]/45"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              +
            </span>
          ))
        )}
      </div>

      {/* Top Minimal Navigation Bar */}
      <header className="relative z-30 border-b border-white/[0.08] bg-[#080808]/80 backdrop-blur-md">
        <nav
          aria-label="Primary Navigation"
          className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-3.5 sm:px-8 lg:px-12"
        >
          <a
            href="#top"
            onClick={(e) => handleNavClick(e, "#top")}
            data-cursor="EXPLORE"
            className="group flex items-center gap-3 focus:outline-none"
          >
            <ApertureLogo
              size={36}
              className="text-[#F3ECD2] transition-transform duration-500 group-hover:rotate-45"
            />
            <div className="flex flex-col leading-none">
              <span className="font-mono text-[11px] font-semibold tracking-[0.26em] text-[#F3ECD2]">
                NISHCHAL G R
              </span>
              <span className="mt-1 font-mono text-[9px] tracking-[0.28em] text-[#F3ECD2]/45">
                {"DIRECTOR // REEL 26"}
              </span>
            </div>
          </a>

          <ul className="hidden items-center gap-4 md:flex lg:gap-7 xl:gap-9">
            {NAV_ITEMS.map((item) => (
              <li key={item.index} className="shrink-0">
                <a
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  data-cursor="EXPLORE"
                  className="group inline-flex items-baseline gap-1.5 whitespace-nowrap font-mono text-[10px] tracking-[0.16em] text-[#F3ECD2]/75 transition-colors hover:text-[#F3ECD2] lg:text-[11px] lg:tracking-[0.2em]"
                >
                  <span className="text-[#D92323] transition-transform duration-200 group-hover:-translate-y-0.5">
                    {item.index}
                  </span>
                  <span className="relative py-1">
                    {item.label}
                    <span className="absolute bottom-0 left-0 h-px w-0 bg-[#D92323] transition-all duration-300 group-hover:w-full" />
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex items-center gap-2 border border-white/[0.12] px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2] md:hidden"
          >
            <span>{mobileMenuOpen ? "CLOSE" : "INDEX"}</span>
            {mobileMenuOpen ? <X size={14} /> : <Menu size={14} />}
          </button>
        </nav>

        {mobileMenuOpen && (
          <div className="border-t border-white/[0.08] bg-[#080808] px-5 py-4 md:hidden">
            <ul className="grid grid-cols-2 gap-3">
              {NAV_ITEMS.map((item) => (
                <li key={item.index}>
                  <a
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className="flex items-center gap-2 border border-white/[0.08] px-3 py-2 font-mono text-[11px] tracking-[0.18em] text-[#F3ECD2]"
                  >
                    <span className="text-[#D92323]">{item.index}</span>
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>

      {/* Main Hero Grid Stage */}
      <div className="relative z-20 mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-8 px-5 py-8 sm:px-8 lg:grid-cols-12 lg:gap-6 lg:px-10 xl:px-12 xl:py-10">
        {/* Left: Bold Kinetic Display Typography */}
        <div
          ref={headlineGroupRef}
          className="flex min-w-0 flex-col items-start justify-center lg:col-span-6 xl:col-span-7"
        >
          <div
            data-hero-reveal
            className="mb-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 border border-white/[0.12] bg-[#080808]/85 px-3 py-1.5 font-mono text-[10px] tracking-[0.22em] text-[#F3ECD2]/85 uppercase sm:text-[11px]"
          >
            <span className="inline-block h-1.5 w-1.5 bg-[#D92323]" />
            <span>FILMMAKER</span>
            <span className="text-[#D92323]">/</span>
            <span>DIRECTOR</span>
            <span className="text-[#D92323]">/</span>
            <span>SCREENWRITER</span>
          </div>

          <h1
            data-hero-reveal
            className="font-display text-[clamp(3.2rem,6.5vw,6.8rem)] leading-[0.86] tracking-[0.015em] text-[#F3ECD2] uppercase"
          >
            NISHCHAL
            <br />
            GOWDA R
          </h1>

          {/* Kinetic Thesis + Cycling Word */}
          <div
            data-hero-reveal
            className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 font-display text-[clamp(1.25rem,2.4vw,2.25rem)] leading-[0.98] tracking-[0.02em] uppercase"
          >
            <span className="text-[#F3ECD2]/75">CINEMA SHAPING</span>
            <span className="relative inline-flex h-[1.02em] items-baseline overflow-hidden border-b-2 border-[#D92323] pr-1">
              <span
                ref={wordSlotRef}
                className="inline-block text-[#D92323]"
                style={{ willChange: "transform, opacity" }}
              >
                {CYCLING_WORDS[wordIndex]}
              </span>
            </span>
          </div>

          <p
            data-hero-reveal
            className="mt-5 max-w-xl font-sans text-[clamp(1rem,1.4vw,1.18rem)] leading-relaxed text-[#F3ECD2]/75"
          >
            Drawn to stories that blur the line between reality and perception —
            building tension, ambiguity, and meaning inside the frame.
          </p>

          <div
            data-hero-reveal
            className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4"
          >
            <a
              href="#works"
              onClick={(e) => handleNavClick(e, "#works")}
              data-cursor="EXPLORE"
              className="group inline-flex shrink-0 items-center gap-3 border border-[#F3ECD2] bg-[#F3ECD2] px-5 py-3 font-mono text-xs font-semibold tracking-[0.2em] text-[#080808] uppercase transition-colors hover:border-[#D92323] hover:bg-[#D92323] hover:text-[#F3ECD2]"
            >
              <span>{"02 // SELECTED WORKS"}</span>
              <ArrowUpRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>

            <div className="flex shrink-0 items-center gap-3 border border-white/[0.1] bg-[#080808]/80 px-4 py-3 font-mono text-[11px] tracking-[0.18em] text-[#F3ECD2]/65">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#D92323]" />
              <span>TC 00:00:24:00</span>
              <span className="text-white/20">|</span>
              <span>BENGALURU</span>
            </div>
          </div>
        </div>

        {/* Right: Interactive 3D Cloth / Silk Sheet Simulation */}
        <div className="flex min-w-0 flex-col items-center justify-center overflow-visible lg:col-span-6 xl:col-span-5">
          <ClothCanvas />
        </div>
      </div>

      {/* Bottom Infinite Horizontal Filmstrip Marquee */}
      <div className="relative z-30 border-t border-white/[0.08] bg-[#080808]/95">
        <div className="film-sprockets h-2 w-full border-b border-white/[0.06]" />
        <div className="overflow-hidden py-2.5">
          <div className="animate-film-marquee flex w-max items-center whitespace-nowrap">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center">
                {MARQUEE_ITEMS.map((entry, idx) => (
                  <div
                    key={`${dup}-${idx}`}
                    className="flex items-center gap-6 px-4 font-mono text-[11px] tracking-[0.26em] text-[#F3ECD2]/80 uppercase"
                  >
                    <span className="inline-block h-1.5 w-1.5 bg-[#D92323]" />
                    <span>{entry}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="film-sprockets h-2 w-full border-t border-white/[0.06]" />
      </div>
    </section>
  );
}
