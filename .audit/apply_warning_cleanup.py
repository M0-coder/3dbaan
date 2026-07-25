from pathlib import Path


def replace_exact(path: str, old: str, new: str, count: int = 1) -> None:
    file = Path(path)
    text = file.read_text(encoding="utf-8")
    actual = text.count(old)
    if actual != count:
        raise SystemExit(
            f"{path}: expected {count} exact match(es), found {actual}"
        )
    file.write_text(text.replace(old, new, count), encoding="utf-8")


component = Path("packages/web/src/components/generated-preview-image.tsx")
if component.exists():
    raise SystemExit(f"{component}: file already exists")
component.write_text(
    '''"use client";

import type { ImgHTMLAttributes } from "react";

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
''',
    encoding="utf-8",
)

replace_exact(
    "packages/web/src/components/controls-panel.tsx",
    'import { Button } from "@/components/ui/button";\n',
    'import { Button } from "@/components/ui/button";\n'
    'import { GeneratedPreviewImage } from '
    '"@/components/generated-preview-image";\n',
)
replace_exact(
    "packages/web/src/components/controls-panel.tsx",
    '{previewUrl && <img src={previewUrl} alt={preset.name} '
    'className="h-full w-full object-cover" />}',
    '''{previewUrl && (
                  <GeneratedPreviewImage
                    src={previewUrl}
                    alt={preset.name}
                    className="h-full w-full object-cover"
                  />
                )}''',
)

replace_exact(
    "packages/web/src/components/export-bar.tsx",
    'import { Button } from "@/components/ui/button";\n',
    'import { Button } from "@/components/ui/button";\n'
    'import { GeneratedPreviewImage } from '
    '"@/components/generated-preview-image";\n',
)
replace_exact(
    "packages/web/src/components/export-bar.tsx",
    '    [canvasRef, stopRecording]\n',
    '    [canvasRef, stopRecording, videoQuality]\n',
)
replace_exact(
    "packages/web/src/components/export-bar.tsx",
    '  }, [captureFn, resolution, withBg, aspectRatioValue]);\n',
    '  }, [captureFn, withBg, aspectRatioValue]);\n',
)
replace_exact(
    "packages/web/src/components/export-bar.tsx",
    '    videoQuality,\n    aspectRatioValue,\n  ]);\n',
    '    videoQuality,\n    aspectRatioValue,\n    aspect,\n  ]);\n',
)
replace_exact(
    "packages/web/src/components/export-bar.tsx",
    '''            <img
              src={capturedImage}
              alt="Captured preview"
              className="w-full max-h-[60vh] object-contain"
            />''',
    '''            <GeneratedPreviewImage
              src={capturedImage}
              alt="Captured preview"
              className="w-full max-h-[60vh] object-contain"
            />''',
)

replace_exact(
    "packages/web/src/components/input-panel.tsx",
    'import { Button } from "@/components/ui/button";\n',
    'import { Button } from "@/components/ui/button";\n'
    'import { GeneratedPreviewImage } from '
    '"@/components/generated-preview-image";\n',
)
replace_exact(
    "packages/web/src/components/input-panel.tsx",
    '''                    <img
                      src={previewUrl}
                      alt={uploadedFileName}
                      className="rounded-lg border border-white/[0.06] bg-white p-4 aspect-square w-full object-contain block"
                    />''',
    '''                    <GeneratedPreviewImage
                      src={previewUrl}
                      alt={uploadedFileName}
                      className="rounded-lg border border-white/[0.06] bg-white p-4 aspect-square w-full object-contain block"
                    />''',
)

replace_exact(
    "packages/web/src/components/svg-to-3d-canvas.tsx",
    '  }, [gl, scene, camera, registerCapture, shadowRef, bgPlaneRef]);\n',
    '  }, [gl, scene, camera, registerCapture, shadowRef, lightOrbRef, '
    'bgPlaneRef]);\n',
)

replace_exact(
    "packages/web/src/components/video-trimmer.tsx",
    'import { Button } from "@/components/ui/button";\n',
    'import { Button } from "@/components/ui/button";\n'
    'import { GeneratedPreviewImage } from '
    '"@/components/generated-preview-image";\n',
)
replace_exact(
    "packages/web/src/components/video-trimmer.tsx",
    '''  const timeToPx = (t: number) => (t / (duration || 1)) * containerWidth;
  const pxToTime = (px: number) => Math.max(0, Math.min(duration, (px / (containerWidth || 1)) * duration));''',
    '''  const timeToPx = useCallback(
    (time: number) => (time / (duration || 1)) * containerWidth,
    [duration, containerWidth]
  );
  const pxToTime = useCallback(
    (px: number) =>
      Math.max(0, Math.min(duration, (px / (containerWidth || 1)) * duration)),
    [duration, containerWidth]
  );''',
)
replace_exact(
    "packages/web/src/components/video-trimmer.tsx",
    '    [dragging, trimStart, trimEnd, duration, onTrimStartChange, '
    'onTrimEndChange, seekTo, containerWidth]\n',
    '    [dragging, trimStart, trimEnd, duration, onTrimStartChange, '
    'onTrimEndChange, seekTo, pxToTime]\n',
)
replace_exact(
    "packages/web/src/components/video-trimmer.tsx",
    '    [trimStart, trimEnd, videoRef, containerWidth]\n',
    '    [trimStart, trimEnd, videoRef, pxToTime, seekTo]\n',
)
replace_exact(
    "packages/web/src/components/video-trimmer.tsx",
    '''                  <img
                    key={i}
                    src={thumb}
                    alt=""
                    className="h-full flex-1 object-cover"
                    draggable={false}
                  />''',
    '''                  <GeneratedPreviewImage
                    key={i}
                    src={thumb}
                    alt=""
                    className="h-full flex-1 object-cover"
                    draggable={false}
                  />''',
)
