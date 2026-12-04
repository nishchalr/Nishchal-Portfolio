"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ChevronRight, RotateCcw } from "lucide-react";

interface ClothSlide {
  index: string;
  title: string;
  tag: string;
  src: string;
}

const CLOTH_SLIDES: ClothSlide[] = [
  {
    index: "01",
    title: "SCHRÖDINGER'S CAT",
    tag: "GRADED FRAME // 01",
    src: "/portfolio/frames/frame-01-graded.jpg",
  },
  {
    index: "02",
    title: "CRIMSON MARSH",
    tag: "SILHOUETTE // STUDY",
    src: "/portfolio/stills/still-02-dusk.jpg",
  },
  {
    index: "03",
    title: "CHITRAMANDIRA",
    tag: "IDENTITY // EMBLEM",
    src: "/portfolio/design/chitramandira.jpg",
  },
  {
    index: "04",
    title: "SOLAR HAZE",
    tag: "GOLDEN HOUR // LIGHT",
    src: "/portfolio/stills/still-04-golden.jpg",
  },
  {
    index: "05",
    title: "AU — THE LEGION",
    tag: "GOLD CREST // 79",
    src: "/portfolio/design/au-legion.jpg",
  },
  {
    index: "06",
    title: "FERRY AT LAST LIGHT",
    tag: "BACKWATERS // DUSK",
    src: "/portfolio/stills/still-07-boat.jpg",
  },
];

/**
 * Draws a vivid, high-contrast photography/artwork slide onto an offscreen
 * 1024x1024 canvas with subtle silk twill weave and crimson selvedge border.
 */
function paintSlideToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement | null,
  slide: ClothSlide
) {
  const size = canvas.width;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = "#141313";
  ctx.fillRect(0, 0, size, size);

  const pad = 24;
  const boxW = size - pad * 2;
  const boxH = size - pad * 2;

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = boxW / boxH;
    let drawW = boxW;
    let drawH = boxH;
    let offsetX = pad;
    let offsetY = pad;

    if (imgRatio > boxRatio) {
      drawH = boxH;
      drawW = boxH * imgRatio;
      offsetX = pad - (drawW - boxW) * 0.5;
    } else {
      drawW = boxW;
      drawH = boxW / imgRatio;
      offsetY = pad - (drawH - boxH) * 0.5;
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(pad, pad, boxW, boxH);
    ctx.clip();
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

    // Light edge vignette so fabric depth reads cleanly without dimming artwork
    const vig = ctx.createRadialGradient(
      size * 0.5,
      size * 0.5,
      size * 0.28,
      size * 0.5,
      size * 0.5,
      size * 0.68
    );
    vig.addColorStop(0, "rgba(8,8,8,0)");
    vig.addColorStop(1, "rgba(8,8,8,0.28)");
    ctx.fillStyle = vig;
    ctx.fillRect(pad, pad, boxW, boxH);
    ctx.restore();
  }

  ctx.fillStyle = "rgba(243, 236, 210, 0.02)";
  for (let i = 0; i < size; i += 6) {
    ctx.fillRect(0, i, size, 1);
    ctx.fillRect(i, 0, 1, size);
  }

  ctx.strokeStyle = "rgba(243, 236, 210, 0.34)";
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, boxW, boxH);

  ctx.strokeStyle = "#D92323";
  ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, size - 20, size - 20);

  ctx.fillStyle = "#D92323";
  ctx.fillRect(pad + 14, pad + 14, 12, 12);

  ctx.fillStyle = "rgba(8, 8, 8, 0.78)";
  ctx.fillRect(pad + 14, size - pad - 44, 168, 28);
  ctx.fillStyle = "#F3ECD2";
  ctx.font = "600 13px monospace";
  ctx.fillText(`${slide.index} // ${slide.tag}`, pad + 24, size - pad - 25);
}

function createSilkBumpTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < size; i += 4) {
      ctx.fillStyle = i % 8 === 0 ? "#969696" : "#6c6c6c";
      ctx.fillRect(0, i, size, 2);
      ctx.fillRect(i, 0, 2, size);
    }
  }
  const bump = new THREE.CanvasTexture(canvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(2, 2);
  return bump;
}

