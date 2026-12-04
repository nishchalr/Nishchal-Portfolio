"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";

function subscribeFinePointer(callback: () => void) {
  const mq = window.matchMedia("(pointer: fine)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getFinePointerSnapshot() {
  return window.matchMedia("(pointer: fine)").matches;
}

function getServerSnapshot() {
  return false;
}

/**
 * Custom velocity-reactive rectangular cursor pill ("VIEW FRAME" / "EXPLORE").
 * Automatically disables on coarse-pointer (touch) devices.
 */
export function CustomCursor() {
  const pillRef = useRef<HTMLDivElement | null>(null);
  const enabled = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    getServerSnapshot
  );

  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<"EXPLORE" | "VIEW FRAME">("EXPLORE");
  const [accentMode, setAccentMode] = useState<"default" | "frame" | "link">(
    "default"
  );

  useEffect(() => {
    if (!enabled) return;

    document.documentElement.classList.add("has-custom-cursor");

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const target = { x: pos.x, y: pos.y };
    const prev = { x: pos.x, y: pos.y };
    let skewX = 0;
    let scaleX = 1;
    let rafId = 0;

    const handleMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      setVisible(true);

      const el = e.target as HTMLElement | null;
      const cursorZone = el?.closest<HTMLElement>("[data-cursor]");
      const requested = cursorZone?.dataset.cursor;

      if (requested === "VIEW FRAME") {
        setLabel("VIEW FRAME");
        setAccentMode("frame");
      } else if (
        requested === "EXPLORE" ||
        el?.closest("a, button, [role='button']")
      ) {
        setLabel("EXPLORE");
        setAccentMode(
          el?.closest("a, button, [role='button']") ? "link" : "default"
        );
      } else {
        setLabel("EXPLORE");
        setAccentMode("default");
      }
    };

    const handleLeave = () => {
      setVisible(false);
    };

    const render = () => {
      pos.x += (target.x - pos.x) * 0.22;
      pos.y += (target.y - pos.y) * 0.22;

      const vx = pos.x - prev.x;
      const vy = pos.y - prev.y;
      const speed = Math.hypot(vx, vy);

      const desiredSkew = Math.max(-12, Math.min(12, vx * -0.45));
      const desiredScaleX = 1 + Math.min(0.22, speed * 0.008);

      skewX += (desiredSkew - skewX) * 0.18;
      scaleX += (desiredScaleX - scaleX) * 0.18;

      if (pillRef.current) {
        pillRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) skewX(${skewX.toFixed(
          2
        )}deg) scaleX(${scaleX.toFixed(3)})`;
      }

      prev.x = pos.x;
      prev.y = pos.y;
      rafId = requestAnimationFrame(render);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    rafId = requestAnimationFrame(render);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
      cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isFrame = accentMode === "frame";
  const isLink = accentMode === "link";

  return (
    <div
      ref={pillRef}
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-[9999] transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      style={{ willChange: "transform" }}
    >
      <div
        className={`flex items-center gap-2 border px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.22em] uppercase transition-colors duration-150 ${
          isFrame
            ? "border-[#D92323] bg-[#D92323] text-[#F3ECD2] shadow-[0_0_20px_rgba(217,35,35,0.45)]"
            : isLink
              ? "border-[#F3ECD2] bg-[#F3ECD2] text-[#080808]"
              : "border-white/25 bg-[#080808]/90 text-[#F3ECD2] backdrop-blur-sm"
        }`}
      >
        <span
          className={`inline-block h-1.5 w-1.5 ${
            isFrame ? "bg-[#F3ECD2]" : "bg-[#D92323]"
          }`}
        />
        <span>{label}</span>
      </div>
    </div>
  );
}
