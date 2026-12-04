"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FilmmakerSection } from "@/components/sections/FilmmakerSection";
import { SelectedWorksSection } from "@/components/sections/SelectedWorksSection";
import { SchrodingerCaseStudySection } from "@/components/sections/SchrodingerCaseStudySection";
import { DesignBentoSection } from "@/components/sections/DesignBentoSection";
import { PhotographySheetSection } from "@/components/sections/PhotographySheetSection";
import { WriterMilestonesFooter } from "@/components/sections/WriterMilestonesFooter";
import { useLiveMediaItems } from "@/lib/media-items";

gsap.registerPlugin(ScrollTrigger);

/**
 * Full editorial portfolio sections driven by bold GSAP ScrollTrigger entrances:
 * - Masked line-by-line display headline reveals ([data-headline-mask])
 * - Horizontal rule draw animations ([data-divider-line])
 * - Staggered clip-path reveals ([data-clip-reveal])
 * - Clean block reveals ([data-scroll-reveal])
 * Synchronizes ScrollTrigger.refresh() once after async Supabase data settles.
 */
export function PortfolioSections() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { loaded } = useLiveMediaItems();

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // 1. Bold display headline slide-ups
      const headlineLines = gsap.utils.toArray<HTMLElement>("[data-headline-mask]");
      headlineLines.forEach((line, i) => {
        gsap.fromTo(
          line,
          { y: 70, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            delay: (i % 3) * 0.06,
            ease: "power3.out",
            immediateRender: false,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: line,
              start: "top 82%",
              once: true,
            },
          }
        );
      });

      // 2. Crimson accent divider lines drawing left-to-right
      const dividers = gsap.utils.toArray<HTMLElement>("[data-divider-line]");
      dividers.forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            transformOrigin: "left center",
            duration: 0.9,
            ease: "expo.out",
            immediateRender: false,
            clearProps: "transform",
            scrollTrigger: {
              trigger: rule,
              start: "top 82%",
              once: true,
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Staggered scale + lift entrances for cards & text blocks (static + async Supabase items)
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const pending = gsap.utils
        .toArray<HTMLElement>("[data-clip-reveal], [data-scroll-reveal]")
        .filter((el) => el.dataset.revealed !== "1");

      if (pending.length > 0) {
        ScrollTrigger.batch(pending, {
          start: "top 82%",
          once: true,
          onEnter: (batch) => {
            batch.forEach((el) => {
              (el as HTMLElement).dataset.revealed = "1";
            });
            gsap.fromTo(
              batch,
              { scale: 0.94, y: 40, opacity: 0 },
              {
                scale: 1,
                y: 0,
                opacity: 1,
                duration: 0.85,
                stagger: 0.08,
                ease: "power3.out",
                immediateRender: false,
                clearProps: "transform,opacity",
              }
            );
          },
        });
      }
    }, containerRef);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [loaded]);

  return (
    <div ref={containerRef} className="relative bg-[#080808]">
      <FilmmakerSection />
      <SelectedWorksSection />
      <SchrodingerCaseStudySection />
      <DesignBentoSection />
      <PhotographySheetSection />
      <WriterMilestonesFooter />
    </div>
  );
}
