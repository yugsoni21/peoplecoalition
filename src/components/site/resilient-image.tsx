"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

type Props = {
  src: string | null | undefined;
  fallbackSrc: string;
  alt: string;
  className?: string;
  sizes?: string;
};

/** Next/Image wrapper that falls back when the main image fails to load. */
export function ResilientFillImage({
  src,
  fallbackSrc,
  alt,
  className,
  sizes,
}: Props) {
  const primary = useMemo(() => {
    const trimmed = (src ?? "").trim();
    return trimmed.length > 0 ? trimmed : fallbackSrc;
  }, [src, fallbackSrc]);

  const [activeSrc, setActiveSrc] = useState(primary);

  return (
    <Image
      src={activeSrc}
      alt={alt}
      fill
      className={className}
      sizes={sizes}
      onError={() => {
        if (activeSrc !== fallbackSrc) setActiveSrc(fallbackSrc);
      }}
    />
  );
}
