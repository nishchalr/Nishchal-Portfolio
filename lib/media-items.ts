"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getSupabaseClient } from "@/lib/supabase";

export interface MediaItemRecord {
  id: string;
  title: string;
  category: string;
  sub_tag: string | null;
  project_name: string | null;
  image_url: string;
  exif_notes: string | null;
  sort_order: number | null;
  created_at: string;
}

export interface EnrichedMediaMeta {
  cleanTitle: string;
  kannadaTitle?: string;
  stillCategory?: "Light" | "Silhouette" | "Architecture" | "Night";
  location?: string;
  exif?: string;
  description?: string;
  isPortraitVideo?: boolean;
}

const VIDEO_EXT_RE = /\.(mp4|mov|m4v|webm|ogg)(\?.*)?$/i;
const PDF_EXT_RE = /\.pdf(\?.*)?$/i;
const RAW_IMAGE_EXT_RE = /\.(heic|dng)(\?.*)?$/i;

export function isVideoUrl(url: string): boolean {
  if (!url) return false;
  return url.includes("/video/upload/") || VIDEO_EXT_RE.test(url);
}

export function isPdfUrl(url: string): boolean {
  if (!url) return false;
  return PDF_EXT_RE.test(url);
}

export function isPortraitVideoHint(url: string, title = ""): boolean {
  const lower = `${url} ${title}`.toLowerCase();
  return (
    lower.includes("film making") ||
    lower.includes("film_making") ||
    lower.includes("filmclub") ||
    lower.includes("filmdub") ||
    lower.includes("fdx0qnywszeq07uzlaki") ||
    lower.includes("bztncqdkb2ehevkzwi7m")
  );
}

/**
 * Rewrites rotated Cloudinary video streams (e.g. `film making.mp4` whose
 * horizontal text was encoded sideways) with Cloudinary `a_270` so the video
 * and native controls render upright cleanly.
 */
export function toWebSafeVideoUrl(url: string, title = ""): string {
  if (!url) return "";
  const lower = `${url} ${title}`.toLowerCase();
  const isSidewaysFilmmaking =
    lower.includes("film making") ||
    lower.includes("film_making") ||
    lower.includes("fdx0qnywszeq07uzlaki");

  if (
    isSidewaysFilmmaking &&
    url.includes("res.cloudinary.com/") &&
    url.includes("/video/upload/") &&
    !url.includes("/a_270")
  ) {
    return url.replace("/video/upload/", "/video/upload/a_270/");
  }
  return url;
}

/**
 * Ensures Cloudinary image URLs (including HEIC, DNG, and PDFs) render cleanly
 * in all browsers via JPG/auto transforms.
 */
export function toWebSafeImageUrl(url: string): string {
  if (!url) return "";
  if (url.includes("res.cloudinary.com/") && url.includes("/image/upload/")) {
    if (isPdfUrl(url)) {
      return url
        .replace("/image/upload/", "/image/upload/pg_1,f_jpg,q_auto/")
        .replace(/\.pdf(\?.*)?$/i, ".jpg");
    }
    if (RAW_IMAGE_EXT_RE.test(url)) {
      return url
        .replace("/image/upload/", "/image/upload/f_jpg,q_auto/")
        .replace(/\.(heic|dng)(\?.*)?$/i, ".jpg");
    }
    if (!url.includes("/f_auto") && !url.includes("/f_jpg")) {
      return url.replace("/image/upload/", "/image/upload/f_auto,q_auto/");
    }
  }
  return url;
}

/**
 * Maps raw camera/export filenames stored in Supabase into clean editorial titles
 * and accurate category/EXIF metadata.
 */
