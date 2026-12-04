"use client";

import React, { useState } from "react";
import Image from "next/image";

const OPTIMIZED_HOSTS = [
  "public.blob.vercel-storage.com",
  "i.ytimg.com",
  "images.unsplash.com",
];

function isOptimizableRemoteUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith("/")) return true;
  try {
    const parsed = new URL(url);
    return OPTIMIZED_HOSTS.some(
      (host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`)
    );
  } catch {
    return false;
  }
}

export interface SmartImageProps {
  src: string | null | undefined;
  alt: string;
  fallbackSrc?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
  quality?: number;
  draggable?: boolean;
}

export default function SmartImage({
  src,
  alt,
  fallbackSrc = "/images/seed/hero-ponpes.svg",
  fill = false,
  width,
  height,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  priority = false,
  className = "",
  quality = 80,
  draggable,
}: SmartImageProps) {
  const initialSrc = src && src.trim().length > 0 ? src.trim() : fallbackSrc;
  const [imgSrc, setImgSrc] = useState(initialSrc);
  const [loaded, setLoaded] = useState(false);

  const effectiveSrc = imgSrc || fallbackSrc;
  const lower = effectiveSrc.toLowerCase();
  const isSvgOrData =
    lower.includes(".svg") ||
    lower.startsWith("data:") ||
    lower.startsWith("blob:");
  const canOptimize = !isSvgOrData && isOptimizableRemoteUrl(effectiveSrc);

  const handleError = () => {
    if (imgSrc !== fallbackSrc) {
      setImgSrc(fallbackSrc);
    }
    setLoaded(true);
  };

  if (fill) {
    return (
      <Image
        src={effectiveSrc}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        quality={quality}
        unoptimized={!canOptimize}
        draggable={draggable}
        onLoad={() => setLoaded(true)}
        onError={handleError}
        className={`${className} transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    );
  }

  return (
    <Image
      src={effectiveSrc}
      alt={alt}
      width={width || 800}
      height={height || 600}
      sizes={sizes}
      priority={priority}
      quality={quality}
      unoptimized={!canOptimize}
      draggable={draggable}
      onLoad={() => setLoaded(true)}
      onError={handleError}
      className={`${className} transition-opacity duration-300 ${
        loaded ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}

