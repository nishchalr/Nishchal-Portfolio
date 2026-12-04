"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import { CldUploadWidget } from "next-cloudinary";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Inbox,
  LogOut,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { ApertureLogo } from "@/components/ApertureLogo";
import { AdminLoginSlate } from "@/components/admin/AdminLoginSlate";
import { MediaPreview } from "@/components/MediaPreview";
import { cloudinaryConfig } from "@/lib/cloudinary";
import {
  enrichMediaMeta,
  isVideoUrl,
  type MediaItemRecord,
} from "@/lib/media-items";
import { getSupabaseClient } from "@/lib/supabase";

interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  organization: string | null;
  project_type: string | null;
  message: string;
  created_at: string;
}

interface UploadQueueLog {
  id: string;
  fileName: string;
  status: "uploading" | "done" | "error";
  detail: string;
}

const CATEGORY_OPTIONS = [
  { value: "film_still", label: "film_still — Film Stills & Reels" },
  { value: "bts", label: "bts — Behind The Scenes & Certificates" },
  { value: "poster", label: "poster — Posters & Visual Design" },
  { value: "identity", label: "identity — Logos, Titles & Invitations" },
  { value: "photography", label: "photography — Phone Photography" },
] as const;

const SUB_TAG_PRESETS = [
  "N-LOG",
  "SOCIAL & REELS",
  "AWARD WINNER",
  "POSTERS",
  "DESIGN",
  "LOGOS & IDENTITY",
  "INVITATIONS",
  "LIGHT",
  "SILHOUETTE",
  "ARCHITECTURE",
  "NIGHT",
  "CERTIFICATES",
];

