"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { MediaPreview } from "@/components/MediaPreview";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import {
  enrichMediaMeta,
  isPdfUrl,
  isVideoUrl,
  useLiveMediaItems,
} from "@/lib/media-items";
import {
  DESIGN_WORKS,
  type DesignCategory,
  type DesignWorkItem,
} from "@/lib/portfolio-data";

const DESIGN_FILTERS: DesignCategory[] = [
  "All",
  "Posters",
  "Identities",
  "Social & Invites",
];

function mapLiveDesignCategory(
  category: string,
  subTag: string | null,
  cleanTitle: string
): Exclude<DesignCategory, "All"> | null {
  const cat = category.toLowerCase();
  const tag = (subTag ?? "").toLowerCase();
  const titleLower = cleanTitle.toLowerCase();

  if (
    tag.includes("invit") ||
    tag.includes("social") ||
    titleLower.includes("invite") ||
    titleLower.includes("wedding") ||
    titleLower.includes("gruha") ||
    titleLower.includes("naming") ||
    titleLower.includes("engagement")
  ) {
    return "Social & Invites";
  }
  if (cat === "poster") return "Posters";
  if (cat === "identity") return "Identities";
  return null;
}

/**
 * 03–05 / GRAPHIC DESIGN & IDENTITIES — Uniform 4-column poster, identity, and
 * invitation grid backed by Supabase `media_items` (videos excluded to keep motion
 * items strictly in Section 06 / Reels & Motion Dispatches).
 */
