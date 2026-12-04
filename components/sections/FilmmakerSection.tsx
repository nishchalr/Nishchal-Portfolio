"use client";

import React from "react";
import Image from "next/image";
import { FILMMAKER_PROFILE } from "@/lib/portfolio-data";

/**
 * 01 / THE FILMMAKER — Split editorial layout with portrait frame,
 * director's philosophy, active post-production status, and DSU credentials.
 */
export function FilmmakerSection() {
  return (
    <section
      id="filmmaker"
      className="relative border-b border-white/[0.08] bg-[#080808] text-[#F3ECD2]"
    >
      <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 pb-5">
          <span className="font-mono text-xs tracking-[0.28em] text-[#D92323] uppercase">
            {FILMMAKER_PROFILE.sectionLabel}
          </span>
          <span className="font-mono text-[11px] tracking-[0.22em] text-[#F3ECD2]/50 uppercase">
            {FILMMAKER_PROFILE.roles}
          </span>
        </div>
        <div data-divider-line className="mb-10 h-px w-full bg-white/[0.08]" />

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Editorial Column */}
          <div className="flex flex-col justify-between gap-10 lg:col-span-7">
            <div>
              <h2 className="font-display text-[clamp(3.2rem,7vw,6.4rem)] leading-[0.86] tracking-[0.02em] uppercase">
                <span className="block overflow-hidden">
                  <span data-headline-mask className="block">
                    NISHCHAL <span className="text-[#D92323]">GOWDA R</span>
                  </span>
                </span>
              </h2>

              <blockquote
                data-scroll-reveal
                className="mt-8 border-l-2 border-[#D92323] pl-5 font-display text-[clamp(1.75rem,3.4vw,2.85rem)] leading-[1.02] tracking-[0.02em] text-[#F3ECD2] uppercase"
              >
                I MAKE FILMS ABOUT WHAT REMAINS UNCERTAIN — WHERE PERCEPTION,
                MEMORY AND{" "}
                <span className="text-[#D92323]">REALITY BEGIN TO COLLIDE.</span>
              </blockquote>

              <p
                data-scroll-reveal
                className="mt-6 max-w-2xl font-sans text-base leading-relaxed text-[#F3ECD2]/75 sm:text-lg"
              >
                {FILMMAKER_PROFILE.bio}
              </p>
            </div>

            {/* Status & Academic Credential Slates */}
            <div
              data-scroll-reveal
              className="grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-8 sm:grid-cols-2"
            >
              <div className="border border-white/[0.1] bg-[#0D0D0D] p-5">
                <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.24em] text-[#D92323] uppercase">
                  <span className="inline-block h-1.5 w-1.5 animate-pulse bg-[#D92323]" />
                  <span>CURRENTLY</span>
                </div>
                <p className="mt-3 font-display text-2xl tracking-[0.03em] text-[#F3ECD2]">
                  {FILMMAKER_PROFILE.currentProject}
                </p>
                <p className="mt-1 font-mono text-xs tracking-[0.14em] text-[#F3ECD2]/65">
                  {FILMMAKER_PROFILE.currentRole}
                </p>
              </div>

              <div className="border border-white/[0.1] bg-[#0D0D0D] p-5">
                <p className="font-mono text-[10px] tracking-[0.24em] text-[#F3ECD2]/50 uppercase">
                  ACADEMIC PROFILE
                </p>
                <p className="mt-3 font-display text-2xl tracking-[0.03em] text-[#F3ECD2]">
                  {FILMMAKER_PROFILE.academicTitle}
                </p>
                <p className="mt-1 font-mono text-xs tracking-[0.14em] text-[#D92323]">
                  {FILMMAKER_PROFILE.institution}
                </p>
              </div>
            </div>
          </div>

          {/* Right Portrait Frame */}
          <div data-clip-reveal className="lg:col-span-5">
            <div
              data-cursor="VIEW FRAME"
              className="group relative border border-white/[0.14] bg-[#0D0D0D] p-3"
            >
              {/* Crosshairs on frame corners */}
              <span className="pointer-events-none absolute -left-1.5 -top-2.5 font-mono text-xs text-[#D92323]">
                +
              </span>
              <span className="pointer-events-none absolute -right-1.5 -top-2.5 font-mono text-xs text-[#D92323]">
                +
              </span>
              <span className="pointer-events-none absolute -bottom-2.5 -left-1.5 font-mono text-xs text-[#D92323]">
                +
              </span>
              <span className="pointer-events-none absolute -bottom-2.5 -right-1.5 font-mono text-xs text-[#D92323]">
                +
              </span>

              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#080808]">
                <Image
                  src={FILMMAKER_PROFILE.portraitSrc}
                  alt="Nishchal Gowda R — Filmmaker Portrait"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-[#F3ECD2]/85 uppercase">
                  <span>THE FILMMAKER</span>
                  <span className="text-[#D92323]">01 // PORTRAIT</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
