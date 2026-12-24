"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

/** Next's image service gives up when ImgBB is slow. The photo is then loaded straight from ImgBB instead. */
export function ListingImage({ alt, ...props }: ImageProps) {
  const [failedSrc, setFailedSrc] = useState<ImageProps["src"]>();
  return <Image {...props} alt={alt} unoptimized={failedSrc === props.src} onError={() => setFailedSrc(props.src)} />;
}
