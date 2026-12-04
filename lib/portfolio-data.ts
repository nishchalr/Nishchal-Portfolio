export interface HeroProject {
  id: string;
  index: string;
  title: string;
  category: string;
  subtitle: string;
  year: string;
  timecode: string;
  format: string;
  image: string;
  accentNote: string;
}

export interface NavItem {
  index: string;
  label: string;
  href: string;
}

export interface SelectedWorkItem {
  index: string;
  code: string;
  title: string;
  discipline: string;
  platform: string;
  year: string;
  url: string;
  previewImage: string;
  aspectTag: string;
}

export interface ComparisonFrame {
  id: string;
  code: string;
  title: string;
  caption: string;
  cameraSpecs: string;
  nlogSrc: string;
  gradedSrc: string;
}

export interface BtsFrame {
  id: string;
  code: string;
  title: string;
  detail: string;
  src: string;
  aspect: "landscape" | "portrait";
}

export type DesignCategory =
  | "All"
  | "Posters"
  | "Identities"
  | "Social & Invites";

export interface DesignWorkItem {
  id: string;
  index: string;
  title: string;
  kannadaTitle?: string;
  category: Exclude<DesignCategory, "All">;
  subLabel: string;
  year: string;
  dimensions: string;
  src: string;
  spanClass: string;
  description: string;
  credits: string;
}

export type StillCategory =
  | "All"
  | "Light"
  | "Silhouette"
  | "Architecture"
  | "Night";

export interface ContactStillItem {
  id: string;
  index: string;
  title: string;
  category: Exclude<StillCategory, "All">;
  tag: string;
  location: string;
  device: string;
  exif: string;
  src: string;
  aspectClass: string;
}

export const NAV_ITEMS: NavItem[] = [
  { index: "01", label: "FILMMAKER", href: "#filmmaker" },
  { index: "02", label: "WORKS", href: "#works" },
  { index: "03", label: "DESIGN", href: "#design" },
  { index: "04", label: "STILLS", href: "#stills" },
  { index: "05", label: "CONTACT", href: "#contact" },
];

export const CYCLING_WORDS = ["REALITY", "PERCEPTION", "MEMORY"] as const;

export const HERO_PROJECTS: HeroProject[] = [
  {
    id: "schrodingers-cat",
    index: "01",
    title: "SCHRÖDINGER'S CAT",
    category: "NARRATIVE SHORT FILM",
    subtitle: "Dead or Alive — Paradoxical Crime Thriller",
    year: "2026",
    timecode: "00:14:22:08",
    format: "2.39:1 ANAMORPHIC",
    image: "/frames/design-plate.jpg",
    accentNote: "POST-PRODUCTION",
  },
  {
    id: "astavakra",
    index: "02",
    title: "ASTAVAKRA",
    category: "SHORT FILM POSTER EXPERIMENT",
    subtitle: "Echoes of Lumière — Film Making Club × DSU",
    year: "2025",
    timecode: "00:11:04:19",
    format: "1.85:1 DCP",
    image: "/frames/cast-call.jpg",
    accentNote: "WRITTEN & DIRECTED",
  },
  {
    id: "chitramandira",
    index: "03",
    title: "CHITRAMANDIRA",
    category: "TYPOGRAPHY / TITLE IDENTITY",
    subtitle: "Cinema Title & Graphic Identity Study",
    year: "2025",
    timecode: "00:08:47:12",
    format: "35MM GRAPHIC",
    image: "/portfolio/design/chitramandira.jpg",
    accentNote: "IDENTITY",
  },
  {
    id: "devhack-3",
    index: "04",
    title: "DEVHACK 3.0",
    category: "EVENT / CAMPAIGN KEY ART",
    subtitle: "36-Hour National Level Hackathon — DSU",
    year: "2026",
    timecode: "00:03:36:00",
    format: "KEY ART / MOTION",
    image: "/frames/devhack-3.jpg",
    accentNote: "ART DIRECTION",
  },
];

