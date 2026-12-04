import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const ROOT = process.cwd();
const MEDIA_ROOT = path.join(ROOT, "Media", "Portfolio");

function loadEnvLocal() {
  const envPath = path.join(ROOT, ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const CLOUDINARY_CLOUD_NAME =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "xajxxoqa";
const CLOUDINARY_UPLOAD_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "portfolio_unsigned";

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const FOLDER_MAPPINGS = [
  {
    match: ["social media content"],
    category: "film_still",
    sub_tag: "SOCIAL & REELS",
    project_name: "Selected Reels & Motion",
  },
  {
    match: ["first place at pixel premier for short film at sambhram 2024"],
    category: "film_still",
    sub_tag: "AWARD WINNER",
    project_name: "Team Lumina — Pixel Premier 2024",
  },
  {
    match: ["design"],
    category: "poster",
    sub_tag: "DESIGN",
    project_name: "Visual Design Archive",
  },
  {
    match: ["promotional posters"],
    category: "poster",
    sub_tag: "POSTERS",
    project_name: "Promotional Posters",
  },
  {
    match: ["marketing logos"],
    category: "identity",
    sub_tag: "LOGOS & IDENTITY",
    project_name: "Brand & Title Identities",
  },
  {
    match: ["invitation cards"],
    category: "identity",
    sub_tag: "INVITATIONS",
    project_name: "Ceremonial Invitations",
  },
  {
    match: ["photos clicked on phone"],
    category: "photography",
    sub_tag: "PHONE PHOTOGRAPHY",
    project_name: "Phone Photography Contact Sheet",
  },
  {
    match: ["certificates", "cirtificates"],
    category: "bts",
    sub_tag: "CERTIFICATES",
    project_name: "Academic & Event Certificates",
  },
];

const SUPPORTED_EXTS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".heic",
  ".dng",
  ".mp4",
  ".mov",
  ".m4v",
  ".webm",
  ".pdf",
]);

function formatTitle(filename) {
  const base = path.basename(filename, path.extname(filename));
  return base.replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();
}

function getMappingForFolder(folderName) {
  const norm = folderName.trim().toLowerCase();
  return FOLDER_MAPPINGS.find((entry) => entry.match.includes(norm)) ?? null;
}

function guessMimeType(ext) {
  switch (ext.toLowerCase()) {
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".png":
      return "image/png";
    case ".webp":
      return "image/webp";
    case ".gif":
      return "image/gif";
    case ".heic":
      return "image/heic";
    case ".dng":
      return "image/x-adobe-dng";
    case ".mp4":
    case ".m4v":
      return "video/mp4";
    case ".mov":
      return "video/quicktime";
    case ".webm":
      return "video/webm";
    case ".pdf":
      return "application/pdf";
    default:
      return "application/octet-stream";
  }
}

async function uploadToCloudinary(filePath, fileName, folderTag) {
  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`;
  const stat = fs.statSync(filePath);
  const ext = path.extname(fileName);
  const mimeType = guessMimeType(ext);
  const CHUNK_SIZE = 18 * 1024 * 1024; // 18MB chunks for large uploads

  if (stat.size <= CHUNK_SIZE) {
    const fileBlob = await fs.openAsBlob(filePath, { type: mimeType });
    const form = new FormData();
    form.append("file", fileBlob, fileName);
    form.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    form.append("folder", `nishchal-portfolio/${folderTag.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`);

    const res = await fetch(endpoint, { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || `HTTP ${res.status}`);
    }
    return data;
  }

  // Chunked upload for >18MB files
  const uniqueId = `node-${crypto.randomUUID()}`;
  const fd = fs.openSync(filePath, "r");
  let offset = 0;
  let lastData = null;

  try {
    while (offset < stat.size) {
      const end = Math.min(offset + CHUNK_SIZE, stat.size);
      const len = end - offset;
      const buf = Buffer.allocUnsafe(len);
      fs.readSync(fd, buf, 0, len, offset);

      const form = new FormData();
      form.append("file", new Blob([buf], { type: mimeType }), fileName);
      form.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
      form.append("folder", `nishchal-portfolio/${folderTag.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`);

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "X-Unique-Upload-Id": uniqueId,
          "Content-Range": `bytes ${offset}-${end - 1}/${stat.size}`,
        },
        body: form,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || `Chunk HTTP ${res.status}`);
      }
      lastData = data;
      offset = end;
    }
  } finally {
    fs.closeSync(fd);
  }

  return lastData;
}

async function main() {
  if (!fs.existsSync(MEDIA_ROOT)) {
    console.error(`Media root not found: ${MEDIA_ROOT}`);
    process.exit(1);
  }

  const dirs = fs
    .readdirSync(MEDIA_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory());

  const queue = [];
  for (const dir of dirs) {
    const mapping = getMappingForFolder(dir.name);
    if (!mapping) {
      console.warn(`Skipping unmapped folder: ${dir.name}`);
      continue;
    }
    const fullDir = path.join(MEDIA_ROOT, dir.name);
    const files = fs
      .readdirSync(fullDir, { withFileTypes: true })
      .filter((f) => f.isFile() && SUPPORTED_EXTS.has(path.extname(f.name).toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name));

    for (const file of files) {
      queue.push({
        folderName: dir.name,
        fileName: file.name,
        filePath: path.join(fullDir, file.name),
        ...mapping,
      });
    }
  }

  console.log(`Found ${queue.length} media files across ${dirs.length} folders.`);

  const results = { uploaded: 0, inserted: 0, failed: [] };

  for (let i = 0; i < queue.length; i++) {
    const item = queue[i];
    const sortOrder = i + 1;
    const sizeMB = (fs.statSync(item.filePath).size / (1024 * 1024)).toFixed(2);
    const title = formatTitle(item.fileName);
    const ext = path.extname(item.fileName).replace(".", "").toUpperCase();
    const exifNotes = `${item.folderName} · ${ext} (${sizeMB} MB)`;

    process.stdout.write(`[${sortOrder}/${queue.length}] Uploading ${item.folderName}/${item.fileName} (${sizeMB} MB)... `);

    try {
      const cloudRes = await uploadToCloudinary(
        item.filePath,
        item.fileName,
        item.sub_tag
      );
      const secureUrl = cloudRes?.secure_url;
      if (!secureUrl) {
        throw new Error("Cloudinary did not return secure_url");
      }
      results.uploaded++;
      console.log(`OK -> ${secureUrl}`);

      const { error: dbError } = await supabase.from("media_items").insert([
        {
          title,
          category: item.category,
          sub_tag: item.sub_tag,
          project_name: item.project_name,
          image_url: secureUrl,
          exif_notes: exifNotes,
          sort_order: sortOrder,
        },
      ]);

      if (dbError) {
        throw new Error(`Supabase insert failed: ${dbError.message}`);
      }
      results.inserted++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.log(`FAILED -> ${msg}`);
      results.failed.push({
        file: `${item.folderName}/${item.fileName}`,
        sizeMB,
        reason: msg,
      });
    }
  }

  console.log("\n=== UPLOAD SUMMARY ===");
  console.log(`Total scanned: ${queue.length}`);
  console.log(`Cloudinary uploaded: ${results.uploaded}`);
  console.log(`Supabase inserted: ${results.inserted}`);
  console.log(`Failed: ${results.failed.length}`);
  if (results.failed.length > 0) {
    console.table(results.failed);
  }
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
