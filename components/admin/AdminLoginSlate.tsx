"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Lock } from "lucide-react";

interface AdminLoginSlateProps {
  loginEmail: string;
  loginPassword: string;
  loginError: string | null;
  signingIn: boolean;
  onEmailChange: (val: string) => void;
  onPasswordChange: (val: string) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

const GRID_COLS = [25, 50, 75];
const GRID_ROWS = [33.3333, 66.6667];

/**
 * Interactive 3D perspective Director's Slate login card with dynamic cursor-tracked
 * shader sheen, clapperboard top registration strip, and animated grid crosshairs.
 */
export function AdminLoginSlate({
  loginEmail,
  loginPassword,
  loginError,
  signingIn,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: AdminLoginSlateProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const slateRef = useRef<HTMLDivElement | null>(null);
  const shaderRef = useRef<HTMLDivElement | null>(null);
  const crosshairsRef = useRef<HTMLDivElement | null>(null);

  const springRef = useRef({ nx: 0, ny: 0, active: false });
  const [focusedField, setFocusedField] = useState(false);

  // Entrance choreography + pulsing crosshair cadence
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (slateRef.current) {
        gsap.fromTo(
          slateRef.current,
          { y: 36, opacity: 0, scale: 0.96 },
          { y: 0, opacity: 1, scale: 1, duration: 0.85, ease: "expo.out" }
        );
      }

      if (crosshairsRef.current) {
        const marks = crosshairsRef.current.querySelectorAll("[data-admin-cross]");
        gsap.to(marks, {
          opacity: 0.95,
          scale: 1.25,
          duration: 1.4,
          stagger: { each: 0.16, repeat: -1, yoyo: true },
          ease: "sine.inOut",
        });
      }
    }, stageRef);

    return () => ctx.revert();
  }, []);

  // Smooth spring 3D tilt + optical shader sheen loop
  useEffect(() => {
    const current = { rx: 0, ry: 0, vrx: 0, vry: 0 };
    const stiffness = 0.11;
    const damping = 0.78;
    let rafId = 0;

    const tick = () => {
      const { nx, ny, active } = springRef.current;
      const targetRx = active && !focusedField ? -ny * 8.5 : 0;
      const targetRy = active && !focusedField ? nx * 10.5 : 0;

      current.vrx = (current.vrx + (targetRx - current.rx) * stiffness) * damping;
      current.vry = (current.vry + (targetRy - current.ry) * stiffness) * damping;
      current.rx += current.vrx;
      current.ry += current.vry;

      if (slateRef.current) {
        slateRef.current.style.transform = `rotateX(${current.rx.toFixed(
          2
        )}deg) rotateY(${current.ry.toFixed(2)}deg)`;
      }

      if (shaderRef.current) {
        const sx = 50 + nx * 42;
        const sy = 50 + ny * 42;
        shaderRef.current.style.background = `radial-gradient(circle at ${sx.toFixed(
          1
        )}% ${sy.toFixed(
          1
        )}%, rgba(217,35,35,0.22) 0%, rgba(243,236,210,0.08) 28%, transparent 66%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [focusedField]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    springRef.current = {
      nx: Math.max(-1, Math.min(1, nx)),
      ny: Math.max(-1, Math.min(1, ny)),
      active: true,
    };
  };

  const handlePointerLeave = () => {
    springRef.current = { nx: 0, ny: 0, active: false };
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-[76dvh] items-center justify-center px-2 py-8"
      style={{ perspective: "1300px" }}
    >
      {/* Animated Grid Crosshairs Layer */}
      <div
        ref={crosshairsRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      >
        {GRID_ROWS.map((y) =>
          GRID_COLS.map((x) => (
            <span
              key={`admin-x-${x}-${y}`}
              data-admin-cross
              className="absolute -translate-x-1/2 -translate-y-1/2 font-mono text-sm leading-none text-[#D92323]/55 opacity-45"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              +
            </span>
          ))
        )}
      </div>

      {/* 3D Tilt Director's Slate Card */}
      <div
        ref={slateRef}
        className="relative z-10 w-full max-w-lg overflow-hidden border border-white/20 bg-[#0B0B0B]/95 shadow-[0_38px_110px_rgba(0,0,0,0.92)]"
        style={{ transformStyle: "preserve-3d", willChange: "transform" }}
      >
        {/* Dynamic Cursor-Tracked Shader Overlay */}
        <div
          ref={shaderRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
        />

        {/* Cinema Clapperboard Diagonal Registration Strip */}
        <div
          aria-hidden="true"
          className="relative z-10 flex h-5 w-full items-center justify-between overflow-hidden border-b border-white/[0.12] px-4"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-45deg, rgba(243,236,210,0.16) 0px, rgba(243,236,210,0.16) 10px, transparent 10px, transparent 22px)",
          }}
        >
          <span className="bg-[#0B0B0B] px-2 font-mono text-[9px] tracking-[0.22em] text-[#D92323]">
            SLATE // AUTH
          </span>
          <span className="bg-[#0B0B0B] px-2 font-mono text-[9px] tracking-[0.22em] text-[#F3ECD2]/65">
            24.00 FPS
          </span>
        </div>

        <div className="relative z-10 p-7 sm:p-10">
          <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.26em] text-[#D92323] uppercase">
            <Lock size={13} />
            <span>{"00 // DIRECTOR'S ARCHIVE AUTH"}</span>
          </div>

          <h2 className="mt-3 font-display text-5xl leading-[0.88] tracking-[0.02em] uppercase">
            STUDIO LOGIN
          </h2>
          <p className="mt-3 font-sans text-sm text-[#F3ECD2]/65">
            Sign in with your Supabase Auth credentials to upload new reels
            &amp; stills to Cloudinary and review collaboration inquiries.
          </p>

          <form
            onSubmit={onSubmit}
            onFocus={() => setFocusedField(true)}
            onBlur={() => setFocusedField(false)}
            className="mt-7 space-y-5"
          >
            <div>
              <label
                htmlFor="admin-email"
                className="block font-mono text-[10px] tracking-[0.22em] text-[#F3ECD2]/70 uppercase"
              >
                EMAIL ADDRESS
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => onEmailChange(e.target.value)}
                placeholder="director@nishchalgowda.studio"
                className="mt-2 w-full border border-white/[0.16] bg-[#080808] px-4 py-3 font-sans text-sm text-[#F3ECD2] placeholder:text-[#F3ECD2]/30 focus:border-[#D92323] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block font-mono text-[10px] tracking-[0.22em] text-[#F3ECD2]/70 uppercase"
              >
                PASSWORD
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => onPasswordChange(e.target.value)}
                placeholder="••••••••••••"
                className="mt-2 w-full border border-white/[0.16] bg-[#080808] px-4 py-3 font-sans text-sm text-[#F3ECD2] placeholder:text-[#F3ECD2]/30 focus:border-[#D92323] focus:outline-none"
              />
            </div>

            {loginError && (
              <div className="border border-[#D92323] bg-[#D92323]/15 px-3.5 py-2.5 font-mono text-xs text-[#F3ECD2]">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={signingIn}
              data-cursor="EXPLORE"
              className="w-full border border-[#F3ECD2] bg-[#F3ECD2] px-6 py-3.5 font-mono text-xs font-semibold tracking-[0.24em] text-[#080808] uppercase transition-colors hover:border-[#D92323] hover:bg-[#D92323] hover:text-[#F3ECD2] disabled:opacity-50"
            >
              {signingIn ? "AUTHENTICATING..." : "SIGN IN TO CONTROL ROOM"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