export const CURSOR_TRAIL_FRAMES = [
  { src: "/portfolio/stills/still-02-dusk.jpg", code: "FRM // 0104" },
  { src: "/portfolio/design/astavakra-poster.jpg", code: "FRM // 0218" },
  { src: "/portfolio/stills/still-04-golden.jpg", code: "FRM // 0342" },
  { src: "/portfolio/design/schrodinger-casting.jpg", code: "FRM // 0419" },
  { src: "/portfolio/stills/still-07-boat.jpg", code: "FRM // 0507" },
  { src: "/portfolio/design/devhack-3.jpg", code: "FRM // 0611" },
  { src: "/portfolio/stills/still-11-pagoda.jpg", code: "FRM // 0724" },
  { src: "/portfolio/design/chitramandira.jpg", code: "FRM // 0803" },
];

export const MARQUEE_ITEMS = [
  "NISHCHAL GOWDA R",
  "FILMMAKER / DIRECTOR / SCREENWRITER / EDITOR / MUSICIAN",
  "SCHRÖDINGER'S CAT — POST-PRODUCTION",
  "ASTAVAKRA",
  "CHITRAMANDIRA",
  "DEVHACK 3.0",
  "1ST PLACE PIXEL PREMIERE — SAMBHRAM 2024 (RVITM)",
  "ECHOES OF LUMIÈRE — DSU",
];

export const FILMMAKER_PROFILE = {
  index: "01",
  sectionLabel: "01 / THE FILMMAKER",
  name: "NISHCHAL GOWDA R",
  roles: "FILMMAKER • DIRECTOR • SCREENWRITER • EDITOR • MUSICIAN",
  leadStatement:
    "I make films about what remains uncertain — where perception, memory and reality begin to collide.",
  bio: "I am drawn to stories that do not explain themselves completely. I use image, performance and sound to build tension, ambiguity and emotion — letting the audience discover meaning inside the frame.",
  currentProject: "SCHRÖDINGER'S CAT — SHORT FILM",
  currentRole: "Director + Writer • Post-production",
  academicTitle: "4TH YEAR B.TECH — COMPUTER SCIENCE & ENGINEERING",
  institution: "DAYANANDA SAGAR UNIVERSITY",
  portraitSrc: "/portfolio/portrait/nishchal-portrait.jpg",
};

export const COMPLETE_ARCHIVE_URL =
  "https://drive.google.com/drive/folders/1MYWuFZuMC3ouAvOVQlIHgVYAAV2wQd2s?usp=sharing";

export const SELECTED_WORKS: SelectedWorkItem[] = [
  {
    index: "01",
    code: "SELECTED WORK / 01",
    title: "CIRCULAR FRAME STUDY",
    discipline: "Direction • Cinematography • Edit",
    platform: "WATCH ON INSTAGRAM",
    year: "2025",
    url: "https://www.instagram.com/reel/DdV9gEwlLz_/?stkn=MzRlODBiNWFlZA==",
    previewImage: "/portfolio/works/work-01.jpg",
    aspectTag: "9:16 REEL",
  },
  {
    index: "02",
    code: "SELECTED WORK / 02",
    title: "DEVHACK MOTION REEL",
    discipline: "Creative Direction • Visual Rhythm",
    platform: "WATCH ON INSTAGRAM",
    year: "2025",
    url: "https://www.instagram.com/reel/DCa7RHxztJC/?stkn=MzRlODBiNWFlZA==",
    previewImage: "/portfolio/works/work-02.jpg",
    aspectTag: "EVENT FILM",
  },
  {
    index: "03",
    code: "SELECTED WORK / 03",
    title: "DEVHACK 2.0 TEASER CUT",
    discipline: "Editing • Sound Design • Typography",
    platform: "WATCH ON INSTAGRAM",
    year: "2025",
    url: "https://www.instagram.com/reel/DD4tX2FTFJI/?stkn=MzRlODBiNWFlZA==",
    previewImage: "/portfolio/works/work-03.jpg",
    aspectTag: "PROMO EDIT",
  },
  {
    index: "04",
    code: "SELECTED WORK / 04",
    title: "ECHOES OF LUMIÈRE SHOWCASE",
    discipline: "Direction • Club Production • Camera",
    platform: "WATCH ON INSTAGRAM",
    year: "2025",
    url: "https://www.instagram.com/reel/Dc0Mjc7CCmJ/?stkn=Z2dncXgwa2lzOTF3",
    previewImage: "/portfolio/works/work-04.jpg",
    aspectTag: "DSU FILM CLUB",
  },
  {
    index: "05",
    code: "SELECTED WORK / 05",
    title: "TIMELINE 01 — VISUAL STUDY",
    discipline: "24FPS Cut • Color • Sound",
    platform: "WATCH ON INSTAGRAM",
    year: "2026",
    url: "https://www.instagram.com/reel/DOKmFCKk-86/?stkn=MTF0NXQ3Zmtpdmt6MQ==",
    previewImage: "/portfolio/works/work-05.jpg",
    aspectTag: "24FPS CUT",
  },
];