/**
 * Large, vividly lit Three.js WebGL interactive Cloth / Silk Sheet simulation
 * (`PlaneGeometry(3.8, 4.4, 42, 42)`) with Verlet physics and slide cycling.
 */
export function ClothCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const resetImpulseRef = useRef<(() => void) | null>(null);
  const waveImpulseRef = useRef<(() => void) | null>(null);
  const textureSwapRef = useRef<((slide: ClothSlide) => void) | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  const currentSlide = CLOTH_SLIDES[slideIdx];

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 100);

    // Prominent framing at z ~ 4.75 filling ~80% of the Hero column, scaling gently on very narrow containers
    const updateCameraAndRenderer = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || 540;
      const h = container.clientHeight || 540;
      const aspect = Math.max(0.65, w / h);
      const baseZ = 4.75;
      const z = aspect < 0.88 ? baseZ * (0.88 / aspect) : baseZ;

      camera.aspect = w / h;
      camera.position.set(0, 0.05, z);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h);
    };

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    updateCameraAndRenderer();
    container.appendChild(renderer.domElement);

    // Bright front-facing studio illumination so artwork is vivid and clearly legible
    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const frontKey = new THREE.DirectionalLight(0xfff5e4, 1.6);
    frontKey.position.set(1.2, 2.0, 6.0);
    scene.add(frontKey);

    const sideFill = new THREE.DirectionalLight(0xf3ecd2, 0.75);
    sideFill.position.set(-2.8, 1.2, 4.5);
    scene.add(sideFill);

    const crimsonRim = new THREE.PointLight(0xd92323, 3.2, 16);
    crimsonRim.position.set(-3.0, -2.0, 2.8);
    scene.add(crimsonRim);

    const texCanvas = document.createElement("canvas");
    texCanvas.width = 1024;
    texCanvas.height = 1024;
    paintSlideToCanvas(texCanvas, null, CLOTH_SLIDES[0]);

    const colorTex = new THREE.CanvasTexture(texCanvas);
    colorTex.colorSpace = THREE.SRGBColorSpace;
    colorTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    colorTex.minFilter = THREE.LinearMipmapLinearFilter;
    colorTex.magFilter = THREE.LinearFilter;

    const bumpMap = createSilkBumpTexture();

    const imgCache = new Map<string, HTMLImageElement>();
    let mounted = true;

    const loadAndApplySlide = (slide: ClothSlide) => {
      const cached = imgCache.get(slide.src);
      if (cached && cached.complete && cached.naturalWidth > 0) {
        paintSlideToCanvas(texCanvas, cached, slide);
        colorTex.needsUpdate = true;
        return;
      }
      const img = new window.Image();
      img.onload = () => {
        imgCache.set(slide.src, img);
        if (!mounted) return;
        paintSlideToCanvas(texCanvas, img, slide);
        colorTex.needsUpdate = true;
      };
      img.src = slide.src;
    };

    CLOTH_SLIDES.forEach((s, idx) => {
      if (idx === 0) {
        loadAndApplySlide(s);
      } else {
        const pre = new window.Image();
        pre.onload = () => imgCache.set(s.src, pre);
        pre.src = s.src;
      }
    });

    textureSwapRef.current = loadAndApplySlide;

    // Large 3.8 x 4.4 cloth mesh (42x42 subdivisions)
    const SEG = 42;
    const COLS = SEG + 1;
    const ROWS = SEG + 1;
    const CLOTH_W = 3.8;
    const CLOTH_H = 4.4;

    const geometry = new THREE.PlaneGeometry(CLOTH_W, CLOTH_H, SEG, SEG);
    const material = new THREE.MeshPhysicalMaterial({
      map: colorTex,
      bumpMap,
      bumpScale: 0.014,
      roughness: 0.44,
      metalness: 0.04,
      clearcoat: 0.14,
      clearcoatRoughness: 0.4,
      sheen: 0.85,
      sheenRoughness: 0.36,
      sheenColor: new THREE.Color(0xf3ecd2),
      side: THREE.DoubleSide,
    });

    const clothMesh = new THREE.Mesh(geometry, material);
    scene.add(clothMesh);

    const count = COLS * ROWS;
    const posAttr = geometry.attributes.position as THREE.BufferAttribute;
    const prevX = new Float32Array(count);
    const prevY = new Float32Array(count);
    const prevZ = new Float32Array(count);
    const pinned = new Uint8Array(count);

    const initParticles = () => {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const i = r * COLS + c;
          const u = c / SEG;
          const v = r / SEG;
          const x = (u - 0.5) * CLOTH_W * 0.94;
          const y = (0.5 - v) * CLOTH_H + 0.08;
          const z = Math.sin(u * Math.PI * 3) * 0.085 * v;

          posAttr.setXYZ(i, x, y, z);
          prevX[i] = x;
          prevY[i] = y;
          prevZ[i] = z;

          const isTopPin =
            r === 0 && (c === 0 || c === SEG || c === Math.floor(SEG / 2));
          pinned[i] = isTopPin ? 1 : 0;
        }
      }
      posAttr.needsUpdate = true;
      geometry.computeVertexNormals();
    };

    initParticles();
    resetImpulseRef.current = initParticles;

    const triggerWaveImpulse = () => {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const i = r * COLS + c;
          if (pinned[i]) continue;
          const u = c / SEG;
          const v = r / SEG;
          const impulseZ = Math.sin((u + v) * Math.PI * 2.2) * 0.036;
          prevZ[i] = posAttr.getZ(i) - impulseZ;
        }
      }
    };
    waveImpulseRef.current = triggerWaveImpulse;

    interface Constraint {
      a: number;
      b: number;
      rest: number;
      stiff: number;
    }
    const constraints: Constraint[] = [];
    const restX = CLOTH_W / SEG;
    const restY = CLOTH_H / SEG;
    const restDiag = Math.hypot(restX, restY);

    const addConstraint = (a: number, b: number, rest: number, stiff: number) => {
      constraints.push({ a, b, rest, stiff });
    };

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c;
        if (c < SEG) addConstraint(i, i + 1, restX, 0.95);
        if (r < SEG) addConstraint(i, i + COLS, restY, 0.95);
        if (c < SEG && r < SEG) {
          addConstraint(i, i + COLS + 1, restDiag, 0.65);
          addConstraint(i + 1, i + COLS, restDiag, 0.65);
        }
        if (c + 2 < COLS) addConstraint(i, i + 2, restX * 2, 0.35);
        if (r + 2 < ROWS) addConstraint(i, i + COLS * 2, restY * 2, 0.35);
      }
    }

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const dragIntersect = new THREE.Vector3();

    let grabbedIdx = -1;
    let grabWeights: Array<{
      idx: number;
      weight: number;
      dx: number;
      dy: number;
      dz: number;
    }> = [];
    let isPointerInside = false;
    const hoverWorld = new THREE.Vector3(999, 999, 0);
    const prevHoverWorld = new THREE.Vector3(999, 999, 0);

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer!.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(clothMesh, false);
      if (hits.length > 0) {
        renderer?.domElement.setPointerCapture(e.pointerId);
        const hitPt = hits[0].point;

        let bestIdx = 0;
        let bestDist = Infinity;
        for (let i = 0; i < count; i++) {
          const d = Math.hypot(
            posAttr.getX(i) - hitPt.x,
            posAttr.getY(i) - hitPt.y,
            posAttr.getZ(i) - hitPt.z
          );
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }

        grabbedIdx = bestIdx;
        grabWeights = [];
        const gx = posAttr.getX(bestIdx);
        const gy = posAttr.getY(bestIdx);
        const gz = posAttr.getZ(bestIdx);
        const grabRadius = 0.78;

        for (let i = 0; i < count; i++) {
          if (pinned[i]) continue;
          const dx = posAttr.getX(i) - gx;
          const dy = posAttr.getY(i) - gy;
          const dz = posAttr.getZ(i) - gz;
          const dist = Math.hypot(dx, dy, dz);
          if (dist < grabRadius) {
            const weight = Math.cos((dist / grabRadius) * (Math.PI * 0.5));
            grabWeights.push({ idx: i, weight, dx, dy, dz });
          }
        }

        dragPlane.setFromNormalAndCoplanarPoint(
          new THREE.Vector3(0, 0, 1),
          hitPt
        );
        setIsDragging(true);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      isPointerInside = true;
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(ndc, camera);

      if (grabbedIdx >= 0) {
        if (raycaster.ray.intersectPlane(dragPlane, dragIntersect)) {
          const clampedX = Math.max(-2.1, Math.min(2.1, dragIntersect.x));
          const clampedY = Math.max(-2.2, Math.min(2.2, dragIntersect.y));
          const pullZ = Math.min(0.65, Math.abs(ndc.x) * 0.42 + 0.24);

          for (const g of grabWeights) {
            const tx = clampedX + g.dx * 0.55;
            const ty = clampedY + g.dy * 0.55;
            const tz = dragIntersect.z + pullZ * g.weight + g.dz * 0.4;
            const cx = posAttr.getX(g.idx);
            const cy = posAttr.getY(g.idx);
            const cz = posAttr.getZ(g.idx);
            posAttr.setXYZ(
              g.idx,
              cx + (tx - cx) * g.weight * 0.72,
              cy + (ty - cy) * g.weight * 0.72,
              cz + (tz - cz) * g.weight * 0.72
            );
          }
        }
        return;
      }

      const hits = raycaster.intersectObject(clothMesh, false);
      if (hits.length > 0) {
        prevHoverWorld.copy(hoverWorld);
        hoverWorld.copy(hits[0].point);
      } else {
        hoverWorld.set(999, 999, 0);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (renderer?.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
      grabbedIdx = -1;
      grabWeights = [];
      setIsDragging(false);
    };

    const onPointerLeave = () => {
      isPointerInside = false;
      hoverWorld.set(999, 999, 0);
      if (grabbedIdx >= 0) {
        grabbedIdx = -1;
        grabWeights = [];
        setIsDragging(false);
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("pointerdown", onPointerDown);
    domEl.addEventListener("pointermove", onPointerMove);
    domEl.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("pointerleave", onPointerLeave);

    const ro = new ResizeObserver(updateCameraAndRenderer);
    ro.observe(container);

    const startTime = performance.now() * 0.001;
    let rafId = 0;

    const stepPhysics = () => {
      const t = performance.now() * 0.001 - startTime;
      const damping = 0.965;
      const dtSq = 0.016 * 0.016;
      const gravity = -3.8;

      const hoverSpeed =
        isPointerInside && hoverWorld.x < 100 && prevHoverWorld.x < 100
          ? hoverWorld.distanceTo(prevHoverWorld)
          : 0;

      for (let i = 0; i < count; i++) {
        if (pinned[i]) continue;

        const x = posAttr.getX(i);
        const y = posAttr.getY(i);
        const z = posAttr.getZ(i);

        const vx = (x - prevX[i]) * damping;
        const vy = (y - prevY[i]) * damping;
        const vz = (z - prevZ[i]) * damping;

        prevX[i] = x;
        prevY[i] = y;
        prevZ[i] = z;

        const windX = Math.sin(t * 1.4 + y * 1.6) * 0.45;
        const windZ =
          Math.cos(t * 1.85 + x * 1.4 + y * 0.8) * 1.05 +
          Math.sin(t * 0.7 + x * 0.9) * 0.4;

        let pushZ = 0;
        let pushX = 0;
        let pushY = 0;

        if (grabbedIdx < 0 && hoverWorld.x < 100) {
          const dist = Math.hypot(x - hoverWorld.x, y - hoverWorld.y);
          if (dist < 0.82) {
            const influence =
              (1 - dist / 0.82) * (0.8 + Math.min(2.6, hoverSpeed * 18));
            pushZ -= influence * 0.014;
            pushX += (x - hoverWorld.x) * influence * 0.0035;
            pushY += (y - hoverWorld.y) * influence * 0.0035;
          }
        }

        posAttr.setXYZ(
          i,
          x + vx + windX * dtSq + pushX,
          y + vy + gravity * dtSq + pushY,
          z + vz + windZ * dtSq + pushZ
        );
      }

      for (let iter = 0; iter < 4; iter++) {
        for (let k = 0; k < constraints.length; k++) {
          const c = constraints[k];
          const ax = posAttr.getX(c.a);
          const ay = posAttr.getY(c.a);
          const az = posAttr.getZ(c.a);
          const bx = posAttr.getX(c.b);
          const by = posAttr.getY(c.b);
          const bz = posAttr.getZ(c.b);

          const dx = bx - ax;
          const dy = by - ay;
          const dz = bz - az;
          const dist = Math.hypot(dx, dy, dz) || 0.0001;
          const diff = ((dist - c.rest) / dist) * c.stiff;

          const pinA = pinned[c.a];
          const pinB = pinned[c.b];

          if (pinA && pinB) continue;
          if (pinA) {
            posAttr.setXYZ(c.b, bx - dx * diff, by - dy * diff, bz - dz * diff);
          } else if (pinB) {
            posAttr.setXYZ(c.a, ax + dx * diff, ay + dy * diff, az + dz * diff);
          } else {
            const half = diff * 0.5;
            posAttr.setXYZ(c.a, ax + dx * half, ay + dy * half, az + dz * half);
            posAttr.setXYZ(c.b, bx - dx * half, by - dy * half, bz - dz * half);
          }
        }
      }

      posAttr.needsUpdate = true;
      geometry.computeVertexNormals();
      renderer?.render(scene, camera);
      rafId = requestAnimationFrame(stepPhysics);
    };

    rafId = requestAnimationFrame(stepPhysics);

    return () => {
      mounted = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      domEl.removeEventListener("pointerdown", onPointerDown);
      domEl.removeEventListener("pointermove", onPointerMove);
      domEl.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("pointerleave", onPointerLeave);
      geometry.dispose();
      material.dispose();
      colorTex.dispose();
      bumpMap.dispose();
      renderer?.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  const handleNextFrame = useCallback(() => {
    setSlideIdx((prev) => {
      const next = (prev + 1) % CLOTH_SLIDES.length;
      const slide = CLOTH_SLIDES[next];
      textureSwapRef.current?.(slide);
      waveImpulseRef.current?.();
      return next;
    });
  }, []);

  return (
    <div className="relative flex w-full flex-col items-center overflow-visible">
      <div
        ref={containerRef}
        data-cursor={isDragging ? "VIEW FRAME" : "EXPLORE"}
        aria-label={`Interactive 3D cloth sheet showing ${currentSlide.title} — click and drag to fold`}
        className={`relative h-[430px] w-full touch-none select-none overflow-visible sm:h-[500px] lg:h-[560px] ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      />

      {/* Single-Line Minimal Filmstrip Index & Cloth Controls Bar */}
      <div className="mt-1 flex w-full max-w-[500px] flex-nowrap items-center justify-between gap-2 overflow-hidden border border-white/[0.12] bg-[#080808]/90 px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-[#F3ECD2]/80 uppercase whitespace-nowrap">
        <div className="flex shrink-0 items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 animate-pulse bg-[#D92323]" />
          <span className="text-[#F3ECD2]/70">
            {isDragging ? "DRAPING" : "DRAG SHEET"}
          </span>
        </div>

        <div className="flex min-w-0 items-center gap-1.5 border-x border-white/[0.1] px-2">
          <span className="shrink-0 text-[#D92323] tabular-nums">
            {`${currentSlide.index}/${String(CLOTH_SLIDES.length).padStart(2, "0")}`}
          </span>
          <span className="hidden truncate text-[#F3ECD2] sm:inline">
            {currentSlide.title}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            data-cursor="EXPLORE"
            onClick={handleNextFrame}
            className="inline-flex items-center gap-1 bg-[#D92323]/15 px-2 py-1 text-[#F3ECD2] transition-colors hover:bg-[#D92323]"
          >
            <span>NEXT</span>
            <ChevronRight size={11} />
          </button>

          <button
            type="button"
            data-cursor="EXPLORE"
            onClick={() => resetImpulseRef.current?.()}
            aria-label="Reset cloth drape"
            className="inline-flex items-center gap-1 text-[#F3ECD2]/65 transition-colors hover:text-[#D92323]"
          >
            <RotateCcw size={11} />
            <span className="hidden sm:inline">RESET</span>
          </button>
        </div>
      </div>
    </div>
  );
}
