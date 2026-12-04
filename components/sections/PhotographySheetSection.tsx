"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Camera, MapPin } from "lucide-react";
import { MediaPreview } from "@/components/MediaPreview";
import { enrichMediaMeta, useLiveMediaItems } from "@/lib/media-items";
import {
  PHOTO_STILLS,
  type ContactStillItem,
  type StillCategory,
} from "@/lib/portfolio-data";

const STILL_FILTERS: StillCategory[] = [
  "All",
  "Light",
  "Silhouette",
  "Architecture",
  "Night",
];

function mapStillCategory(
  subTag: string | null,
  fallback?: Exclude<StillCategory, "All">
): Exclude<StillCategory, "All"> {
  if (fallback) return fallback;
  const tag = (subTag ?? "").toLowerCase();
  if (tag.includes("silhouette")) return "Silhouette";
  if (tag.includes("arch")) return "Architecture";
  if (tag.includes("night")) return "Night";
  return "Light";
}

/**
 * 09–10 / PHOTOGRAPHY CONTACT SHEET — Single-source-of-truth staggered masonry
 * powered by Supabase `media_items` (`photography`), falling back to static stills
 * only if Supabase returns 0 rows. Clean editorial titles and EXIF/location tags.
 */
export function PhotographySheetSection() {
  const { items: liveItems, loaded } = useLiveMediaItems();
  const [activeFilter, setActiveFilter] = useState<StillCategory>("All");

  const displayedStills = useMemo<ContactStillItem[]>(() => {
    const livePhotos: ContactStillItem[] = [];
    let seq = 1;

    for (const row of liveItems) {
      if (row.category.toLowerCase() !== "photography" || !row.image_url) {
        continue;
      }
      const meta = enrichMediaMeta(row);
      const cat = mapStillCategory(row.sub_tag, meta.stillCategory);
      livePhotos.push({
        id: row.id,
        index: String(seq).padStart(2, "0"),
        title: meta.cleanTitle,
        category: cat,
        tag: cat.toUpperCase(),
        location: meta.location || row.project_name || "KARNATAKA",
        device: meta.exif?.includes("15R")
          ? "OnePlus 15R"
          : meta.exif?.includes("LE2101")
            ? "OnePlus LE2101"
            : "Mobile Camera",
        exif: meta.exif || row.exif_notes || "Cloud Contact Sheet",
        src: row.image_url,
        aspectClass:
          seq % 3 === 0
            ? "aspect-[4/5]"
            : seq % 2 === 0
              ? "aspect-[9/16]"
              : "aspect-[3/4]",
      });
      seq++;
    }

    if (loaded && livePhotos.length > 0) {
      return livePhotos;
    }
    if (!loaded && livePhotos.length === 0) {
      return PHOTO_STILLS;
    }
    return PHOTO_STILLS;
  }, [liveItems, loaded]);

  const filteredStills = useMemo(() => {
    if (activeFilter === "All") return displayedStills;
    return displayedStills.filter((s) => s.category === activeFilter);
  }, [activeFilter, displayedStills]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [activeFilter, displayedStills.length]);

  return (
    <section
      id="stills"
      className="relative border-b border-white/[0.08] bg-[#080808] text-[#F3ECD2]"
    >
      <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mb-10 flex flex-col justify-between gap-6 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.28em] text-[#D92323] uppercase">
              {"09–10 / PHONE PHOTOGRAPHY CONTACT SHEET"}
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.9rem,6vw,5.4rem)] leading-[0.88] tracking-[0.02em] uppercase">
              <span className="block overflow-hidden">
                <span data-headline-mask className="block">
                  LOOKING FOR THE SHOT.
                </span>
              </span>
              <span className="block overflow-hidden">
                <span data-headline-mask className="block text-[#D92323]">
                  LIGHT BECOMES A CHARACTER.
                </span>
              </span>
            </h2>
            <p
              data-scroll-reveal
              className="mt-3 max-w-2xl font-sans text-sm text-[#F3ECD2]/65 sm:text-base"
            >
              Frames I clicked on my phone — atmosphere, light, texture and
              place. I photograph what catches my eye before I know why it does.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter photography contact sheet"
            className="flex flex-wrap gap-2"
          >
            {STILL_FILTERS.map((cat) => {
              const count =
                cat === "All"
                  ? displayedStills.length
                  : displayedStills.filter((s) => s.category === cat).length;
              const active = activeFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-cursor="EXPLORE"
                  onClick={() => setActiveFilter(cat)}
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

        {/* Staggered Contact-Sheet Masonry */}
        <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
          {filteredStills.map((still) => (
            <figure
              key={still.id}
              data-clip-reveal={activeFilter === "All" ? "" : undefined}
              data-cursor="VIEW FRAME"
              className="group relative break-inside-avoid border border-white/[0.1] bg-[#0D0D0D] p-2.5 transition-colors hover:border-[#D92323]/65"
            >
              <div
                className={`relative w-full overflow-hidden bg-[#060606] ${still.aspectClass}`}
              >
                <MediaPreview
                  src={still.src}
                  alt={`${still.title} — ${still.location}`}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  showMediaBadge
                  className="transition-transform duration-700 group-hover:scale-[1.04]"
                />

                {/* Hover EXIF & Location Telemetry Scrim */}
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#080808]/95 via-[#080808]/20 to-transparent p-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.2em] uppercase">
                    <span className="border border-white/25 bg-[#080808]/85 px-2 py-0.5 text-[#F3ECD2]">
                      {still.tag}
                    </span>
                    <span className="bg-[#D92323] px-2 py-0.5 text-[#F3ECD2]">
                      {still.category}
                    </span>
                  </div>

                  <div className="space-y-1.5 font-mono text-[10px] tracking-[0.15em] uppercase">
                    <div className="flex items-center gap-1.5 text-[#F3ECD2]">
                      <MapPin size={11} className="text-[#D92323]" />
                      <span>{still.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#F3ECD2]/75">
                      <Camera size={11} className="text-[#D92323]" />
                      <span>
                        {still.device} · {still.exif}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <figcaption className="mt-2.5 flex items-center justify-between gap-3 px-0.5 font-mono text-[10px] tracking-[0.18em] uppercase">
                <span className="truncate text-[#F3ECD2]/85">{still.title}</span>
                <span className="shrink-0 text-[#D92323]">{still.index}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
