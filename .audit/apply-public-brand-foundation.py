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


replace_exact(
    "packages/web/src/app/layout.tsx",
    'import { TooltipProvider } from "@/components/ui/tooltip";\n',
    'import { TooltipProvider } from "@/components/ui/tooltip";\nimport { PRODUCT_DESCRIPTION, PRODUCT_NAME, SITE_URL } from "@/lib/brand";\n',
)
replace_exact(
    "packages/web/src/app/layout.tsx",
    '''export const metadata: Metadata = {
  title: "3dsvg — The easiest way to turn SVGs into 3D",
  description: "Turn any SVG into interactive 3D objects. Animate and export as 4K image or video. 100% free, no account or subscription needed.",
  metadataBase: new URL("https://3dsvg.design"),
  openGraph: {
    title: "3dsvg — The easiest way to turn SVGs into 3D",
    description: "Turn any SVG into interactive 3D objects. Animate and export as 4K image or video. 100% free, no account or subscription needed.",
    url: "https://3dsvg.design",
    siteName: "3dsvg",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "3dsvg — The easiest way to turn SVGs into 3D",
    description: "Turn any SVG into interactive 3D objects. Animate and export as 4K image or video. 100% free, no account or subscription needed.",
  },
  keywords: ["3d", "svg", "react", "three.js", "embed", "webgl", "pixel art", "text to 3d", "svg to 3d", "free"],
};''',
    '''export const metadata: Metadata = {
  title: `${PRODUCT_NAME} — SVG, text, and pixel art to 3D`,
  description: PRODUCT_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: `${PRODUCT_NAME} — SVG, text, and pixel art to 3D`,
    description: PRODUCT_DESCRIPTION,
    url: SITE_URL,
    siteName: PRODUCT_NAME,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PRODUCT_NAME} — SVG, text, and pixel art to 3D`,
    description: PRODUCT_DESCRIPTION,
  },
  keywords: ["3d", "svg", "react", "three.js", "embed", "webgl", "pixel art", "text to 3d", "svg to 3d"],
};''',
)

replace_exact(
    "packages/web/src/app/page.tsx",
    '''} from "@/lib/types";''',
    '''} from "@/lib/types";
import { DEFAULT_EXPORT_BASENAME, PRODUCT_DEMO_TEXT } from "@/lib/brand";''',
)
replace_exact(
    "packages/web/src/app/page.tsx",
    '''  const [currentText, setCurrentText] = useState("3DSVG");''',
    '''  const [currentText, setCurrentText] = useState(PRODUCT_DEMO_TEXT);''',
)
replace_exact(
    "packages/web/src/app/page.tsx",
    '''    const base = inputTab === "text" && currentText ? currentText.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "3dsvg" : "3dsvg";''',
    '''    const base =
      inputTab === "text" && currentText
        ? currentText.replace(/[^a-z0-9]+/gi, "-").toLowerCase() ||
          DEFAULT_EXPORT_BASENAME
        : DEFAULT_EXPORT_BASENAME;''',
)

replace_exact(
    "packages/web/src/components/export-bar.tsx",
    'import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";\n',
    'import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";\nimport { DEFAULT_EXPORT_BASENAME } from "@/lib/brand";\n',
)
replace_exact(
    "packages/web/src/components/export-bar.tsx",
    '''      link.download = "3dsvg-export.png";''',
    '''      link.download = `${DEFAULT_EXPORT_BASENAME}-export.png`;''',
)
replace_exact(
    "packages/web/src/components/export-bar.tsx",
    '''        link.download = "3dsvg-video.webm";''',
    '''        link.download = `${DEFAULT_EXPORT_BASENAME}-video.webm`;''',
)
replace_exact(
    "packages/web/src/components/export-bar.tsx",
    '''        link.download = `3dsvg-video.${ext}`;''',
    '''        link.download = `${DEFAULT_EXPORT_BASENAME}-video.${ext}`;''',
)

replace_exact(
    "packages/web/src/components/github-star-badge.tsx",
    'import { Button } from "@/components/ui/button";\n',
    'import { Button } from "@/components/ui/button";\nimport { REPOSITORY_SLUG } from "@/lib/brand";\n',
)
replace_exact(
    "packages/web/src/components/github-star-badge.tsx",
    '''const REPO = "renatoworks/3dsvg";''',
    '''const REPO = REPOSITORY_SLUG;''',
)

replace_exact(
    "packages/web/src/components/svg-to-3d-canvas.tsx",
    ''' * Web editor wrapper around the 3dsvg engine's <SVG3D> component. Injects''',
    ''' * 3dbaan editor wrapper around the legacy engine's <SVG3D> component. Injects''',
)
replace_exact(
    "packages/web/src/components/svg-to-3d-canvas.tsx",
    'import { type TextureSettings } from "@/lib/types";\n',
    'import { type TextureSettings } from "@/lib/types";\nimport { DEFAULT_EXPORT_BASENAME } from "@/lib/brand";\n',
)
replace_exact(
    "packages/web/src/components/svg-to-3d-canvas.tsx",
    '''register3DExport((format, filename = "3dsvg") => {''',
    '''register3DExport((format, filename = DEFAULT_EXPORT_BASENAME) => {''',
)

replace_exact(
    "packages/web/src/components/text-input.tsx",
    'import { Input } from "@/components/ui/input";\n',
    'import { Input } from "@/components/ui/input";\nimport { PRODUCT_DEMO_TEXT } from "@/lib/brand";\n',
)
replace_exact(
    "packages/web/src/components/text-input.tsx",
    '''  const [text, setText] = useState(initialText ?? "3DSVG");''',
    '''  const [text, setText] = useState(initialText ?? PRODUCT_DEMO_TEXT);''',
)

print("Applied exact 3dbaan public brand foundation.")
