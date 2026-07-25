"use client";

import type { ImgHTMLAttributes } from "react";

type GeneratedPreviewImageProps = Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "alt"
> & {
  alt: string;
};

/**
 * Renders previews generated inside the browser from blob: or data: URLs.
 * These transient assets cannot benefit from the Next.js image optimizer.
 */
/* eslint-disable @next/next/no-img-element */
export function GeneratedPreviewImage({
  alt,
  ...props
}: GeneratedPreviewImageProps) {
  return <img alt={alt} {...props} />;
}