export const SCHRODINGER_CASE_STUDY = {
  title: "SCHRÖDINGER'S CAT",
  kannadaTitle: "ಶ್ರೋಡಿಂಗರ್'ಸ್ ಕ್ಯಾಟ್",
  tagline: "A PARADOXICAL CRIME THRILLER.",
  description:
    "Directed and written by Nishchal Gowda R. The film explores perception, uncertainty and the possibility that what appears to be the truth may be only one version of it. The project is currently in post-production.",
  role: "DIRECTOR + WRITER",
  status: "POST-PRODUCTION",
  titleCards: {
    english: "/portfolio/frames/title-en.jpg",
    kannada: "/portfolio/frames/title-kn.jpg",
  },
  frames: [
    {
      id: "frame-01",
      code: "FRAME / 01",
      title: "THRESHOLD SILHOUETTE",
      caption: "Doorway key light cut — N-Log capture vs. print contrast grade",
      cameraSpecs: "N-LOG 10-BIT // 24FPS // INTERIOR KEY",
      nlogSrc: "/portfolio/frames/frame-01-nlog.jpg",
      gradedSrc: "/portfolio/frames/frame-01-graded.jpg",
    },
    {
      id: "frame-02",
      code: "FRAME / 02",
      title: "SUSPENDED AFTERMATH",
      caption: "Wide living room blocking — neutral flat capture vs. warm shadow curve",
      cameraSpecs: "N-LOG 10-BIT // 24FPS // 35MM EQUIV",
      nlogSrc: "/portfolio/frames/frame-02-nlog.jpg",
      gradedSrc: "/portfolio/frames/frame-02-graded.jpg",
    },
    {
      id: "frame-03",
      code: "FRAME / 03",
      title: "CRIMSON EVIDENCE",
      caption: "Overhead floor motif — log crimson saturation recovery",
      cameraSpecs: "N-LOG 10-BIT // 24FPS // TOP-DOWN",
      nlogSrc: "/portfolio/frames/frame-03-nlog.jpg",
      gradedSrc: "/portfolio/frames/frame-03-graded.jpg",
    },
    {
      id: "frame-04",
      code: "FRAME / 04",
      title: "MIRROR PERCEPTION",
      caption: "Framed reflection — optical skin-tone & teal-shadow separation",
      cameraSpecs: "N-LOG 10-BIT // 24FPS // 50MM",
      nlogSrc: "/portfolio/frames/frame-04-nlog.jpg",
      gradedSrc: "/portfolio/frames/frame-04-graded.jpg",
    },
    {
      id: "frame-05",
      code: "FRAME / 05",
      title: "OBSERVATION BEAM",
      caption: "Tight eye-line cut — micro-contrast along single light shaft",
      cameraSpecs: "N-LOG 10-BIT // 24FPS // CLOSE-UP",
      nlogSrc: "/portfolio/frames/frame-05-nlog.jpg",
      gradedSrc: "/portfolio/frames/frame-05-graded.jpg",
    },
  ] satisfies ComparisonFrame[],
  bts: [
    {
      id: "bts-01",
      code: "BTS / 01",
      title: "HANDHELD CAMERA BLOCKING",
      detail: "Low-angle floor rigging & live headphone audio monitoring on set",
      src: "/portfolio/bts/bts-05.jpg",
      aspect: "landscape",
    },
    {
      id: "bts-02",
      code: "BTS / 02",
      title: "CRIMSON FLOOR STAGING",
      detail: "Overhead staging & practical props before rolling",
      src: "/portfolio/bts/bts-02.jpg",
      aspect: "portrait",
    },
    {
      id: "bts-03",
      code: "BTS / 03",
      title: "TWO-SHOT TENSION",
      detail: "Foreground-background depth alignment on the living room set",
      src: "/portfolio/bts/bts-03.jpg",
      aspect: "portrait",
    },
    {
      id: "bts-04",
      code: "BTS / 04",
      title: "COBALT CURTAIN MOTIF",
      detail: "Practical color spill and negative fill tests",
      src: "/portfolio/bts/bts-04.jpg",
      aspect: "portrait",
    },
    {
      id: "bts-05",
      code: "BTS / 05",
      title: "TUNGSTEN KEY SETUP",
      detail: "Full room tungsten practicals & dramatic floor falloff",
      src: "/portfolio/bts/bts-01.jpg",
      aspect: "landscape",
    },
  ] satisfies BtsFrame[],
};