function formatTitleFromFilename(name: string): string {
  return name
    .replace(/\.[^.]+$/, "")
    .replace(/[_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function AdminPage() {
  const supabase = useMemo(() => getSupabaseClient(), []);

  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(() => !supabase);

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<"media" | "inquiries">("media");
  const [mediaItems, setMediaItems] = useState<MediaItemRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  // Media filter + inline sort editing state
  const [mediaFilter, setMediaFilter] = useState<string>("all");
  const [sortDrafts, setSortDrafts] = useState<Record<string, number>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  // Upload metadata state
  const [uploadCategory, setUploadCategory] = useState<string>("film_still");
  const [uploadSubTag, setUploadSubTag] = useState<string>("N-LOG");
  const [uploadProjectName, setUploadProjectName] = useState<string>(
    "Schrödinger's Cat"
  );
  const [uploadTitleOverride, setUploadTitleOverride] = useState<string>("");
  const [uploadExifNotes, setUploadExifNotes] = useState<string>("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadLogs, setUploadLogs] = useState<UploadQueueLog[]>([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadMetaRef = useRef({
    category: uploadCategory,
    subTag: uploadSubTag,
    projectName: uploadProjectName,
    titleOverride: uploadTitleOverride,
    exifNotes: uploadExifNotes,
  });

  useEffect(() => {
    uploadMetaRef.current = {
      category: uploadCategory,
      subTag: uploadSubTag,
      projectName: uploadProjectName,
      titleOverride: uploadTitleOverride,
      exifNotes: uploadExifNotes,
    };
  }, [
    uploadCategory,
    uploadSubTag,
    uploadProjectName,
    uploadTitleOverride,
    uploadExifNotes,
  ]);

  const loadDashboardData = useCallback(async () => {
    if (!supabase) return;
    setLoadingData(true);
    setDataError(null);

    try {
      const [mediaRes, inquiryRes] = await Promise.all([
        supabase
          .from("media_items")
          .select("*")
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false }),
        supabase
          .from("inquiries")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

      if (mediaRes.error) {
        setDataError(`media_items: ${mediaRes.error.message}`);
      } else {
        const rows = (mediaRes.data ?? []) as MediaItemRecord[];
        setMediaItems(rows);
        const drafts: Record<string, number> = {};
        for (const r of rows) {
          drafts[r.id] = r.sort_order ?? 0;
        }
        setSortDrafts(drafts);
      }

      if (inquiryRes.error) {
        setDataError((prev) =>
          prev
            ? `${prev} | inquiries: ${inquiryRes.error.message}`
            : `inquiries: ${inquiryRes.error.message}`
        );
      } else {
        setInquiries((inquiryRes.data ?? []) as InquiryRecord[]);
      }
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : "Failed to load admin records."
      );
    } finally {
      setLoadingData(false);
    }
  }, [supabase]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session ?? null);
      setAuthReady(true);
      if (data.session) {
        void loadDashboardData();
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession ?? null);
      if (nextSession) {
        void loadDashboardData();
      } else {
        setMediaItems([]);
        setInquiries([]);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, loadDashboardData]);

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!supabase) {
      setLoginError("Supabase client is not configured.");
      return;
    }
    setLoginError(null);
    setSigningIn(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) {
        setLoginError(error.message);
      }
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const insertMediaRecord = useCallback(
    async (
      secureUrl: string,
      fallbackTitle: string,
      overrideOrder?: number
    ) => {
      if (!supabase) throw new Error("Supabase not initialized.");
      const meta = uploadMetaRef.current;
      const nextSort =
        overrideOrder ??
        (mediaItems.length > 0
          ? Math.max(...mediaItems.map((m) => m.sort_order ?? 0)) + 1
          : 1);

      const { data, error } = await supabase
        .from("media_items")
        .insert([
          {
            title: meta.titleOverride.trim() || fallbackTitle,
            category: meta.category,
            sub_tag: meta.subTag.trim() || null,
            project_name: meta.projectName.trim() || null,
            image_url: secureUrl,
            exif_notes: meta.exifNotes.trim() || null,
            sort_order: nextSort,
          },
        ])
        .select("*")
        .single();

      if (error) {
        throw new Error(error.message);
      }

      if (data) {
        const created = data as MediaItemRecord;
        setMediaItems((prev) => [...prev, created]);
        setSortDrafts((prev) => ({
          ...prev,
          [created.id]: created.sort_order ?? nextSort,
        }));
      }
    },
    [supabase, mediaItems]
  );

  const handleFilesUpload = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    const cloudName = cloudinaryConfig.cloudName || "xajxxoqa";
    const preset = cloudinaryConfig.uploadPreset || "portfolio_unsigned";
    const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`;

    let baseSort =
      mediaItems.length > 0
        ? Math.max(...mediaItems.map((m) => m.sort_order ?? 0)) + 1
        : 1;

    for (const file of fileArray) {
      const logId = `${file.name}-${Date.now()}-${Math.random()}`;
      setUploadLogs((prev) => [
        {
          id: logId,
          fileName: file.name,
          status: "uploading",
          detail: "Uploading to Cloudinary...",
        },
        ...prev.slice(0, 11),
      ]);

      try {
        const form = new FormData();
        form.append("file", file);
        form.append("upload_preset", preset);

        const res = await fetch(endpoint, { method: "POST", body: form });
        const payload = await res.json();
        if (!res.ok || !payload?.secure_url) {
          throw new Error(
            payload?.error?.message || `Upload failed (${res.status})`
          );
        }

        const assignedOrder = baseSort++;
        await insertMediaRecord(
          payload.secure_url as string,
          formatTitleFromFilename(file.name),
          assignedOrder
        );

        setUploadLogs((prev) =>
          prev.map((entry) =>
            entry.id === logId
              ? {
                  ...entry,
                  status: "done",
                  detail: `Saved to Supabase (#${assignedOrder})`,
                }
              : entry
          )
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Upload error";
        setUploadLogs((prev) =>
          prev.map((entry) =>
            entry.id === logId
              ? { ...entry, status: "error", detail: msg }
              : entry
          )
        );
      }
    }
  };

  const handleSortUpdate = async (id: string, nextOrder: number) => {
    if (!supabase) return;
    setSavingId(id);
    try {
      const { error } = await supabase
        .from("media_items")
        .update({ sort_order: nextOrder })
        .eq("id", id);

      if (error) throw new Error(error.message);

      setMediaItems((prev) =>
        prev
          .map((item) =>
            item.id === id ? { ...item, sort_order: nextOrder } : item
          )
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      );
      setSortDrafts((prev) => ({ ...prev, [id]: nextOrder }));
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : "Unable to update sort order."
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteMedia = async (id: string) => {
    if (!supabase) return;
    setSavingId(id);
    try {
      const { error } = await supabase.from("media_items").delete().eq("id", id);
      if (error) throw new Error(error.message);
      setMediaItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : "Unable to delete media item."
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!supabase) return;
    try {
      const { error } = await supabase.from("inquiries").delete().eq("id", id);
      if (error) throw new Error(error.message);
      setInquiries((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : "Unable to delete inquiry."
      );
    }
  };

  const filteredAdminMedia = useMemo(() => {
    if (mediaFilter === "all") return mediaItems;
    return mediaItems.filter((m) => m.category === mediaFilter);
  }, [mediaItems, mediaFilter]);

  return (
    <div className="relative min-h-[100dvh] bg-[#080808] text-[#F3ECD2]">
      {/* Architectural 1px Background Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 cinema-grid-bg opacity-65"
      />

      {/* Top Navigation Header */}
      <header className="relative z-20 border-b border-white/[0.08] bg-[#080808]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3">
            <ApertureLogo size={36} />
            <div>
              <p className="font-mono text-[10px] tracking-[0.26em] text-[#D92323] uppercase">
                CONTROL ROOM // PROTECTED
              </p>
              <h1 className="font-display text-2xl leading-none tracking-[0.04em] uppercase">
                NISHCHAL G R — ADMIN
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {session && (
              <span className="border border-white/[0.1] bg-[#0D0D0D] px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#F3ECD2]/70">
                {session.user.email}
              </span>
            )}
            <Link
              href="/"
              data-cursor="EXPLORE"
              className="inline-flex items-center gap-2 border border-white/[0.15] px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2] uppercase transition-colors hover:border-[#D92323] hover:bg-[#D92323]"
            >
              <span>VIEW PORTFOLIO</span>
              <ArrowUpRight size={13} />
            </Link>
            {session && (
              <button
                type="button"
                data-cursor="EXPLORE"
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 border border-[#D92323]/70 bg-[#D92323]/15 px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2] uppercase transition-colors hover:bg-[#D92323]"
              >
                <LogOut size={13} />
                <span>SIGN OUT</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        {!authReady ? (
          <div className="flex min-h-[60dvh] items-center justify-center font-mono text-xs tracking-[0.26em] text-[#F3ECD2]/65 uppercase">
            VERIFYING DIRECTOR SESSION...
          </div>
        ) : !session ? (
          /* SIGNED OUT — 3D TILT & SHADER DIRECTOR'S LOGIN SLATE */
          <AdminLoginSlate
            loginEmail={loginEmail}
            loginPassword={loginPassword}
            loginError={loginError}
            signingIn={signingIn}
            onEmailChange={setLoginEmail}
            onPasswordChange={setLoginPassword}
            onSubmit={handleSignIn}
          />
        ) : (
          /* SIGNED IN — TWO-TAB DASHBOARD */
          <div>
            {/* Tab Bar */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.1] pb-5">
              <div role="tablist" className="flex flex-wrap gap-2">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "media"}
                  data-cursor="EXPLORE"
                  onClick={() => setActiveTab("media")}
                  className={`inline-flex items-center gap-2.5 border px-5 py-3 font-mono text-xs tracking-[0.2em] uppercase transition-colors ${
                    activeTab === "media"
                      ? "border-[#D92323] bg-[#D92323] text-[#F3ECD2]"
                      : "border-white/[0.14] bg-[#0D0D0D] text-[#F3ECD2]/70 hover:text-[#F3ECD2]"
                  }`}
                >
                  <UploadCloud size={15} />
                  <span>01 // UPLOAD &amp; MANAGE MEDIA</span>
                  <span className="border border-current px-1.5 py-0.5 text-[10px]">
                    {mediaItems.length}
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "inquiries"}
                  data-cursor="EXPLORE"
                  onClick={() => setActiveTab("inquiries")}
                  className={`inline-flex items-center gap-2.5 border px-5 py-3 font-mono text-xs tracking-[0.2em] uppercase transition-colors ${
                    activeTab === "inquiries"
                      ? "border-[#D92323] bg-[#D92323] text-[#F3ECD2]"
                      : "border-white/[0.14] bg-[#0D0D0D] text-[#F3ECD2]/70 hover:text-[#F3ECD2]"
                  }`}
                >
                  <Inbox size={15} />
                  <span>02 // COLLABORATION INQUIRIES</span>
                  <span className="border border-current px-1.5 py-0.5 text-[10px]">
                    {inquiries.length}
                  </span>
                </button>
              </div>

              <button
                type="button"
                data-cursor="EXPLORE"
                onClick={loadDashboardData}
                disabled={loadingData}
                className="inline-flex items-center gap-2 border border-white/[0.14] bg-[#0D0D0D] px-4 py-2.5 font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2] uppercase hover:border-[#D92323] disabled:opacity-50"
              >
                <RefreshCw
                  size={13}
                  className={loadingData ? "animate-spin" : ""}
                />
                <span>REFRESH DATA</span>
              </button>
            </div>

            {dataError && (
              <div className="mb-6 border border-[#D92323] bg-[#D92323]/15 px-4 py-3 font-mono text-xs text-[#F3ECD2]">
                {dataError}
              </div>
            )}

            {activeTab === "media" ? (
              <div className="space-y-12">
                {/* Upload Studio Panel */}
                <section className="border border-white/[0.12] bg-[#0B0B0B] p-6 sm:p-8">
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                    <div>
                      <p className="font-mono text-[10px] tracking-[0.24em] text-[#D92323] uppercase">
                        CLOUDINARY + SUPABASE PIPELINE
                      </p>
                      <h2 className="mt-1 font-display text-4xl leading-none tracking-[0.02em] uppercase">
                        UPLOAD NEW MEDIA
                      </h2>
                    </div>

                    {cloudinaryConfig.cloudName &&
                      cloudinaryConfig.uploadPreset && (
                        <CldUploadWidget
                          uploadPreset={cloudinaryConfig.uploadPreset}
                          options={{
                            multiple: true,
                            resourceType: "auto",
                            folder: "nishchal-portfolio",
                          }}
                          onSuccess={(results) => {
                            if (
                              results?.info &&
                              typeof results.info === "object" &&
                              "secure_url" in results.info &&
                              typeof results.info.secure_url === "string"
                            ) {
                              const rawName =
                                "original_filename" in results.info &&
                                typeof results.info.original_filename === "string"
                                  ? results.info.original_filename
                                  : "Uploaded Frame";
                              void insertMediaRecord(
                                results.info.secure_url,
                                formatTitleFromFilename(rawName)
                              );
                            }
                          }}
                        >
                          {({ open }) => (
                            <button
                              type="button"
                              data-cursor="EXPLORE"
                              onClick={() => open()}
                              className="inline-flex items-center gap-2 border border-[#F3ECD2] bg-[#F3ECD2] px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.2em] text-[#080808] uppercase transition-colors hover:border-[#D92323] hover:bg-[#D92323] hover:text-[#F3ECD2]"
                            >
                              <UploadCloud size={14} />
                              <span>OPEN CLOUDINARY WIDGET</span>
                            </button>
                          )}
                        </CldUploadWidget>
                      )}
                  </div>

                  {/* Metadata Inputs */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label
                        htmlFor="upload-category"
                        className="block font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/65 uppercase"
                      >
                        CATEGORY
                      </label>
                      <select
                        id="upload-category"
                        value={uploadCategory}
                        onChange={(e) => setUploadCategory(e.target.value)}
                        className="mt-1.5 w-full border border-white/[0.15] bg-[#080808] px-3 py-2.5 font-sans text-sm text-[#F3ECD2] focus:border-[#D92323] focus:outline-none"
                      >
                        {CATEGORY_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="upload-subtag"
                        className="block font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/65 uppercase"
                      >
                        SUB-TAG
                      </label>
                      <input
                        id="upload-subtag"
                        type="text"
                        value={uploadSubTag}
                        onChange={(e) => setUploadSubTag(e.target.value)}
                        placeholder="e.g. N-LOG, LIGHT, NIGHT"
                        className="mt-1.5 w-full border border-white/[0.15] bg-[#080808] px-3 py-2.5 font-sans text-sm text-[#F3ECD2] focus:border-[#D92323] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="upload-project"
                        className="block font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/65 uppercase"
                      >
                        PROJECT NAME
                      </label>
                      <input
                        id="upload-project"
                        type="text"
                        value={uploadProjectName}
                        onChange={(e) => setUploadProjectName(e.target.value)}
                        placeholder="e.g. Schrödinger's Cat"
                        className="mt-1.5 w-full border border-white/[0.15] bg-[#080808] px-3 py-2.5 font-sans text-sm text-[#F3ECD2] focus:border-[#D92323] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="upload-title"
                        className="block font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/65 uppercase"
                      >
                        TITLE OVERRIDE (OPTIONAL)
                      </label>
                      <input
                        id="upload-title"
                        type="text"
                        value={uploadTitleOverride}
                        onChange={(e) => setUploadTitleOverride(e.target.value)}
                        placeholder="Defaults to filename"
                        className="mt-1.5 w-full border border-white/[0.15] bg-[#080808] px-3 py-2.5 font-sans text-sm text-[#F3ECD2] focus:border-[#D92323] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Quick Sub-Tag Presets + EXIF Notes */}
                  <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                      <span className="block font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/50 uppercase">
                        QUICK SUB-TAG PRESETS
                      </span>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {SUB_TAG_PRESETS.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setUploadSubTag(tag)}
                            className={`border px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] uppercase transition-colors ${
                              uploadSubTag === tag
                                ? "border-[#D92323] bg-[#D92323] text-[#F3ECD2]"
                                : "border-white/[0.12] bg-[#080808] text-[#F3ECD2]/65 hover:text-[#F3ECD2]"
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-4">
                      <label
                        htmlFor="upload-exif"
                        className="block font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/65 uppercase"
                      >
                        EXIF / PRODUCTION NOTES
                      </label>
                      <input
                        id="upload-exif"
                        type="text"
                        value={uploadExifNotes}
                        onChange={(e) => setUploadExifNotes(e.target.value)}
                        placeholder="e.g. 35mm · f/1.8 · ISO 200"
                        className="mt-1.5 w-full border border-white/[0.15] bg-[#080808] px-3 py-2.5 font-sans text-sm text-[#F3ECD2] focus:border-[#D92323] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Drag & Drop Dropzone */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragOver(true);
                    }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragOver(false);
                      if (e.dataTransfer.files?.length) {
                        void handleFilesUpload(e.dataTransfer.files);
                      }
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    data-cursor="EXPLORE"
                    className={`mt-6 flex cursor-pointer flex-col items-center justify-center border border-dashed px-6 py-12 text-center transition-colors ${
                      isDragOver
                        ? "border-[#D92323] bg-[#D92323]/10"
                        : "border-white/25 bg-[#080808] hover:border-[#D92323]/70"
                    }`}
                  >
                    <UploadCloud size={32} className="text-[#D92323]" />
                    <p className="mt-3 font-display text-3xl tracking-[0.03em] uppercase">
                      DROP IMAGES, VIDEOS, OR PDFS HERE
                    </p>
                    <p className="mt-1 font-mono text-[11px] tracking-[0.18em] text-[#F3ECD2]/55 uppercase">
                      OR CLICK TO BROWSE MULTIPLE FILES — AUTO-SAVES TO SUPABASE
                      MEDIA_ITEMS
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*,video/*,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          void handleFilesUpload(e.target.files);
                          e.target.value = "";
                        }
                      }}
                    />
                  </div>

                  {/* Upload Queue Log */}
                  {uploadLogs.length > 0 && (
                    <div className="mt-5 space-y-2 border-t border-white/[0.08] pt-4">
                      {uploadLogs.map((log) => (
                        <div
                          key={log.id}
                          className="flex items-center justify-between gap-4 border border-white/[0.08] bg-[#080808] px-3.5 py-2 font-mono text-[11px]"
                        >
                          <span className="truncate text-[#F3ECD2]">
                            {log.fileName}
                          </span>
                          <span
                            className={
                              log.status === "error"
                                ? "text-[#D92323]"
                                : log.status === "done"
                                  ? "text-emerald-400"
                                  : "text-[#F3ECD2]/65"
                            }
                          >
                            {log.detail}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Manage Media Items Grid */}
                <section>
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <h2 className="font-display text-4xl tracking-[0.02em] uppercase">
                      ARCHIVED MEDIA ITEMS ({filteredAdminMedia.length})
                    </h2>

                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "all",
                        "film_still",
                        "bts",
                        "poster",
                        "identity",
                        "photography",
                      ].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setMediaFilter(cat)}
                          className={`border px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                            mediaFilter === cat
                              ? "border-[#D92323] bg-[#D92323] text-[#F3ECD2]"
                              : "border-white/[0.12] bg-[#0D0D0D] text-[#F3ECD2]/65 hover:text-[#F3ECD2]"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredAdminMedia.length === 0 ? (
                    <div className="border border-white/[0.1] bg-[#0B0B0B] p-12 text-center font-mono text-xs tracking-[0.2em] text-[#F3ECD2]/50 uppercase">
                      NO MEDIA ITEMS FOUND FOR THIS FILTER.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {filteredAdminMedia.map((item) => {
                        const draftOrder =
                          sortDrafts[item.id] ?? item.sort_order ?? 0;
                        const video = isVideoUrl(item.image_url);
                        return (
                          <article
                            key={item.id}
                            className="flex flex-col justify-between border border-white/[0.12] bg-[#0B0B0B] p-3"
                          >
                            <div>
                              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#060606]">
                                <MediaPreview
                                  src={item.image_url}
                                  alt={item.title}
                                  controls={video}
                                  sizes="(max-width: 768px) 100vw, 25vw"
                                />
                              </div>

                              <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.18em] uppercase">
                                <span className="bg-[#D92323]/20 px-2 py-0.5 text-[#D92323]">
                                  {item.category}
                                </span>
                                {item.sub_tag && (
                                  <span className="truncate text-[#F3ECD2]/55">
                                    {item.sub_tag}
                                  </span>
                                )}
                              </div>

                              <h3 className="mt-2 truncate font-display text-2xl leading-none text-[#F3ECD2]">
                                {enrichMediaMeta(item).cleanTitle}
                              </h3>
                              {item.project_name && (
                                <p className="mt-1 truncate font-sans text-xs text-[#F3ECD2]/65">
                                  {item.project_name}
                                </p>
                              )}
                              {item.exif_notes && (
                                <p className="mt-1 truncate font-mono text-[10px] text-[#F3ECD2]/45">
                                  {item.exif_notes}
                                </p>
                              )}
                            </div>

                            {/* Order & Delete Controls */}
                            <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-3">
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  aria-label="Move order earlier"
                                  disabled={savingId === item.id}
                                  onClick={() =>
                                    handleSortUpdate(
                                      item.id,
                                      Math.max(0, draftOrder - 1)
                                    )
                                  }
                                  className="border border-white/[0.14] p-1.5 text-[#F3ECD2]/70 hover:border-[#D92323] hover:text-[#F3ECD2]"
                                >
                                  <ArrowUp size={12} />
                                </button>
                                <input
                                  type="number"
                                  aria-label={`Sort order for ${item.title}`}
                                  value={draftOrder}
                                  onChange={(e) =>
                                    setSortDrafts((prev) => ({
                                      ...prev,
                                      [item.id]: Number(e.target.value),
                                    }))
                                  }
                                  className="w-14 border border-white/[0.14] bg-[#080808] px-2 py-1 text-center font-mono text-xs text-[#F3ECD2] focus:border-[#D92323] focus:outline-none"
                                />
                                <button
                                  type="button"
                                  aria-label="Move order later"
                                  disabled={savingId === item.id}
                                  onClick={() =>
                                    handleSortUpdate(item.id, draftOrder + 1)
                                  }
                                  className="border border-white/[0.14] p-1.5 text-[#F3ECD2]/70 hover:border-[#D92323] hover:text-[#F3ECD2]"
                                >
                                  <ArrowDown size={12} />
                                </button>
                                <button
                                  type="button"
                                  aria-label="Save sort order"
                                  disabled={savingId === item.id}
                                  onClick={() =>
                                    handleSortUpdate(item.id, draftOrder)
                                  }
                                  className="border border-white/[0.14] p-1.5 text-emerald-400 hover:border-emerald-400"
                                >
                                  <Check size={12} />
                                </button>
                              </div>

                              <button
                                type="button"
                                aria-label={`Delete ${item.title}`}
                                disabled={savingId === item.id}
                                onClick={() => handleDeleteMedia(item.id)}
                                className="inline-flex items-center gap-1 border border-[#D92323]/60 px-2.5 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#D92323] uppercase transition-colors hover:bg-[#D92323] hover:text-[#F3ECD2]"
                              >
                                <Trash2 size={12} />
                                <span>DEL</span>
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>
            ) : (
              /* TAB 2 — COLLABORATION INQUIRIES */
              <section className="space-y-4">
                <div className="mb-6 flex items-baseline justify-between">
                  <h2 className="font-display text-4xl tracking-[0.02em] uppercase">
                    COLLABORATION INQUIRIES ({inquiries.length})
                  </h2>
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/50 uppercase">
                    NEWEST FIRST
                  </span>
                </div>

                {inquiries.length === 0 ? (
                  <div className="border border-white/[0.1] bg-[#0B0B0B] p-12 text-center font-mono text-xs tracking-[0.2em] text-[#F3ECD2]/50 uppercase">
                    NO INQUIRIES SUBMITTED YET.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {inquiries.map((inq) => (
                      <article
                        key={inq.id}
                        className="border border-white/[0.12] bg-[#0B0B0B] p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-3">
                              <h3 className="font-display text-3xl leading-none tracking-[0.02em]">
                                {inq.name}
                              </h3>
                              {inq.project_type && (
                                <span className="bg-[#D92323] px-2.5 py-0.5 font-mono text-[10px] tracking-[0.18em] text-[#F3ECD2] uppercase">
                                  {inq.project_type}
                                </span>
                              )}
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-[#F3ECD2]/70">
                              <a
                                href={`mailto:${inq.email}`}
                                className="underline decoration-[#D92323] underline-offset-4 hover:text-[#F3ECD2]"
                              >
                                {inq.email}
                              </a>
                              {inq.organization && (
                                <span className="text-[#F3ECD2]/55">
                                  {inq.organization}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <time
                              dateTime={inq.created_at}
                              className="font-mono text-[10px] tracking-[0.18em] text-[#F3ECD2]/50 uppercase"
                            >
                              {new Date(inq.created_at).toLocaleString()}
                            </time>
                            <button
                              type="button"
                              aria-label={`Delete inquiry from ${inq.name}`}
                              onClick={() => handleDeleteInquiry(inq.id)}
                              className="border border-white/[0.12] p-1.5 text-[#F3ECD2]/55 hover:border-[#D92323] hover:text-[#D92323]"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        <p className="mt-4 whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#F3ECD2]/85 sm:text-base">
                          {inq.message}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
