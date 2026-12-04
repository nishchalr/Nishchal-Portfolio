"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ApertureLogo } from "@/components/ApertureLogo";

interface PreloaderProps {
  onRevealStart?: () => void;
  onComplete?: () => void;
}

const GRID_COLS = [25, 50, 75];
const GRID_ROWS = [33.3333, 66.6667];

function CrosshairLayer({ flashed }: { flashed: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0">
      {GRID_COLS.map((x) => (
        <div
          key={`v-${x}`}
          className="absolute bottom-0 top-0 w-px bg-white/[0.08]"
          style={{ left: `${x}%` }}
        />
      ))}
      {GRID_ROWS.map((y) => (
        <div
          key={`h-${y}`}
          className="absolute left-0 right-0 h-px bg-white/[0.08]"
          style={{ top: `${y}%` }}
        />
      ))}
      <div className="absolute inset-4 border border-white/[0.08]" />
      {GRID_ROWS.map((y) =>
        GRID_COLS.map((x) => (
          <span
            key={`x-${x}-${y}`}
            data-preloader-crosshair
            className={`absolute -translate-x-1/2 -translate-y-1/2 font-mono text-sm leading-none transition-colors duration-150 ${
              flashed ? "text-[#D92323]" : "text-[#F3ECD2]/65"
            }`}
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            +
          </span>
        ))
      )}
    </div>
  );
}

/**
 * Interactive Three.js wireframe & metallic 3D camera aperture gate.
 */
function ApertureGate3D({
  progressRef,
  flashed,
}: {
  progressRef: React.MutableRefObject<number>;
  flashed: boolean;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      const id = requestAnimationFrame(() => setWebglFailed(true));
      return () => cancelAnimationFrame(id);
    }

    const width = container.clientWidth || 260;
    const height = container.clientHeight || 260;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 0, 5.2);

    const keyLight = new THREE.DirectionalLight(0xf3ecd2, 2.8);
    keyLight.position.set(3, 4, 5);
    scene.add(keyLight);

    const crimsonRim = new THREE.PointLight(0xd92323, 5.5, 14);
    crimsonRim.position.set(-2.6, -2.0, 2.8);
    scene.add(crimsonRim);

    const ambient = new THREE.AmbientLight(0x2a2828, 1.4);
    scene.add(ambient);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const metalMat = new THREE.MeshStandardMaterial({
      color: 0x2a2726,
      metalness: 0.9,
      roughness: 0.24,
    });

    const creamWireMat = new THREE.MeshBasicMaterial({
      color: 0xf3ecd2,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });

    const crimsonMat = new THREE.MeshStandardMaterial({
      color: 0xd92323,
      emissive: 0x550808,
      metalness: 0.7,
      roughness: 0.28,
    });

    // Outer metallic barrel ring
    const outerBarrel = new THREE.Mesh(
      new THREE.TorusGeometry(1.52, 0.085, 20, 72),
      metalMat
    );
    rootGroup.add(outerBarrel);

    // Wireframe calibration ring
    const wireRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.76, 0.045, 10, 48),
      creamWireMat
    );
    rootGroup.add(wireRing);

    // Inner crimson registration ring
    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.12, 0.025, 12, 56),
      crimsonMat
    );
    innerRing.position.z = 0.12;
    rootGroup.add(innerRing);

    // 8 articulated metallic iris blades
    const bladesGroup = new THREE.Group();
    rootGroup.add(bladesGroup);
    const bladeGeo = new THREE.BoxGeometry(0.68, 0.16, 0.04);
    const blades: THREE.Mesh[] = [];

    for (let i = 0; i < 8; i++) {
      const pivot = new THREE.Group();
      const angle = (i / 8) * Math.PI * 2;
      pivot.position.set(Math.cos(angle) * 0.92, Math.sin(angle) * 0.92, 0.04);
      pivot.rotation.z = angle + 0.55;

      const blade = new THREE.Mesh(bladeGeo, i % 2 === 0 ? metalMat : crimsonMat);
      blade.position.x = -0.24;
      pivot.add(blade);
      bladesGroup.add(pivot);
      blades.push(blade);
    }

    const pointer = { x: 0, y: 0 };
    const handlePointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", handlePointer, { passive: true });

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      const p = progressRef.current;

      // Interactive cursor tilt
      rootGroup.rotation.y += (pointer.x * 0.42 - rootGroup.rotation.y) * 0.1;
      rootGroup.rotation.x += (pointer.y * 0.32 - rootGroup.rotation.x) * 0.1;

      wireRing.rotation.z = t * 0.45;
      outerBarrel.rotation.z = -t * 0.25;
      bladesGroup.rotation.z = p * Math.PI * 0.85 + t * 0.2;

      // Open iris blades as progress approaches 100%
      for (let i = 0; i < blades.length; i++) {
        const parent = blades[i].parent;
        if (parent) {
          const base = (i / 8) * Math.PI * 2 + 0.55;
          parent.rotation.z = base - p * 0.48;
        }
      }

      renderer?.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointer);
      outerBarrel.geometry.dispose();
      wireRing.geometry.dispose();
      innerRing.geometry.dispose();
      bladeGeo.dispose();
      metalMat.dispose();
      creamWireMat.dispose();
      crimsonMat.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  if (webglFailed) {
    return (
      <div className="flex h-56 w-56 items-center justify-center">
        <ApertureLogo
          size={110}
          className={flashed ? "text-[#D92323]" : "text-[#F3ECD2]"}
        />
      </div>
    );
  }

  return <div ref={mountRef} className="h-56 w-56 sm:h-64 sm:w-64" />;
}