export const DESIGN_WORKS: DesignWorkItem[] = [
  {
    id: "devhack-3",
    index: "01",
    title: "DEVHACK 3.0",
    category: "Posters",
    subLabel: "EVENT / CAMPAIGN",
    year: "2026",
    dimensions: "18×24 KEY ART",
    src: "/portfolio/design/devhack-3.jpg",
    spanClass: "md:col-span-2 md:row-span-2",
    description:
      "Flagship event key art for Dayananda Sagar University's 36-hour national-level hackathon, pairing distressed disc photography, live flame textures, and condensed display typography.",
    credits: "Art Direction, Poster Design & Visual System — Nishchal Gowda R",
  },
  {
    id: "beyond-freelancing",
    index: "02",
    title: "BEYOND FREELANCING",
    category: "Posters",
    subLabel: "WORKSHOP POSTER",
    year: "2026",
    dimensions: "A3 EDITORIAL",
    src: "/portfolio/design/beyond-freelancing.jpg",
    spanClass: "md:col-span-1 md:row-span-2",
    description:
      "FSD Club workshop campaign poster blending halftone retro hardware, barcode rhythm, and structured editorial hierarchy.",
    credits: "Poster Design — Dept. CSE FSD Club × DSU",
  },
  {
    id: "at-risk",
    index: "03",
    title: "AT RISK",
    category: "Identities",
    subLabel: "TYPOGRAPHY STUDY",
    year: "2025",
    dimensions: "1:1 TITLE ART",
    src: "/portfolio/design/at-risk.jpg",
    spanClass: "md:col-span-1 md:row-span-1",
    description:
      "Stark red-and-bone typographic tension study exploring negative space and vertical imbalance.",
    credits: "Typography & Direction — Nishchal Gowda R",
  },
  {
    id: "chitramandira",
    index: "04",
    title: "CHITRAMANDIRA",
    kannadaTitle: "ಚಿತ್ರಮಂದಿರ",
    category: "Identities",
    subLabel: "TYPOGRAPHY / TITLE",
    year: "2025",
    dimensions: "1:1 WORDMARK",
    src: "/portfolio/design/chitramandira.jpg",
    spanClass: "md:col-span-1 md:row-span-1",
    description:
      "Cinema title emblem uniting bold extruded retro-Indian theater lettering with a crimson optical sun disc and analog print distress.",
    credits: "Identity & Title Design — Nishchal Gowda R",
  },
  {
    id: "raga",
    index: "05",
    title: "RAGA",
    kannadaTitle: "ರಾಗ",
    category: "Identities",
    subLabel: "VISUAL COMPOSITION",
    year: "2025",
    dimensions: "1:1 ARTWORK",
    src: "/portfolio/design/raga.jpg",
    spanClass: "md:col-span-1 md:row-span-1",
    description:
      "Visual composition juxtaposing classical South Asian iconography with high-luminance grotesque display typography.",
    credits: "Visual Composition — Nishchal Gowda R",
  },
  {
    id: "shabda",
    index: "06",
    title: "SHABDA",
    kannadaTitle: "ಶಬ್ದ",
    category: "Identities",
    subLabel: "IDENTITY / LOGO",
    year: "2025",
    dimensions: "CREST MARK",
    src: "/portfolio/design/shabda.jpg",
    spanClass: "md:col-span-1 md:row-span-1",
    description:
      "Symmetrical emblem and crimson title mark built around acoustic resonance and stark metal-engraved wing geometry.",
    credits: "Identity / Logo — Nishchal Gowda R",
  },
  {
    id: "au-legion",
    index: "07",
    title: "AU - THE LEGION",
    category: "Identities",
    subLabel: "IDENTITY / LOGO",
    year: "2025",
    dimensions: "GOLD ELEMENT 79",
    src: "/portfolio/design/au-legion.jpg",
    spanClass: "md:col-span-1 md:row-span-1",
    description:
      "Brushed metallic gold emblem anchored on Periodic Element 79 (Au), crafted with bevelled architectural geometry.",
    credits: "Logo Design — Nishchal Gowda R",
  },
  {
    id: "schrodinger-casting",
    index: "08",
    title: "SCHRÖDINGER'S CAT",
    kannadaTitle: "ಶ್ರೋಡಿಂಗರ್'ಸ್ ಕ್ಯಾಟ್",
    category: "Posters",
    subLabel: "CASTING & FILM POSTER",
    year: "2026",
    dimensions: "4:5 FILM POSTER",
    src: "/portfolio/design/schrodinger-casting.jpg",
    spanClass: "md:col-span-1 md:row-span-2",
    description:
      "Casting and promotional artwork developed for the short-film production — featuring the paradoxical Dead or Alive motif and creator's note.",
    credits: "Written, Directed & Designed by Nishchal Gowda R",
  },
  {
    id: "astavakra-poster",
    index: "09",
    title: "ASTAVAKRA",
    kannadaTitle: "ಅಷ್ಟಾವಕ್ರ",
    category: "Posters",
    subLabel: "SHORT-FILM POSTER",
    year: "2025",
    dimensions: "1:1 CAST CALL",
    src: "/portfolio/design/astavakra-poster.jpg",
    spanClass: "md:col-span-1 md:row-span-1",
    description:
      "An unfinished short-film poster experiment pairing CRT SMPTE color bars with bold condensed title work for Echoes of Lumière.",
    credits: "Written & Directed by Nishchal G R",
  },
  {
    id: "schrodinger-title-kn",
    index: "10",
    title: "SCHRÖDINGER'S CAT — BILINGUAL TITLES",
    kannadaTitle: "ಶ್ರೋಡಿಂಗರ್'ಸ್ ಕ್ಯಾಟ್",
    category: "Identities",
    subLabel: "ENGLISH & KANNADA TITLE",
    year: "2026",
    dimensions: "16:9 TITLE CARD",
    src: "/portfolio/frames/title-kn.jpg",
    spanClass: "md:col-span-2 md:row-span-1",
    description:
      "Custom extruded Kannada & English bilingual main title cards engineered for theatrical opening credits.",
    credits: "Bilingual Title Typography — Nishchal Gowda R",
  },
  {
    id: "unlocked-poster",
    index: "11",
    title: "UNLOCK.ED QUIZ",
    category: "Posters",
    subLabel: "CAMPUS EVENT POSTER",
    year: "2025",
    dimensions: "A3 PRINT",
    src: "/portfolio/design/unlocked-poster.jpg",
    spanClass: "md:col-span-1 md:row-span-1",
    description:
      "National Technology Day quiz poster for Dept. of CSE & FSD Club built with distressed paper grain and bold stencil headings.",
    credits: "Poster Design — Nishchal Gowda R",
  },
  {
    id: "invite-wedding",
    index: "12",
    title: "SHAMANT & SRIVAIBAVA",
    category: "Social & Invites",
    subLabel: "WEDDING INVITATION",
    year: "2025",
    dimensions: "BESPOKE INVITE",
    src: "/portfolio/design/invite-wedding.jpg",
    spanClass: "md:col-span-1 md:row-span-1",
    description:
      "Custom illustrated ceremonial wedding invitation balancing traditional Indian motifs with clean editorial typography.",
    credits: "Invitation Artwork — Nishchal Gowda R",
  },
  {
    id: "invite-gruha",
    index: "13",
    title: "GRUHA PRAVESHA",
    kannadaTitle: "ಗೃಹ ಪ್ರವೇಶ ಸಮಾರಂಭ",
    category: "Social & Invites",
    subLabel: "KANNADA CEREMONY CARD",
    year: "2025",
    dimensions: "BILINGUAL PRINT",
    src: "/portfolio/design/invite-gruha.jpg",
    spanClass: "md:col-span-1 md:row-span-1",
    description:
      "Bilingual Kannada and English housewarming ceremony invitation featuring hand-balanced botanical lotus borders and classic Devanahalli venue details.",
    credits: "Bilingual Layout & Illustration — Nishchal Gowda R",
  },
  {
    id: "invite-engagement",
    index: "14",
    title: "ENGAGEMENT CEREMONY",
    category: "Social & Invites",
    subLabel: "DIGITAL & PRINT INVITE",
    year: "2025",
    dimensions: "SOCIAL INVITE",
    src: "/portfolio/design/invite-engagement.jpg",
    spanClass: "md:col-span-1 md:row-span-1",
    description:
      "Celebration invitation card designed for digital distribution and archival print.",
    credits: "Design & Typography — Nishchal Gowda R",
  },
];

