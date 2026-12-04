"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Award, CheckCircle2, Clapperboard, Send, X } from "lucide-react";
import { ApertureLogo } from "@/components/ApertureLogo";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { getSupabaseClient } from "@/lib/supabase";
import {
  COMPLETE_ARCHIVE_URL,
  MILESTONES_DATA,
  SELECTED_WORKS,
  WRITER_DATA,
} from "@/lib/portfolio-data";

const PROJECT_TYPES = [
  "Short Film / Narrative Direction",
  "Screenwriting & Concept Development",
  "Editing / Color Grading (N-Log)",
  "Poster & Visual Identity System",
  "Event Film / Promotional Reel",
];

/**
 * 11–13 / WRITER, MILESTONES & FULL-BLEED CRIMSON BRUTALIST FOOTER
 * Includes screenplay counters, 10 film influences, Sambhram 2024 1st Place &
 * Echoes of Lumière milestones, and interactive Director's Slate Inquiry Modal.
 */
export function WriterMilestonesFooter() {
  const { stop, start } = useSmoothScroll();
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    stop();
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
      start();
    };
  }, [modalOpen, stop, start]);

  const handleInquirySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setFormError("Please complete your name, email, and project brief.");
      return;
    }

    setSubmitting(true);
    const slateCode = `SLATE-${String(Math.floor(1000 + Math.random() * 9000))}`;

    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        throw new Error("Supabase configuration is missing.");
      }
      const { error } = await supabase.from("inquiries").insert([
        {
          name: name.trim(),
          email: email.trim(),
          organization: organization.trim() || null,
          project_type: projectType,
          message: message.trim(),
        },
      ]);
      if (error) {
        throw new Error(error.message);
      }
      setSubmittedRef(slateCode);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? `Unable to record inquiry: ${err.message}`
          : "Unable to submit inquiry right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetModalForm = () => {
    setName("");
    setEmail("");
    setOrganization("");
    setProjectType(PROJECT_TYPES[0]);
    setMessage("");
    setSubmittedRef(null);
    setFormError(null);
  };

  return (
    <>
      {/* 11 / THE WRITER & INFLUENCES */}
      <section className="relative border-b border-white/[0.08] bg-[#080808] text-[#F3ECD2]">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
            {/* Left: Writer Counter & Copy */}
            <div className="lg:col-span-6">
              <p className="font-mono text-xs tracking-[0.28em] text-[#D92323] uppercase">
                11 / THE WRITER &amp; INFLUENCES
              </p>
              <h2 className="mt-3 font-display text-[clamp(3rem,6vw,5.4rem)] leading-[0.88] tracking-[0.02em] uppercase">
                <span className="block overflow-hidden">
                  <span data-headline-mask className="block">
                    THE STORIES I HAVEN&apos;T
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span data-headline-mask className="block text-[#D92323]">
                    FILMED YET.
                  </span>
                </span>
              </h2>

              <p
                data-scroll-reveal
                className="mt-6 max-w-xl font-sans text-base leading-relaxed text-[#F3ECD2]/75 sm:text-lg"
              >
                {WRITER_DATA.statement}
              </p>

              {/* Screenplay & Idea Counters */}
              <div
                data-scroll-reveal
                className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                <div className="border border-white/[0.12] bg-[#0D0D0D] p-6">
                  <span className="font-display text-6xl leading-none text-[#D92323] sm:text-7xl">
                    {WRITER_DATA.screenplaysCount}
                  </span>
                  <p className="mt-3 font-mono text-xs tracking-[0.2em] text-[#F3ECD2] uppercase">
                    FULLY DEVELOPED SCREENPLAYS
                  </p>
                </div>
                <div className="border border-white/[0.12] bg-[#0D0D0D] p-6">
                  <span className="font-display text-6xl leading-none text-[#F3ECD2] sm:text-7xl">
                    {WRITER_DATA.ideasCount}
                  </span>
                  <p className="mt-3 font-mono text-xs tracking-[0.2em] text-[#F3ECD2] uppercase">
                    PLOT / STORY IDEAS
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Films That Shaped My Eye (01-10) */}
            <div data-scroll-reveal className="lg:col-span-6">
              <div className="border border-white/[0.12] bg-[#0B0B0B] p-6 sm:p-8">
                <div className="mb-6 flex items-center justify-between border-b border-white/[0.08] pb-4">
                  <span className="font-mono text-xs tracking-[0.24em] text-[#D92323] uppercase">
                    FILMS THAT SHAPED MY EYE
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/50">
                    01 — 10 CANON
                  </span>
                </div>

                <ul className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                  {WRITER_DATA.influences.map((film) => (
                    <li
                      key={film.index}
                      className="flex items-baseline gap-3 border-b border-white/[0.06] py-3 font-mono text-xs tracking-[0.14em]"
                    >
                      <span className="text-[#D92323]">{film.index}</span>
                      <span className="font-sans text-sm font-medium tracking-wide text-[#F3ECD2]/90">
                        {film.title}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12 / MILESTONES */}
      <section className="relative bg-[#080808] text-[#F3ECD2]">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4 pb-6">
            <div>
              <p className="font-mono text-xs tracking-[0.28em] text-[#D92323] uppercase">
                12 / MILESTONES
              </p>
              <h2 className="mt-3 font-display text-[clamp(2.9rem,6vw,5.4rem)] leading-[0.88] tracking-[0.02em] uppercase">
                <span className="block overflow-hidden">
                  <span data-headline-mask className="block">
                    MAKING, COLLABORATING,{" "}
                    <span className="text-[#D92323]">LEARNING.</span>
                  </span>
                </span>
              </h2>
            </div>
            <span className="font-mono text-xs tracking-[0.2em] text-[#F3ECD2]/50 uppercase">
              RECOGNITION &amp; LEADERSHIP
            </span>
          </div>
          <div data-divider-line className="mb-10 h-px w-full bg-white/[0.08]" />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Pixel Premiere Sambhram 2024 1st Place */}
            <article
              data-clip-reveal
              data-cursor="VIEW FRAME"
              className="group flex flex-col border border-white/[0.12] bg-[#0D0D0D] p-4 lg:col-span-7"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#060606]">
                <Image
                  src={MILESTONES_DATA.pixelPremiere.image}
                  alt="1st Place Pixel Premiere Sambhram 2024 — Team Lumina"
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-transparent to-transparent" />
                <div className="absolute left-3 top-3 inline-flex items-center gap-2 bg-[#D92323] px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2] uppercase">
                  <Award size={12} />
                  <span>{MILESTONES_DATA.pixelPremiere.award}</span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs tracking-[0.22em] text-[#D92323] uppercase">
                    {MILESTONES_DATA.pixelPremiere.badge}
                  </p>
                  <h3 className="mt-1 font-display text-4xl leading-none tracking-[0.02em] uppercase">
                    {MILESTONES_DATA.pixelPremiere.venue}
                  </h3>
                </div>
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/55 uppercase">
                  SHORT FILM CONTEST WINNER
                </span>
              </div>
            </article>

            {/* Echoes of Lumière + Academic Profile */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              <article
                data-clip-reveal
                data-cursor="VIEW FRAME"
                className="group flex flex-1 flex-col border border-white/[0.12] bg-[#0D0D0D] p-4"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#060606]">
                  <Image
                    src={MILESTONES_DATA.echoesOfLumiere.image}
                    alt="Echoes of Lumière — DSU Filmmaking Club"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/85 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 border border-white/20 bg-[#080808]/85 px-2.5 py-1 font-mono text-[9px] tracking-[0.2em] text-[#F3ECD2] uppercase">
                    <Clapperboard size={11} className="text-[#D92323]" />
                    <span>FILMMAKING CLUB</span>
                  </span>
                </div>
                <h3 className="mt-4 font-display text-3xl leading-none tracking-[0.02em] uppercase">
                  {MILESTONES_DATA.echoesOfLumiere.title}
                </h3>
                <p className="mt-1.5 font-mono text-[11px] tracking-[0.16em] text-[#F3ECD2]/65 uppercase">
                  {MILESTONES_DATA.echoesOfLumiere.subtitle}
                </p>
              </article>

              <div
                data-scroll-reveal
                className="grid grid-cols-1 gap-4 border border-white/[0.12] bg-[#0D0D0D] p-5 sm:grid-cols-2"
              >
                <div>
                  <p className="font-mono text-[10px] tracking-[0.22em] text-[#D92323] uppercase">
                    CURRENT ACADEMIC PROFILE
                  </p>
                  <p className="mt-2 font-display text-2xl leading-none">
                    {MILESTONES_DATA.academicProfile.degree}
                  </p>
                  <p className="mt-1 font-sans text-xs text-[#F3ECD2]/75">
                    {MILESTONES_DATA.academicProfile.major}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-[#F3ECD2]/50">
                    {MILESTONES_DATA.academicProfile.university}
                  </p>
                </div>
                <div className="border-t border-white/[0.08] pt-4 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                  <p className="font-mono text-[10px] tracking-[0.22em] text-[#D92323] uppercase">
                    OTHER CREATIVE WORK
                  </p>
                  <p className="mt-2 font-sans text-xs leading-relaxed text-[#F3ECD2]/80">
                    {MILESTONES_DATA.otherCreativeWork}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 13 / FULL-BLEED CRIMSON BRUTALIST FOOTER */}
      <footer
        id="contact"
        className="relative overflow-hidden bg-[#D92323] text-[#080808]"
      >
        {/* Top Infinite Marquee */}
        <div className="border-y border-[#080808]/25 bg-[#080808] py-2.5 text-[#F3ECD2]">
          <div className="animate-film-marquee flex w-max items-center whitespace-nowrap">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center">
                {[
                  "LET'S MAKE SOMETHING WORTH WATCHING",
                  "NISHCHAL GOWDA R",
                  "SCHRÖDINGER'S CAT — POST-PRODUCTION",
                  "FILMMAKER • DIRECTOR • SCREENWRITER • EDITOR • MUSICIAN",
                  "13 / CONTACT & ARCHIVE",
                ].map((line, i) => (
                  <div
                    key={`${dup}-${i}`}
                    className="flex items-center gap-6 px-5 font-mono text-[11px] tracking-[0.24em] uppercase"
                  >
                    <span className="inline-block h-1.5 w-1.5 bg-[#D92323]" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
          <div className="flex flex-col justify-between gap-12 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs font-semibold tracking-[0.28em] text-[#080808]/80 uppercase">
                13 / CONTACT / ARCHIVE
              </p>
              <h2 className="mt-4 font-display text-[clamp(3.6rem,9vw,8.2rem)] leading-[0.84] tracking-[0.015em] text-[#080808] uppercase">
                LET&apos;S MAKE
                <br />
                SOMETHING
                <br />
                <span className="text-[#F3ECD2]">WORTH WATCHING.</span>
              </h2>
            </div>

            <div className="flex flex-col items-start gap-4 lg:items-end">
              <button
                type="button"
                data-cursor="EXPLORE"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-3 border-2 border-[#080808] bg-[#080808] px-7 py-4 font-mono text-xs font-semibold tracking-[0.22em] text-[#F3ECD2] uppercase transition-colors hover:bg-[#F3ECD2] hover:text-[#080808]"
              >
                <Send size={15} />
                <span>OPEN DIRECTOR&apos;S SLATE INQUIRY</span>
                <ArrowUpRight size={15} />
              </button>

              <div className="flex flex-wrap gap-3">
                <a
                  href={SELECTED_WORKS[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="EXPLORE"
                  className="inline-flex items-center gap-2 border border-[#080808]/50 bg-[#080808]/10 px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#080808] uppercase transition-colors hover:bg-[#080808] hover:text-[#F3ECD2]"
                >
                  <span>WATCH SELECTED WORKS</span>
                  <ArrowUpRight size={13} />
                </a>
                <a
                  href={COMPLETE_ARCHIVE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="EXPLORE"
                  className="inline-flex items-center gap-2 border border-[#080808]/50 bg-[#080808]/10 px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#080808] uppercase transition-colors hover:bg-[#080808] hover:text-[#F3ECD2]"
                >
                  <span>OPEN DRIVE PORTFOLIO</span>
                  <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
          </div>

          {/* Bottom End-of-Reel Bar */}
          <div className="mt-16 flex flex-col justify-between gap-4 border-t border-[#080808]/25 pt-6 font-mono text-[11px] font-medium tracking-[0.2em] text-[#080808]/85 uppercase sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <ApertureLogo
                size={24}
                showRegistrationMarks={false}
                className="text-[#080808]"
              />
              <span>
                NISHCHAL GOWDA R — FILMMAKER • DIRECTOR • SCREENWRITER • EDITOR •
                MUSICIAN
              </span>
            </div>
            <span>END OF PORTFOLIO // 2026</span>
          </div>
        </div>
      </footer>

      {/* Director's Slate Inquiry Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Director's Slate Inquiry Form"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-[9996] flex items-center justify-center bg-[#080808]/88 p-4 backdrop-blur-xl sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl border border-white/20 bg-[#0B0B0B] p-6 text-[#F3ECD2] shadow-[0_32px_100px_rgba(0,0,0,0.95)] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.1] pb-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.26em] text-[#D92323] uppercase">
                  PRODUCTION SLATE // COLLABORATION BRIEF
                </p>
                <h3 className="mt-1 font-display text-4xl leading-none tracking-[0.02em] uppercase">
                  DIRECTOR&apos;S SLATE INQUIRY
                </h3>
              </div>
              <button
                type="button"
                data-cursor="EXPLORE"
                onClick={() => setModalOpen(false)}
                aria-label="Close inquiry modal"
                className="border border-white/15 p-2 text-[#F3ECD2]/75 transition-colors hover:border-[#D92323] hover:bg-[#D92323] hover:text-[#F3ECD2]"
              >
                <X size={16} />
              </button>
            </div>

            {submittedRef ? (
              <div className="py-10 text-center">
                <CheckCircle2
                  size={44}
                  className="mx-auto text-[#D92323]"
                />
                <p className="mt-4 font-mono text-xs tracking-[0.24em] text-[#D92323] uppercase">
                  SLATE LOGGED // {submittedRef}
                </p>
                <h4 className="mt-2 font-display text-4xl uppercase">
                  BRIEF RECEIVED. LET&apos;S ROLL.
                </h4>
                <p className="mx-auto mt-3 max-w-md font-sans text-sm text-[#F3ECD2]/70">
                  Thank you, {name}. Your production brief for{" "}
                  <span className="text-[#F3ECD2]">{projectType}</span> has been
                  recorded cleanly.
                </p>
                <div className="mt-7 flex justify-center gap-3">
                  <button
                    type="button"
                    data-cursor="EXPLORE"
                    onClick={resetModalForm}
                    className="border border-white/20 px-4 py-2 font-mono text-[11px] tracking-[0.18em] uppercase hover:border-[#D92323]"
                  >
                    SEND ANOTHER BRIEF
                  </button>
                  <button
                    type="button"
                    data-cursor="EXPLORE"
                    onClick={() => setModalOpen(false)}
                    className="bg-[#D92323] px-5 py-2 font-mono text-[11px] tracking-[0.18em] text-[#F3ECD2] uppercase"
                  >
                    CLOSE SLATE
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="slate-name"
                      className="block font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/65 uppercase"
                    >
                      NAME *
                    </label>
                    <input
                      id="slate-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 w-full border border-white/[0.15] bg-[#080808] px-3.5 py-2.5 font-sans text-sm text-[#F3ECD2] placeholder:text-[#F3ECD2]/30 focus:border-[#D92323] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="slate-email"
                      className="block font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/65 uppercase"
                    >
                      EMAIL *
                    </label>
                    <input
                      id="slate-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@studio.com"
                      className="mt-1.5 w-full border border-white/[0.15] bg-[#080808] px-3.5 py-2.5 font-sans text-sm text-[#F3ECD2] placeholder:text-[#F3ECD2]/30 focus:border-[#D92323] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="slate-org"
                      className="block font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/65 uppercase"
                    >
                      ORGANIZATION / STUDIO
                    </label>
                    <input
                      id="slate-org"
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Production house, club, brand"
                      className="mt-1.5 w-full border border-white/[0.15] bg-[#080808] px-3.5 py-2.5 font-sans text-sm text-[#F3ECD2] placeholder:text-[#F3ECD2]/30 focus:border-[#D92323] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="slate-type"
                      className="block font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/65 uppercase"
                    >
                      PROJECT TYPE
                    </label>
                    <select
                      id="slate-type"
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      className="mt-1.5 w-full border border-white/[0.15] bg-[#080808] px-3.5 py-2.5 font-sans text-sm text-[#F3ECD2] focus:border-[#D92323] focus:outline-none"
                    >
                      {PROJECT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="slate-message"
                    className="block font-mono text-[10px] tracking-[0.2em] text-[#F3ECD2]/65 uppercase"
                  >
                    PROJECT MESSAGE / LOGLINE *
                  </label>
                  <textarea
                    id="slate-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your script, shoot timeline, or creative direction brief..."
                    className="mt-1.5 w-full resize-none border border-white/[0.15] bg-[#080808] px-3.5 py-2.5 font-sans text-sm text-[#F3ECD2] placeholder:text-[#F3ECD2]/30 focus:border-[#D92323] focus:outline-none"
                  />
                </div>

                {formError && (
                  <p className="font-mono text-xs text-[#D92323]">{formError}</p>
                )}

                <div className="flex items-center justify-between gap-4 pt-2">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-[#F3ECD2]/45 uppercase">
                    TC 00:00:24:00 // SUPABASE SYNC READY
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    data-cursor="EXPLORE"
                    className="inline-flex items-center gap-2 bg-[#D92323] px-6 py-3 font-mono text-xs font-semibold tracking-[0.2em] text-[#F3ECD2] uppercase transition-colors hover:bg-[#F3ECD2] hover:text-[#080808] disabled:opacity-50"
                  >
                    <Send size={14} />
                    <span>{submitting ? "DISPATCHING..." : "SUBMIT SLATE"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
