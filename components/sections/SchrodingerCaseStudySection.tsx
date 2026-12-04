"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronsLeftRight, ExternalLink, Film } from "lucide-react";
import { MediaPreview } from "@/components/MediaPreview";
import {
  enrichMediaMeta,
  isPdfUrl,
  isPortraitVideoHint,
  isVideoUrl,
  useLiveMediaItems,
} from "@/lib/media-items";
import {
  SCHRODINGER_CASE_STUDY,
  type BtsFrame,
} from "@/lib/portfolio-data";

/**
 * 06–08 / SCHRÖDINGER'S CAT CASE STUDY
 * - Case study slate & English/Kannada title card switcher
 * - Interactive N-Log vs. Graded split-screen comparison slider (FRAME/01–05)
 * - Uniform 9:16 3-column live Social Reels & Motion Dispatches
 * - Uniform 4:3 3-column Behind The Frame editorial showcase (zero uneven spans or pinning gaps)
 */
export function SchrodingerCaseStudySection() {
  const { items: liveItems } = useLiveMediaItems();
  const [titleLang, setTitleLang] = useState<"english" | "kannada">("english");
  const [activeFrameIdx, setActiveFrameIdx] = useState(0);
  const [splitPercent, setSplitPercent] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [portraitById, setPortraitById] = useState<Record<string, boolean>>({});

  const sliderRef = useRef<HTMLDivElement | null>(null);

  const activeFrame = SCHRODINGER_CASE_STUDY.frames[activeFrameIdx];

  const mergedBts = useMemo<BtsFrame[]>(() => {
    const liveBts: BtsFrame[] = [];
    let seq = SCHRODINGER_CASE_STUDY.bts.length + 1;

    for (const row of liveItems) {
      if (row.category.toLowerCase() !== "bts" || !row.image_url) continue;
      const meta = enrichMediaMeta(row);
      liveBts.push({
        id: `live-bts-${row.id}`,
        code: `${row.sub_tag || "BTS"} / ${String(seq).padStart(2, "0")}`,
        title: meta.cleanTitle,
        detail:
          meta.description ||
          row.exif_notes ||
          row.project_name ||
          "Archive document",
        src: row.image_url,
        aspect: "landscape",
      });
      seq++;
    }

    return [...SCHRODINGER_CASE_STUDY.bts, ...liveBts];
  }, [liveItems]);

  const liveFilmStills = useMemo(
    () =>
      liveItems.filter(
        (row) => row.category.toLowerCase() === "film_still" && row.image_url
      ),
    [liveItems]
  );

  const updateSplitFromClientX = (clientX: number) => {
    const el = sliderRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.max(2, Math.min(98, pct)));
  };

  const handleSliderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateSplitFromClientX(e.clientX);
  };

  const handleSliderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateSplitFromClientX(e.clientX);
  };

  const handleSliderPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  return (
    <section
      id="schrodinger"
      className="relative border-b border-white/[0.08] bg-[#080808] text-[#F3ECD2]"
    >
      {/* 06 / CASE STUDY INTRO */}
      <div className="mx-auto max-w-[1440px] px-5 pt-20 pb-14 sm:px-8 lg:px-12 lg:pt-28">
        <div className="grid grid-cols-1 items-end gap-10 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.28em] text-[#D92323] uppercase">
              {"06 / SCHRÖDINGER'S CAT — CASE STUDY"}
            </p>
            <h2 className="mt-3 font-display text-[clamp(3.1rem,6.5vw,5.8rem)] leading-[0.86] tracking-[0.02em] uppercase">
              <span className="block overflow-hidden">
                <span data-headline-mask className="block">
                  THE FILM:{" "}
                  <span className="text-[#D92323]">A PARADOXICAL</span>
                </span>
              </span>
              <span className="block overflow-hidden">
                <span data-headline-mask className="block">
                  CRIME THRILLER.
                </span>
              </span>
            </h2>
            <p
              data-scroll-reveal
              className="mt-5 max-w-2xl font-sans text-base leading-relaxed text-[#F3ECD2]/75 sm:text-lg"
            >
              {SCHRODINGER_CASE_STUDY.description}
            </p>

            <div
              data-scroll-reveal
              className="mt-7 flex flex-wrap gap-6 font-mono text-xs uppercase"
            >
              <div className="border border-white/[0.1] bg-[#0D0D0D] px-4 py-3">
                <span className="block text-[10px] tracking-[0.22em] text-[#F3ECD2]/45">
                  ROLE
                </span>
                <span className="mt-1 block tracking-[0.16em] text-[#F3ECD2]">
                  {SCHRODINGER_CASE_STUDY.role}
                </span>
              </div>
              <div className="border border-white/[0.1] bg-[#0D0D0D] px-4 py-3">
                <span className="block text-[10px] tracking-[0.22em] text-[#F3ECD2]/45">
                  STATUS
                </span>
                <span className="mt-1 block tracking-[0.16em] text-[#D92323]">
                  {SCHRODINGER_CASE_STUDY.status}
                </span>
              </div>
            </div>
          </div>

          {/* Bilingual Title Card Switcher */}
          <div data-clip-reveal className="lg:col-span-5">
            <div className="border border-white/[0.12] bg-[#0D0D0D] p-3">
              <div className="relative aspect-video w-full overflow-hidden bg-[#050505]">
                <Image
                  src={
                    titleLang === "english"
                      ? SCHRODINGER_CASE_STUDY.titleCards.english
                      : SCHRODINGER_CASE_STUDY.titleCards.kannada
                  }
                  alt={`Schrödinger's Cat ${titleLang} title card`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-contain"
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-3 font-mono text-[10px] tracking-[0.2em] uppercase">
                <span className="text-[#F3ECD2]/60">
                  {`TITLE CARD // ${
                    titleLang === "english" ? "ENGLISH" : "ಕನ್ನಡ (KANNADA)"
                  }`}
                </span>
                <div className="flex border border-white/[0.12]">
                  <button
                    type="button"
                    data-cursor="EXPLORE"
                    onClick={() => setTitleLang("english")}
                    className={`px-3 py-1 transition-colors ${
                      titleLang === "english"
                        ? "bg-[#D92323] text-[#F3ECD2]"
                        : "text-[#F3ECD2]/60 hover:text-[#F3ECD2]"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    data-cursor="EXPLORE"
                    onClick={() => setTitleLang("kannada")}
                    className={`px-3 py-1 transition-colors ${
                      titleLang === "kannada"
                        ? "bg-[#D92323] text-[#F3ECD2]"
                        : "text-[#F3ECD2]/60 hover:text-[#F3ECD2]"
                    }`}
                  >
                    ಕನ್ನಡ
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div data-divider-line className="h-px w-full bg-white/[0.08]" />
      </div>

      {/* 07 / N-LOG VS GRADED SPLIT-SCREEN COMPARISON SLIDER */}
      <div className="mx-auto max-w-[1440px] px-5 pb-20 sm:px-8 lg:px-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[0.28em] text-[#D92323] uppercase">
              {"07 / INSIDE THE FRAME — COLOR GRADING STUDY"}
            </p>
            <h3 className="mt-2 font-display text-4xl tracking-[0.02em] uppercase sm:text-5xl">
              <span className="block overflow-hidden">
                <span data-headline-mask className="block">
                  N-LOG CAPTURE VS. FINAL GRADE
                </span>
              </span>
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SCHRODINGER_CASE_STUDY.frames.map((frame, idx) => (
              <button
                key={frame.id}
                type="button"
                data-cursor="EXPLORE"
                onClick={() => setActiveFrameIdx(idx)}
                className={`border px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                  idx === activeFrameIdx
                    ? "border-[#D92323] bg-[#D92323] text-[#F3ECD2]"
                    : "border-white/[0.12] bg-[#0D0D0D] text-[#F3ECD2]/65 hover:border-white/30 hover:text-[#F3ECD2]"
                }`}
              >
                {frame.code}
              </button>
            ))}
          </div>
        </div>

        <div
          data-clip-reveal
          className="border border-white/[0.14] bg-[#0B0B0B] p-2.5 sm:p-3"
        >
          <div
            ref={sliderRef}
            role="slider"
            tabIndex={0}
            aria-label={`Compare N-Log and Graded version of ${activeFrame.title}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(splitPercent)}
            data-cursor="VIEW FRAME"
            onPointerDown={handleSliderPointerDown}
            onPointerMove={handleSliderPointerMove}
            onPointerUp={handleSliderPointerUp}
            onPointerCancel={handleSliderPointerUp}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") {
                setSplitPercent((p) => Math.max(2, p - 4));
              } else if (e.key === "ArrowRight") {
                setSplitPercent((p) => Math.min(98, p + 4));
              }
            }}
            className="relative aspect-video w-full touch-none select-none overflow-hidden bg-[#050505] focus:outline-none"
          >
            <Image
              src={activeFrame.gradedSrc}
              alt={`${activeFrame.title} — Final Color Grade`}
              fill
              priority={activeFrameIdx === 0}
              sizes="(max-width: 1440px) 100vw, 1360px"
              className="pointer-events-none object-cover"
            />

            <div
              className="pointer-events-none absolute inset-0"
              style={{
                clipPath: `inset(0 ${(100 - splitPercent).toFixed(2)}% 0 0)`,
              }}
            >
              <Image
                src={activeFrame.nlogSrc}
                alt={`${activeFrame.title} — N-Log Original`}
                fill
                priority={activeFrameIdx === 0}
                sizes="(max-width: 1440px) 100vw, 1360px"
                className="object-cover"
              />
            </div>

            <div className="pointer-events-none absolute left-3 top-3 border border-white/20 bg-[#080808]/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2] backdrop-blur-sm">
              {"N-LOG CAPTURE // FLAT"}
            </div>
            <div className="pointer-events-none absolute right-3 top-3 border border-[#D92323]/70 bg-[#D92323]/90 px-2.5 py-1 font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]">
              {"FINAL GRADE // PRINT LUT"}
            </div>

            <div
              className="pointer-events-none absolute bottom-0 top-0 z-20 w-[2px] -translate-x-1/2 bg-[#D92323] shadow-[0_0_20px_rgba(217,35,35,0.85)]"
              style={{ left: `${splitPercent}%` }}
            >
              <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-[#F3ECD2] bg-[#080808] text-[#F3ECD2] shadow-xl">
                <ChevronsLeftRight size={16} className="text-[#D92323]" />
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1 font-mono text-[10px] tracking-[0.18em] text-[#F3ECD2]/65 uppercase sm:text-xs">
            <span>
              {activeFrame.code} — {activeFrame.title} ({activeFrame.caption})
            </span>
            <span className="text-[#D92323] tabular-nums">
              {activeFrame.cameraSpecs} · SPLIT {Math.round(splitPercent)}%
            </span>
          </div>
        </div>
      </div>

      {/* LIVE SUPABASE FILM_STILL REELS & MOTION ARCHIVE (With 9:16 Portrait Support) */}
      {liveFilmStills.length > 0 && (
        <div className="mx-auto max-w-[1440px] border-t border-white/[0.08] px-5 py-16 sm:px-8 lg:px-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs tracking-[0.28em] text-[#D92323] uppercase">
                {"LIVE CLOUD ARCHIVE // REELS & MOTION"}
              </p>
              <h3 className="mt-2 font-display text-4xl tracking-[0.02em] uppercase sm:text-5xl">
                SOCIAL REELS &amp; MOTION DISPATCHES
              </h3>
            </div>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/55 uppercase">
              {`${String(liveFilmStills.length).padStart(2, "0")} LIVE ITEMS`}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {liveFilmStills.map((item) => {
              const video = isVideoUrl(item.image_url);
              const meta = enrichMediaMeta(item);
              const isPortrait =
                portraitById[item.id] ??
                (meta.isPortraitVideo ||
                  isPortraitVideoHint(item.image_url, item.title));

              return (
                <article
                  key={item.id}
                  data-scroll-reveal
                  data-cursor="VIEW FRAME"
                  className="flex h-full flex-col border border-white/[0.12] bg-[#0D0D0D] p-3.5"
                >
                  <div className="relative aspect-[9/16] w-full overflow-hidden bg-[#050505]">
                    <MediaPreview
                      src={item.image_url}
                      alt={meta.cleanTitle}
                      controls={video}
                      muted={false}
                      objectFit={video && !isPortrait ? "contain" : "cover"}
                      onVideoDimensions={({ width, height }) => {
                        const detected = height > width;
                        setPortraitById((prev) =>
                          prev[item.id] === detected
                            ? prev
                            : { ...prev, [item.id]: detected }
                        );
                      }}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                  <div className="mt-3.5 flex items-baseline justify-between gap-3 border-t border-white/[0.08] pt-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-[#D92323] uppercase">
                        <Film size={11} />
                        <span>
                          {item.sub_tag || "FILM STILL"} · 9:16
                        </span>
                      </span>
                      <h4 className="mt-1 font-display text-2xl leading-none text-[#F3ECD2] uppercase">
                        {meta.cleanTitle}
                      </h4>
                    </div>
                  </div>
                  {item.exif_notes && (
                    <p className="mt-1.5 font-mono text-[10px] tracking-[0.14em] text-[#F3ECD2]/55">
                      {item.exif_notes}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* 08 / BEHIND THE FRAME — VERTICAL / EDITORIAL GRID SHOWCASE (No Pinning) */}
      <div className="border-t border-white/[0.08] bg-[#050505]">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6 pb-6">
            <div>
              <p className="font-mono text-xs tracking-[0.28em] text-[#D92323] uppercase">
                {"08 / BEHIND THE FRAME — SET ARCHIVE"}
              </p>
              <h3 className="mt-2 font-display text-[clamp(2.5rem,5.4vw,4.8rem)] leading-[0.88] tracking-[0.02em] uppercase">
                <span className="block overflow-hidden">
                  <span data-headline-mask className="block">
                    THE SET IS WHERE THE IDEA BECOMES REAL.
                  </span>
                </span>
              </h3>
            </div>
            <div className="max-w-xs font-mono text-[11px] tracking-[0.18em] text-[#F3ECD2]/60 uppercase">
              <p className="text-[#F3ECD2]">CAMERA. PERFORMANCE. LIGHT. SILENCE.</p>
              <p className="mt-1">Every department becomes part of the story.</p>
            </div>
          </div>

          <div
            data-divider-line
            className="mb-10 h-px w-full bg-white/[0.08]"
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {mergedBts.map((item, idx) => {
              const video = isVideoUrl(item.src);
              const pdf = isPdfUrl(item.src);

              return (
                <article
                  key={item.id}
                  data-clip-reveal
                  data-cursor="VIEW FRAME"
                  className="group flex h-full flex-col border border-white/[0.12] bg-[#0D0D0D] p-3 transition-colors hover:border-[#D92323]/65"
                >
                  <div className="film-sprockets mb-2.5 h-2 w-full" />
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#080808]">
                    <MediaPreview
                      src={item.src}
                      alt={`${item.code} — ${item.title}`}
                      controls={video}
                      objectFit="cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="film-sprockets mt-2.5 h-2 w-full" />

                  <div className="mt-3 flex items-baseline justify-between gap-3">
                    <div>
                      <span className="font-mono text-[10px] tracking-[0.22em] text-[#D92323]">
                        {item.code || `BTS / ${String(idx + 1).padStart(2, "0")}`}
                      </span>
                      <h4 className="mt-0.5 font-display text-2xl tracking-[0.03em] text-[#F3ECD2]">
                        {item.title}
                      </h4>
                    </div>
                    {pdf && (
                      <a
                        href={item.src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 border border-white/20 px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] text-[#F3ECD2] uppercase hover:border-[#D92323] hover:bg-[#D92323]"
                      >
                        <span>OPEN PDF</span>
                        <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                  <p className="mt-1 font-sans text-xs text-[#F3ECD2]/60">
                    {item.detail}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