export function DesignBentoSection() {
  const { stop, start } = useSmoothScroll();
  const { items: liveItems, loaded } = useLiveMediaItems();
  const [activeCategory, setActiveCategory] = useState<DesignCategory>("All");
  const [selectedItem, setSelectedItem] = useState<DesignWorkItem | null>(null);

  const displayedWorks = useMemo<DesignWorkItem[]>(() => {
    const liveDesignItems: DesignWorkItem[] = [];
    let seq = 1;

    for (const row of liveItems) {
      if (!row.image_url || isVideoUrl(row.image_url)) continue;
      const meta = enrichMediaMeta(row);
      const mappedCategory = mapLiveDesignCategory(
        row.category,
        row.sub_tag,
        meta.cleanTitle
      );
      if (!mappedCategory) continue;

      liveDesignItems.push({
        id: row.id,
        index: String(seq).padStart(2, "0"),
        title: meta.cleanTitle,
        kannadaTitle: meta.kannadaTitle,
        category: mappedCategory,
        subLabel: row.sub_tag || mappedCategory.toUpperCase(),
        year: row.created_at
          ? String(new Date(row.created_at).getFullYear())
          : "2026",
        dimensions: row.project_name || "ARCHIVE PLATE",
        src: row.image_url,
        spanClass: "md:col-span-1 md:row-span-1",
        description:
          meta.description ||
          row.exif_notes ||
          `${row.project_name || "Visual Design"} archive entry.`,
        credits: row.project_name || "Nishchal Gowda R — Design Archive",
      });
      seq++;
    }

    // Use Supabase as single source of truth when populated; fallback only if 0 live rows
    if (loaded && liveDesignItems.length > 0) {
      return liveDesignItems;
    }
    if (!loaded && liveDesignItems.length === 0) {
      return DESIGN_WORKS;
    }
    return DESIGN_WORKS;
  }, [liveItems, loaded]);

  const filteredItems = useMemo(() => {
    if (activeCategory === "All") return displayedWorks;
    return displayedWorks.filter((item) => item.category === activeCategory);
  }, [activeCategory, displayedWorks]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [activeCategory, displayedWorks.length]);

  useEffect(() => {
    if (!selectedItem) return;
    stop();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedItem(null);
      } else if (e.key === "ArrowRight") {
        const idx = filteredItems.findIndex((i) => i.id === selectedItem.id);
        if (idx >= 0) {
          setSelectedItem(filteredItems[(idx + 1) % filteredItems.length]);
        }
      } else if (e.key === "ArrowLeft") {
        const idx = filteredItems.findIndex((i) => i.id === selectedItem.id);
        if (idx >= 0) {
          setSelectedItem(
            filteredItems[
              (idx - 1 + filteredItems.length) % filteredItems.length
            ]
          );
        }
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      start();
    };
  }, [selectedItem, filteredItems, stop, start]);

  const cycleModal = (dir: -1 | 1) => {
    if (!selectedItem || filteredItems.length === 0) return;
    const idx = filteredItems.findIndex((i) => i.id === selectedItem.id);
    if (idx < 0) return;
    const nextIdx = (idx + dir + filteredItems.length) % filteredItems.length;
    setSelectedItem(filteredItems[nextIdx]);
  };

  return (
    <section
      id="design"
      className="relative border-b border-white/[0.08] bg-[#080808] text-[#F3ECD2]"
    >
      <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mb-10 flex flex-col justify-between gap-6 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.28em] text-[#D92323] uppercase">
              {"03–05 / GRAPHIC DESIGN & IDENTITIES"}
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.9rem,6vw,5.4rem)] leading-[0.88] tracking-[0.02em] uppercase">
              <span className="block overflow-hidden">
                <span data-headline-mask className="block">
                  GRAPHICS, TITLES &amp;{" "}
                  <span className="text-[#D92323]">IDENTITY.</span>
                </span>
              </span>
            </h2>
            <p
              data-scroll-reveal
              className="mt-3 max-w-2xl font-sans text-sm text-[#F3ECD2]/65 sm:text-base"
            >
              Posters, brand emblems, bilingual film titles, and ceremonial
              print &amp; motion invites. Click any piece to inspect full artwork.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter graphic design works"
            className="flex flex-wrap gap-2"
          >
            {DESIGN_FILTERS.map((cat) => {
              const count =
                cat === "All"
                  ? displayedWorks.length
                  : displayedWorks.filter((d) => d.category === cat).length;
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-cursor="EXPLORE"
                  onClick={() => setActiveCategory(cat)}
                  className={`inline-flex items-center gap-2 border px-3.5 py-2 font-mono text-[11px] tracking-[0.18em] uppercase transition-colors ${
                    active
                      ? "border-[#D92323] bg-[#D92323] text-[#F3ECD2]"
                      : "border-white/[0.12] bg-[#0D0D0D] text-[#F3ECD2]/70 hover:border-white/30 hover:text-[#F3ECD2]"
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`text-[10px] ${
                      active ? "text-[#F3ECD2]/85" : "text-[#D92323]"
                    }`}
                  >
                    {String(count).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div data-divider-line className="mb-10 h-px w-full bg-white/[0.08]" />

        {/* Uniform 4-Column Design Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              type="button"
              data-clip-reveal={activeCategory === "All" ? "" : undefined}
              data-cursor="VIEW FRAME"
              onClick={() => setSelectedItem(item)}
              className="group relative flex flex-col overflow-hidden border border-white/[0.1] bg-[#0D0D0D] text-left transition-colors hover:border-[#D92323]/75 focus:outline-none"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#080808]">
                <MediaPreview
                  src={item.src}
                  alt={item.title}
                  objectFit="cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  showMediaBadge
                  className="transition-transform duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/25 to-transparent opacity-90 transition-opacity group-hover:opacity-95" />
              </div>

              <div className="pointer-events-none absolute left-3 right-3 top-3 flex items-center justify-between font-mono text-[9px] tracking-[0.2em] uppercase">
                <span className="border border-white/20 bg-[#080808]/85 px-2 py-0.5 text-[#F3ECD2] backdrop-blur-sm">
                  {`${item.index} // ${item.year}`}
                </span>
                <span className="border border-[#D92323]/60 bg-[#D92323]/90 px-2 py-0.5 text-[#F3ECD2]">
                  {item.category}
                </span>
              </div>

              <div className="pointer-events-none absolute bottom-3 left-3 right-3">
                <p className="font-mono text-[9px] tracking-[0.22em] text-[#D92323] uppercase">
                  {item.subLabel}
                </p>
                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl leading-none tracking-[0.03em] text-[#F3ECD2] sm:text-3xl">
                    {item.title}
                  </h3>
                  {item.kannadaTitle && (
                    <span className="font-sans text-xs text-[#F3ECD2]/75">
                      {item.kannadaTitle}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Frosted-Glass Lightbox Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedItem.title} artwork preview`}
          onClick={() => setSelectedItem(null)}
          className="fixed inset-0 z-[9996] flex items-center justify-center bg-[#080808]/85 p-4 backdrop-blur-xl sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[92dvh] w-full max-w-5xl grid-cols-1 overflow-hidden border border-white/20 bg-[#0C0C0C]/95 shadow-[0_40px_120px_rgba(0,0,0,0.95)] lg:grid-cols-12"
          >
            <div className="relative min-h-[320px] bg-[#060606] sm:min-h-[460px] lg:col-span-7 lg:min-h-[580px]">
              <MediaPreview
                src={selectedItem.src}
                alt={selectedItem.title}
                objectFit="contain"
                controls
                autoPlay
                muted={false}
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="p-4"
              />
            </div>

            <div className="flex flex-col justify-between border-t border-white/[0.1] p-6 sm:p-8 lg:col-span-5 lg:border-l lg:border-t-0">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-[11px] tracking-[0.24em] text-[#D92323] uppercase">
                    {`${selectedItem.index} // ${selectedItem.category}`}
                  </span>
                  <button
                    type="button"
                    data-cursor="EXPLORE"
                    onClick={() => setSelectedItem(null)}
                    aria-label="Close lightbox"
                    className="border border-white/15 p-2 text-[#F3ECD2]/75 transition-colors hover:border-[#D92323] hover:bg-[#D92323] hover:text-[#F3ECD2]"
                  >
                    <X size={16} />
                  </button>
                </div>

                <h3 className="mt-5 font-display text-4xl leading-[0.9] tracking-[0.02em] text-[#F3ECD2] uppercase sm:text-5xl">
                  {selectedItem.title}
                </h3>

                {selectedItem.kannadaTitle && (
                  <p className="mt-2 font-sans text-lg font-medium text-[#D92323]">
                    {selectedItem.kannadaTitle}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap gap-2 font-mono text-[10px] tracking-[0.2em] uppercase">
                  <span className="border border-white/[0.12] px-2.5 py-1 text-[#F3ECD2]/75">
                    {selectedItem.subLabel}
                  </span>
                  <span className="border border-white/[0.12] px-2.5 py-1 text-[#F3ECD2]/75">
                    {selectedItem.dimensions}
                  </span>
                  <span className="border border-white/[0.12] px-2.5 py-1 text-[#F3ECD2]/75">
                    {selectedItem.year}
                  </span>
                </div>

                <p className="mt-6 font-sans text-sm leading-relaxed text-[#F3ECD2]/75 sm:text-base">
                  {selectedItem.description}
                </p>

                {isPdfUrl(selectedItem.src) && (
                  <a
                    href={selectedItem.src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 border border-[#D92323] bg-[#D92323] px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2] uppercase"
                  >
                    <span>OPEN PDF SOURCE</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>

              <div className="mt-8 border-t border-white/[0.08] pt-5">
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#F3ECD2]/50 uppercase">
                  CREDITS
                </p>
                <p className="mt-1 font-sans text-xs text-[#F3ECD2]/80">
                  {selectedItem.credits}
                </p>

                <div className="mt-5 flex items-center justify-between">
                  <button
                    type="button"
                    data-cursor="EXPLORE"
                    onClick={() => cycleModal(-1)}
                    className="inline-flex items-center gap-2 border border-white/[0.12] px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2] uppercase transition-colors hover:border-[#D92323] hover:bg-[#D92323]"
                  >
                    <ChevronLeft size={14} />
                    <span>PREV</span>
                  </button>
                  <button
                    type="button"
                    data-cursor="EXPLORE"
                    onClick={() => cycleModal(1)}
                    className="inline-flex items-center gap-2 border border-white/[0.12] px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2] uppercase transition-colors hover:border-[#D92323] hover:bg-[#D92323]"
                  >
                    <span>NEXT</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
