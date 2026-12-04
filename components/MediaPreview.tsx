"use client";

import React from "react";
import Image from "next/image";
import { Film } from "lucide-react";
import {
  isVideoUrl,
  toWebSafeImageUrl,
  toWebSafeVideoUrl,
} from "@/lib/media-items";

interface MediaPreviewProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  controls?: boolean;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  objectFit?: "cover" | "contain";
  showMediaBadge?: boolean;
  onVideoDimensions?: (dims: { width: number; height: number }) => void;
}

/**
 * Unified renderer for local portfolio frames, Cloudinary images, videos, and PDF thumbnails.
 */
export function MediaPreview({
  src,
  alt,
  className = "",
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  controls = false,
  autoPlay = false,
  muted = true,
  loop = false,
  objectFit = "cover",
  showMediaBadge = false,
  onVideoDimensions,
}: MediaPreviewProps) {
  const fitClass = objectFit === "contain" ? "object-contain" : "object-cover";

  if (isVideoUrl(src)) {
    const safeVideoSrc = toWebSafeVideoUrl(src, alt);
    return (
      <div className="relative h-full w-full bg-[#060606]">
        <video
          src={safeVideoSrc}
          controls={controls}
          autoPlay={autoPlay}
          muted={muted}
          loop={loop}
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            if (v.videoWidth > 0 && v.videoHeight > 0) {
              onVideoDimensions?.({
                width: v.videoWidth,
                height: v.videoHeight,
              });
            }
          }}
          className={`h-full w-full ${fitClass} ${className}`}
        />
        {showMediaBadge && !controls && (
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 border border-white/25 bg-[#080808]/85 px-2 py-0.5 font-mono text-[9px] tracking-[0.18em] text-[#F3ECD2] uppercase">
            <Film size={10} className="text-[#D92323]" />
            <span>VIDEO</span>
          </span>
        )}
      </div>
    );
  }

  const safeSrc = toWebSafeImageUrl(src);
  const isRemote =
    safeSrc.startsWith("http://") || safeSrc.startsWith("https://");

  return (
    <Image
      src={safeSrc}
      alt={alt}
      fill
      priority={priority}
      unoptimized={isRemote}
      sizes={sizes}
      className={`${fitClass} ${className}`}
    />
  );
}