/**
 * Fullscreen 3D interactive Preloader with Three.js metallic/wireframe camera
 * aperture gate, cursor tilt, live 00:00:00:00 -> 00:00:24:00 timecode,
 * and crisp ~1.6s GSAP expo.inOut cinema-scope split-screen reveal.
 */
export function Preloader({ onRevealStart, onComplete }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const topShutterRef = useRef<HTMLDivElement | null>(null);
  const bottomShutterRef = useRef<HTMLDivElement | null>(null);
  const seamRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onRevealStartRef.current = onRevealStart;
    onCompleteRef.current = onComplete;
  }, [onRevealStart, onComplete]);

  const [timecode, setTimecode] = useState("00:00:00:00");
  const [percent, setPercent] = useState(0);
  const [flashed, setFlashed] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const hasTriggeredWipeRef = useRef(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const counter = { progress: 0 };

    const triggerSplitWipe = () => {
      if (hasTriggeredWipeRef.current) return;
      hasTriggeredWipeRef.current = true;

      progressRef.current = 1;
      setPercent(100);
      setTimecode("00:00:24:00");
      setFlashed(true);

      const tl = gsap.timeline({
        onComplete: () => {
          setIsDismissed(true);
          onCompleteRef.current?.();
        },
      });

      const crosshairs =
        rootRef.current?.querySelectorAll("[data-preloader-crosshair]") ?? [];

      tl.to(crosshairs, {
        scale: 1.65,
        duration: prefersReduced ? 0.06 : 0.14,
        ease: "power2.out",
      })
        .fromTo(
          seamRef.current,
          { scaleX: 0, opacity: 1 },
          {
            scaleX: 1,
            opacity: 1,
            duration: prefersReduced ? 0.08 : 0.18,
            ease: "expo.out",
          },
          "<"
        )
        .add(() => {
          onRevealStartRef.current?.();
        }, "+=0.04")
        .to(
          seamRef.current,
          {
            opacity: 0,
            duration: 0.25,
            ease: "power2.out",
          },
          "<+0.1"
        )
        .to(
          topShutterRef.current,
          {
            yPercent: -102,
            duration: prefersReduced ? 0.25 : 0.56,
            ease: "expo.inOut",
          },
          "<"
        )
        .to(
          bottomShutterRef.current,
          {
            yPercent: 102,
            duration: prefersReduced ? 0.25 : 0.56,
            ease: "expo.inOut",
          },
          "<"
        );
    };

    const tween = gsap.to(counter, {
      progress: 1,
      duration: prefersReduced ? 0.25 : 1.0,
      ease: "power2.inOut",
      onUpdate: () => {
        const p = counter.progress;
        progressRef.current = p;
        const pct = Math.min(100, Math.round(p * 100));
        const totalFrames = Math.min(576, Math.round(p * 576));
        const ss = String(Math.floor(totalFrames / 24)).padStart(2, "0");
        const ff = String(totalFrames % 24).padStart(2, "0");
        setPercent(pct);
        setTimecode(`00:00:${ss}:${ff}`);
      },
      onComplete: triggerSplitWipe,
    });

    const handleKeySkip = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " ") {
        tween.kill();
        triggerSplitWipe();
      }
    };
    window.addEventListener("keydown", handleKeySkip);

    return () => {
      window.removeEventListener("keydown", handleKeySkip);
      tween.kill();
    };
  }, []);

  if (isDismissed) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Loading Nishchal Gowda R Portfolio"
      className="pointer-events-auto fixed inset-0 z-[9995] overflow-hidden select-none"
    >
      {/* Top Cinema-Scope Shutter Half */}
      <div
        ref={topShutterRef}
        className="absolute left-0 right-0 top-0 h-1/2 overflow-hidden bg-[#080808]"
        style={{ willChange: "transform" }}
      >
        <div className="relative h-[100dvh] w-full p-6 sm:p-10">
          <CrosshairLayer flashed={flashed} />
          <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.26em] text-[#F3ECD2]/65 uppercase sm:text-xs">
            <div className="flex items-center gap-2.5">
              <span className="inline-block h-1.5 w-1.5 bg-[#D92323]" />
              <span>{"REEL 01 // 3D APERTURE GATE"}</span>
            </div>
            <span className="hidden sm:inline">{"ASPECT 2.39:1 ANAMORPHIC"}</span>
            <span className="tabular-nums">24.00 FPS</span>
          </div>
        </div>
      </div>

      {/* Bottom Cinema-Scope Shutter Half */}
      <div
        ref={bottomShutterRef}
        className="absolute bottom-0 left-0 right-0 h-1/2 overflow-hidden bg-[#080808]"
        style={{ willChange: "transform" }}
      >
        <div className="relative h-[100dvh] w-full -translate-y-1/2 p-6 sm:p-10 flex flex-col justify-end">
          <CrosshairLayer flashed={flashed} />
          <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.24em] text-[#F3ECD2]/55 uppercase sm:text-xs">
            <span>NISHCHAL GOWDA R</span>
            <div className="hidden h-px w-40 bg-white/10 sm:block">
              <div
                className="h-full bg-[#D92323] transition-[width] duration-75"
                style={{ width: `${percent}%` }}
              />
            </div>
            <span className="tabular-nums">{`FRM ${String(
              Math.round((percent / 100) * 576)
            ).padStart(3, "0")} / 576`}</span>
          </div>
        </div>
      </div>

      {/* Center 3D Aperture Gate & Timecode HUD (Fades right as shutters split) */}
      <div
        className={`pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 transition-opacity duration-200 ${
          flashed ? "opacity-0" : "opacity-100"
        }`}
      >
        <ApertureGate3D progressRef={progressRef} flashed={flashed} />

        <div className="flex items-baseline gap-4 font-mono">
          <span className="text-xl font-medium tracking-[0.22em] text-[#F3ECD2] tabular-nums sm:text-2xl">
            {timecode}
          </span>
          <span className="text-xs text-[#F3ECD2]/45">/</span>
          <span className="text-xl font-medium tracking-[0.14em] text-[#D92323] tabular-nums sm:text-2xl">
            {String(percent).padStart(3, "0")}%
          </span>
        </div>
      </div>

      {/* Horizontal Cinema-Scope Split Laser Seam */}
      <div
        ref={seamRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 top-1/2 z-30 h-[2px] -translate-y-1/2 bg-[#D92323] opacity-0 shadow-[0_0_20px_rgba(217,35,35,0.95)]"
      />
    </div>
  );
}