export const PHOTO_STILLS: ContactStillItem[] = [
  {
    id: "still-01",
    index: "01",
    title: "JATAYU SCULPTURE AT DAWN",
    category: "Light",
    tag: "LIGHT / LANDSCAPE",
    location: "CHADAYAMANGALAM, KERALA",
    device: "OnePlus LE2101",
    exif: "4.75mm · f/1.75 · 1/4000s · ISO 100",
    src: "/portfolio/stills/still-01-jatayu.jpg",
    aspectClass: "aspect-[3/4]",
  },
  {
    id: "still-02",
    index: "02",
    title: "CRIMSON MARSH REFLECTION",
    category: "Silhouette",
    tag: "SILHOUETTE / LANDSCAPE",
    location: "OUTSKIRTS, KARNATAKA",
    device: "OnePlus LE2101",
    exif: "4.75mm · f/1.75 · 1/160s · ISO 160",
    src: "/portfolio/stills/still-02-dusk.jpg",
    aspectClass: "aspect-[3/4]",
  },
  {
    id: "still-03",
    index: "03",
    title: "WOODLAND ARACHNID STUDY",
    category: "Light",
    tag: "NATURE / DETAIL",
    location: "WESTERN GHATS TRAIL",
    device: "OnePlus LE2101",
    exif: "4.75mm · f/1.75 · 1/2500s · ISO 100",
    src: "/portfolio/stills/still-03-spider.jpg",
    aspectClass: "aspect-[9/16]",
  },
  {
    id: "still-04",
    index: "04",
    title: "SOLAR HAZE OVER VALLEY",
    category: "Light",
    tag: "GOLDEN HOUR",
    location: "HAROHALLI, BENGALURU",
    device: "OnePlus LE2101",
    exif: "4.75mm · f/1.75 · 1/6400s · ISO 100",
    src: "/portfolio/stills/still-04-golden.jpg",
    aspectClass: "aspect-[3/4]",
  },
  {
    id: "still-05",
    index: "05",
    title: "AMBER HORIZON TIDE",
    category: "Silhouette",
    tag: "SUNSET / WATER",
    location: "COASTAL KARNATAKA",
    device: "OnePlus LE2101",
    exif: "4.75mm · f/1.75 · 1/8000s · ISO 200",
    src: "/portfolio/stills/still-05-ocean.jpg",
    aspectClass: "aspect-[3/4]",
  },
  {
    id: "still-06",
    index: "06",
    title: "AMBER SODIUM ALLEY",
    category: "Night",
    tag: "NIGHT / STREET",
    location: "OLD BENGALURU",
    device: "OnePlus LE2101",
    exif: "4.75mm · f/1.75 · 1/25s · ISO 1250",
    src: "/portfolio/stills/still-06-night-street.jpg",
    aspectClass: "aspect-[9/16]",
  },
  {
    id: "still-07",
    index: "07",
    title: "FERRY AT LAST LIGHT",
    category: "Silhouette",
    tag: "SUNSET / SILHOUETTE",
    location: "BACKWATERS, KARNATAKA",
    device: "OnePlus 15R",
    exif: "134mm eq · f/1.8 · 1/3200s · ISO 320",
    src: "/portfolio/stills/still-07-boat.jpg",
    aspectClass: "aspect-[3/4]",
  },
  {
    id: "still-08",
    index: "08",
    title: "MONOLITH STONE RELIEF",
    category: "Architecture",
    tag: "ARCHITECTURE / MONUMENT",
    location: "BELUR / HALEBIDU",
    device: "OnePlus 15R",
    exif: "48mm eq · f/1.8 · 1/200s · ISO 80",
    src: "/portfolio/stills/still-08-monument.jpg",
    aspectClass: "aspect-[3/4]",
  },
  {
    id: "still-09",
    index: "09",
    title: "MONSOON CASCADE",
    category: "Light",
    tag: "LANDSCAPE / WATERFALL",
    location: "KARNATAKA HIGHLANDS",
    device: "OnePlus 15R",
    exif: "35mm eq · f/1.8 · 1/4700s · ISO 80",
    src: "/portfolio/stills/still-09-waterfall.jpg",
    aspectClass: "aspect-[4/5]",
  },
  {
    id: "still-10",
    index: "10",
    title: "SANCTUM GOPURAM BY NIGHT",
    category: "Night",
    tag: "NIGHT / TEMPLE",
    location: "SOUTH INDIA",
    device: "OnePlus LE2101",
    exif: "4.75mm · f/1.75 · 1/50s · ISO 3200",
    src: "/portfolio/stills/still-10-temple-night.jpg",
    aspectClass: "aspect-[3/4]",
  },
  {
    id: "still-11",
    index: "11",
    title: "NAMDROLING GOLDEN ROOF",
    category: "Architecture",
    tag: "ARCHITECTURE / TEMPLE",
    location: "BYLAKUPPE, COORG",
    device: "OnePlus 15R",
    exif: "35mm eq · f/1.8 · 1/4700s · ISO 80",
    src: "/portfolio/stills/still-11-pagoda.jpg",
    aspectClass: "aspect-square",
  },
];

