"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ArrowUpRight, FolderOpen } from "lucide-react";
import { COMPLETE_ARCHIVE_URL, SELECTED_WORKS } from "@/lib/portfolio-data";

/**
 * 02 / SELECTED WORKS — Interactive full-width hover index list (01-05)
 * with a floating cursor-following preview card and direct Instagram / Drive links.
 */
export function SelectedWorksSection() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const previewWrapRef = useRef<HTMLDivElement | null>(null);
  const quickXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickYRef = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    const el = previewWrapRef.current;
    if (!el) return;

    quickXRef.current = gsap.quickTo(el, "x", {
      duration: 0.35,
      ease: "power3.out",
    });
    quickYRef.current = gsap.quickTo(el, "y", {
      duration: 0.35,
      ease: "power3.out",
    });
  }, []);

  const handleRowPointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse") return;
    quickXRef.current?.(e.clientX + 26);
    quickYRef.current?.(e.clientY - 120);
  };

  const activeWork = hoveredIdx !== null ? SELECTED_WORKS[hoveredIdx] : null;

  return (
    <section
      id="works"
      className="relative border-b border-white/[0.08] bg-[#080808] text-[#F3ECD2]"
    >
      {/* Floating Cursor-Following Preview Card (Desktop Mouse) */}
      <div
        ref={previewWrapRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-40 hidden w-64 border border-[#D92323]/75 bg-[#080808] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.88)] transition-opacity duration-200 lg:block ${
          activeWork ? "opacity-100" : "opacity-0"
        }`}
        style={{ willChange: "transform, opacity" }}
      >
        {activeWork && (
          <>
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#121212]">
              <Image
                src={activeWork.previewImage}
                alt={activeWork.title}
                fill
                sizes="256px"
                className="object-cover contrast-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/80 via-transparent to-transparent" />
              <span className="absolute left-2 top-2 border border-white/20 bg-[#080808]/85 px-1.5 py-0.5 font-mono text-[9px] tracking-[0.18em] text-[#F3ECD2]">
                {activeWork.aspectTag}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#F3ECD2]/80">
              <span className="truncate">{activeWork.code}</span>
              <span className="text-[#D92323]">REEL ↗</span>
            </div>
          </>
        )}
      </div>

      <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs tracking-[0.28em] text-[#D92323] uppercase">
              02 / SELECTED WORKS
            </p>
            <h2 className="mt-3 font-display text-[clamp(3rem,6vw,5.4rem)] leading-[0.88] tracking-[0.02em] uppercase">
              <span className="block overflow-hidden">
                <span data-headline-mask className="block">
                  WATCH THE WORK.
                </span>
              </span>
            </h2>
            <p
              data-scroll-reveal
              className="mt-3 font-sans text-sm text-[#F3ECD2]/65 sm:text-base"
            >
              Five selected pieces from my visual portfolio. Hover to preview frame
              or open directly on Instagram.
            </p>
          </div>
          <span className="font-mono text-xs tracking-[0.2em] text-[#F3ECD2]/45 uppercase">
            01 — 05 // REELS INDEX
          </span>
        </div>
        <div data-divider-line className="h-px w-full bg-white/[0.1]" />

        {/* Full-Width Hover Index List */}
        <div>
          {SELECTED_WORKS.map((item, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <a
                key={item.index}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="VIEW FRAME"
                onPointerEnter={(e) => {
                  setHoveredIdx(idx);
                  handleRowPointerMove(e);
                }}
                onPointerMove={handleRowPointerMove}
                onPointerLeave={() => setHoveredIdx(null)}
                className="group relative grid grid-cols-1 items-center gap-4 border-b border-white/[0.1] px-2 py-6 transition-colors duration-200 hover:bg-white/[0.03] sm:px-4 md:grid-cols-12"
              >
                <div className="flex items-baseline gap-5 md:col-span-5">
                  <span
                    className={`font-mono text-sm tracking-[0.2em] transition-colors ${
                      isHovered ? "text-[#D92323]" : "text-[#F3ECD2]/45"
                    }`}
                  >
                    {item.index}
                  </span>
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.22em] text-[#D92323] uppercase">
                      {item.code}
                    </p>
                    <h3 className="mt-1 font-display text-3xl leading-none tracking-[0.02em] text-[#F3ECD2] transition-transform duration-300 group-hover:translate-x-2 sm:text-4xl">
                      {item.title}
                    </h3>
                  </div>
                </div>

                <div className="font-sans text-sm text-[#F3ECD2]/65 md:col-span-4">
                  {item.discipline}
                </div>

                <div className="flex items-center justify-between gap-4 md:col-span-3 md:justify-end">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/45">
                    {item.year}
                  </span>
                  <span className="inline-flex items-center gap-2 border border-white/[0.16] px-4 py-2 font-mono text-[11px] tracking-[0.2em] text-[#F3ECD2] uppercase transition-colors group-hover:border-[#D92323] group-hover:bg-[#D92323]">
                    <span>{item.platform}</span>
                    <ArrowUpRight size={14} />
                  </span>
                </div>
              </a>
            );
          })}
        </div>

        {/* Complete Portfolio Drive Archive Banner */}
        <div
          data-scroll-reveal
          className="mt-10 flex flex-col justify-between gap-6 border border-white/[0.12] bg-[#0D0D0D] p-6 sm:flex-row sm:items-center sm:p-8"
        >
          <div>
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#D92323] uppercase">
              COMPLETE PORTFOLIO ARCHIVE
            </p>
            <h3 className="mt-2 font-display text-3xl tracking-[0.03em] text-[#F3ECD2] uppercase sm:text-4xl">
              FILMS, EDITS, GRAPHICS AND OTHER WORK.
            </h3>
          </div>

          <a
            href={COMPLETE_ARCHIVE_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="EXPLORE"
            className="inline-flex shrink-0 items-center gap-3 border border-[#F3ECD2] bg-[#F3ECD2] px-6 py-3.5 font-mono text-xs font-semibold tracking-[0.22em] text-[#080808] uppercase transition-colors hover:border-[#D92323] hover:bg-[#D92323] hover:text-[#F3ECD2]"
          >
            <FolderOpen size={15} />
            <span>OPEN DRIVE ARCHIVE</span>
            <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    </section>
  );
}