export function enrichMediaMeta(row: MediaItemRecord): EnrichedMediaMeta {
  const raw = (row.title || "").trim();
  const key = raw.toLowerCase();
  const norm = key.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();

  if (norm.includes("picsart 25 12 05")) {
    return {
      cleanTitle: "SCHRÖDINGER'S CAT — CASTING CALL",
      kannadaTitle: "ಶ್ರೋಡಿಂಗರ್'ಸ್ ಕ್ಯಾಟ್",
      description:
        "Casting and promotional artwork developed for the short-film production.",
    };
  }
  if (norm.includes("screenshot 2026 01 16")) {
    return {
      cleanTitle: "NAANAARU — POSTER CONCEPT",
      description:
        "Typographic & dramatic mythological poster study in Kannada.",
    };
  }
  if (norm.includes("au (14)") || norm === "au") {
    return {
      cleanTitle: "AU — THE LEGION",
      description:
        "Brushed metallic gold emblem built around Periodic Element 79 (Au).",
    };
  }
  if (norm === "logo 1") {
    return {
      cleanTitle: "CHITRAMANDIRA",
      kannadaTitle: "ಚಿತ್ರಮಂದಿರ",
      description:
        "Cinema title identity uniting extruded lettering with a crimson optical sun disc.",
    };
  }
  if (norm === "logo 2") {
    return {
      cleanTitle: "AT RISK",
      description:
        "Stark crimson and bone typographic tension study exploring negative space.",
    };
  }
  if (norm === "logo 3") {
    return {
      cleanTitle: "SHABDA",
      kannadaTitle: "ಶಬ್ದ",
      description:
        "Symmetrical crest identity built around acoustic resonance and metal geometry.",
    };
  }
  if (norm === "logo 4") {
    return {
      cleanTitle: "RAGA",
      kannadaTitle: "ರಾಗ",
      description:
        "Visual composition pairing classical iconography with grotesque typography.",
    };
  }
  if (norm === "1") {
    return {
      cleanTitle: "THE CANVAS & CONSOLE",
      description:
        "Event poster for Dayananda Sagar University FSD Club vibe-coding challenge.",
    };
  }
  if (norm === "123") {
    return {
      cleanTitle: "VIBE CODING CHALLENGE",
      description:
        "Retro-terminal key art for the FSD Club live coding sprint at DSU.",
    };
  }
  if (norm.includes("cast call")) {
    return {
      cleanTitle: "ASTAVAKRA — CAST CALL",
      kannadaTitle: "ಅಷ್ಟಾವಕ್ರ",
      description:
        "Short-film casting poster pairing CRT SMPTE bars with condensed typography.",
    };
  }
  if (norm === "hackathon") {
    return {
      cleanTitle: "DSU HACKATHON — KEY ART",
      description:
        "Promotional visual identity created for engineering department hackathon.",
    };
  }
  if (norm.includes("letter head")) {
    return {
      cleanTitle: "ECHOES OF LUMIÈRE — LETTERHEAD",
      description:
        "Official club stationery uniting Echoes of Lumière and Chitramandira.",
    };
  }
  if (norm.includes("unlocked event brochure")) {
    return {
      cleanTitle: "UNLOCK.ED — EVENT BROCHURE",
      description:
        "National Technology Day brochure layout for Dept. of CSE & FSD Club.",
    };
  }
  if (norm.includes("unlocked event poster")) {
    return {
      cleanTitle: "UNLOCK.ED — EVENT POSTER",
      description:
        "National Technology Day quiz poster featuring distressed paper textures.",
    };
  }
  if (norm.includes("gruha pravesha kannada")) {
    return {
      cleanTitle: "GRUHA PRAVESHA — KANNADA INVITE",
      kannadaTitle: "ಗೃಹ ಪ್ರವೇಶ ಸಮಾರಂಭ",
      description:
        "Bilingual Kannada ceremony invitation with floral lotus border art.",
    };
  }
  if (norm.includes("gruha pravesha")) {
    return {
      cleanTitle: "GRUHA PRAVESHA — INVITATION",
      description: "Housewarming ceremony invitation layout.",
    };
  }
  if (norm.includes("introducing baby")) {
    return {
      cleanTitle: "NAMING CEREMONY INVITATION",
      description: "Illustrated family announcement & celebration card.",
    };
  }
  if (norm.includes("shamant")) {
    return {
      cleanTitle: "SHAMANT & SRIVAIBAVA — WEDDING",
      description: "Bespoke ceremonial wedding invitation artwork.",
    };
  }
  if (norm === "engagement") {
    return {
      cleanTitle: "ENGAGEMENT CEREMONY INVITE",
      description: "Digital and print engagement announcement card.",
    };
  }
  if (norm.includes("wedding invitation video")) {
    return {
      cleanTitle: "WEDDING INVITATION MOTION REEL",
      description: "Animated motion invitation produced in 16:9 HD.",
    };
  }
  if (norm.includes("cream border certificate")) {
    return {
      cleanTitle: "CANVAS & CONSOLE — CERTIFICATE",
      description:
        "Official participation & recognition certificate for DSU CSE.",
    };
  }
  // Phone photography filenames (normalized spaces)
  if (norm.includes("1000051164")) {
    return {
      cleanTitle: "JATAYU SCULPTURE AT DAWN",
      stillCategory: "Light",
      location: "CHADAYAMANGALAM, KERALA",
      exif: "OnePlus LE2101 · 4.75mm · f/1.75 · 1/8000s · ISO 200",
    };
  }
  if (norm.includes("img 20251109")) {
    return {
      cleanTitle: "SANCTUM GOPURAM BY NIGHT",
      stillCategory: "Night",
      location: "SOUTH INDIA",
      exif: "Mobile Capture · Low-Light Temple Facade",
    };
  }
  if (norm.includes("20250206 183905")) {
    return {
      cleanTitle: "CRIMSON MARSH REFLECTION",
      stillCategory: "Silhouette",
      location: "OUTSKIRTS, KARNATAKA",
      exif: "OnePlus LE2101 · 4.75mm · f/1.75 · 1/160s · ISO 160",
    };
  }
  if (norm.includes("20251017 063905")) {
    return {
      cleanTitle: "SOLAR HAZE OVER VALLEY",
      stillCategory: "Light",
      location: "HAROHALLI, BENGALURU",
      exif: "OnePlus LE2101 · 4.75mm · f/1.75 · 1/6400s · ISO 100",
    };
  }
  if (norm.includes("20251106 175320")) {
    return {
      cleanTitle: "AMBER HORIZON TIDE",
      stillCategory: "Silhouette",
      location: "COASTAL KARNATAKA",
      exif: "OnePlus LE2101 · 4.75mm · f/1.75 · 1/2500s · ISO 100",
    };
  }
  if (norm.includes("20251207 215404")) {
    return {
      cleanTitle: "AMBER SODIUM ALLEY",
      stillCategory: "Night",
      location: "OLD BENGALURU",
      exif: "OnePlus LE2101 · 4.75mm · f/1.75 · 1/25s · ISO 1250",
    };
  }
  if (norm.includes("20260605 183936")) {
    return {
      cleanTitle: "FERRY AT LAST LIGHT",
      stillCategory: "Silhouette",
      location: "BACKWATERS, KARNATAKA",
      exif: "OnePlus 15R · 134mm eq · f/1.8 · 1/3200s · ISO 320",
    };
  }
  if (norm.includes("20260621 222013")) {
    return {
      cleanTitle: "HALEBIDU MONOLITH RELIEF",
      stillCategory: "Architecture",
      location: "BELUR / HALEBIDU",
      exif: "OnePlus 15R · 48mm eq · f/1.8 · 1/200s · ISO 80",
    };
  }
  if (norm.includes("20260624 210756")) {
    return {
      cleanTitle: "BYLAKUPPE GOLDEN MONASTERY",
      stillCategory: "Architecture",
      location: "BYLAKUPPE, COORG",
      exif: "OnePlus 15R · 35mm eq · f/1.8 · 1/4700s · ISO 80",
    };
  }
  if (norm.includes("img 1863")) {
    return {
      cleanTitle: "TWILIGHT HORIZON STUDY",
      stillCategory: "Silhouette",
      location: "KARNATAKA",
      exif: "HEIC Mobile Frame",
    };
  }
  if (norm.includes("20260622131108")) {
    return {
      cleanTitle: "BYLAKUPPE TEMPLE FACADE",
      stillCategory: "Architecture",
      location: "BYLAKUPPE, COORG",
      exif: "HEIC Mobile Frame",
    };
  }
  if (norm.includes("20260623121451")) {
    return {
      cleanTitle: "MONSOON CASCADE",
      stillCategory: "Light",
      location: "KARNATAKA HIGHLANDS",
      exif: "HEIC Mobile Frame",
    };
  }
  if (norm.includes("20260922182512")) {
    return {
      cleanTitle: "GOLDEN DUSK RAW STUDY",
      stillCategory: "Silhouette",
      location: "BENGALURU",
      exif: "10-Bit DNG Raw Frame",
    };
  }
  if (norm.includes("20260922183432")) {
    return {
      cleanTitle: "EVENING ATMOSPHERE STUDY",
      stillCategory: "Light",
      location: "BENGALURU",
      exif: "HEIC Mobile Frame",
    };
  }
  // Reels / Motion titles
  if (norm.includes("film making")) {
    return {
      cleanTitle: "ECHOES OF LUMIÈRE — FILMMAKING REEL",
      isPortraitVideo: true,
    };
  }
  if (norm.includes("filmclub") || norm.includes("filmdub")) {
    return {
      cleanTitle: "DSU FILM CLUB — ON SET REEL",
      isPortraitVideo: true,
    };
  }
  if (norm === "devhack") {
    return {
      cleanTitle: "DEVHACK — MOTION TEASER",
    };
  }
  if (norm.includes("timeline 1")) {
    return {
      cleanTitle: "TIMELINE 01 — 24FPS MASTER CUT",
    };
  }
  if (norm.includes("video generation from description")) {
    return {
      cleanTitle: "CONCEPT VISUALIZATION STUDY",
    };
  }

  return {
    cleanTitle: norm.toUpperCase(),
    stillCategory: "Light",
    location: row.project_name || "ARCHIVE",
    exif: row.exif_notes || "Cloud Media",
  };
}

let sharedPromise: Promise<MediaItemRecord[]> | null = null;

export async function fetchMediaItems(
  forceRefresh = false
): Promise<MediaItemRecord[]> {
  if (!forceRefresh && sharedPromise) {
    return sharedPromise;
  }

  const run = async (): Promise<MediaItemRecord[]> => {
    const supabase = getSupabaseClient();
    if (!supabase) return [];

    try {
      const { data, error } = await supabase
        .from("media_items")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (error || !Array.isArray(data)) {
        return [];
      }
      return data as MediaItemRecord[];
    } catch {
      return [];
    }
  };

  sharedPromise = run();
  return sharedPromise;
}

export function useLiveMediaItems() {
  const [items, setItems] = useState<MediaItemRecord[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetchMediaItems().then((rows) => {
      if (!active) return;
      setItems(rows);
      setLoaded(true);
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    });
    return () => {
      active = false;
    };
  }, []);

  return { items, loaded };
}