export const WRITER_DATA = {
  screenplaysCount: "03",
  ideasCount: "13+",
  statement:
    "I write stories built around contradictions, perception, tension and the possibility that what we believe is not what happened.",
  influences: [
    { index: "01", title: "THE GODFATHER I & II" },
    { index: "02", title: "SCARFACE" },
    { index: "03", title: "SCHINDLER'S LIST" },
    { index: "04", title: "PULP FICTION" },
    { index: "05", title: "MEMENTO" },
    { index: "06", title: "FIGHT CLUB" },
    { index: "07", title: "DUNE" },
    { index: "08", title: "THE SHAWSHANK REDEMPTION" },
    { index: "09", title: "SHUTTER ISLAND" },
    { index: "10", title: "THE USUAL SUSPECTS" },
  ],
};

export const MILESTONES_DATA = {
  pixelPremiere: {
    badge: "PIXEL PREMIERE — SAMBHRAM 2024",
    award: "1ST PLACE - SHORT FILM CONTEST",
    venue: "RVITM · TEAM LUMINA",
    image: "/portfolio/milestones/pixel-premiere.jpg",
  },
  echoesOfLumiere: {
    title: "ECHOES OF LUMIÈRE",
    subtitle: "FILMMAKING CLUB • DAYANANDA SAGAR UNIVERSITY",
    image: "/portfolio/milestones/echoes-lumiere.jpg",
  },
  otherCreativeWork:
    "Poster design • visual identity • social creatives • editing • sound • music",
  academicProfile: {
    degree: "4TH YEAR B.TECH",
    major: "COMPUTER SCIENCE & ENGINEERING",
    university: "DAYANANDA SAGAR UNIVERSITY",
  },
};
