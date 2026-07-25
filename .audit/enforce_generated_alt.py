from pathlib import Path

path = Path("packages/web/src/components/generated-preview-image.tsx")
text = path.read_text(encoding="utf-8")
old = '''import type { ImgHTMLAttributes } from "react";

/**
 * Renders previews generated inside the browser from blob: or data: URLs.
 * These transient assets cannot benefit from the Next.js image optimizer.
 */
/* eslint-disable @next/next/no-img-element */
export function GeneratedPreviewImage(
  props: ImgHTMLAttributes<HTMLImageElement>
) {
  return <img {...props} />;
}
'''
new = '''import type { ImgHTMLAttributes } from "react";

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
'''

if text.count(old) != 1:
    raise SystemExit(
        "generated-preview-image.tsx: expected one exact accessibility target"
    )

path.write_text(text.replace(old, new, 1), encoding="utf-8")
