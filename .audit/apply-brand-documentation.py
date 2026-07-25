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
    "packages/engine/README.md",
    "# 3dsvg",
    "# 3dbaan Engine",
)
replace_exact(
    "packages/engine/README.md",
    "![3dsvg](https://raw.githubusercontent.com/renatoworks/3dsvg/main/.github/assets/demo.png)",
    "![3dbaan engine](../../.github/assets/demo.png)",
)
replace_exact(
    "packages/engine/README.md",
    "The easiest way to turn SVGs into interactive React 3D components.",
    "The compatibility engine used by 3dbaan to turn SVGs and text into interactive React 3D components.",
)
replace_exact(
    "packages/engine/README.md",
    "[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://github.com/renatoworks/3dsvg/blob/main/LICENSE)",
    "[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)",
)
replace_exact(
    "packages/engine/README.md",
    '''[![npm bundle size](https://img.shields.io/bundlephobia/minzip/3dsvg)](https://bundlephobia.com/package/3dsvg)

## Install''',
    '''[![npm bundle size](https://img.shields.io/bundlephobia/minzip/3dsvg)](https://bundlephobia.com/package/3dsvg)

> Compatibility note: the engine still uses the legacy npm name `3dsvg`. The public product and web editor are branded as **3dbaan**. Package migration will be versioned separately so existing embeds continue to install successfully.

## Install''',
)
replace_exact(
    "packages/engine/README.md",
    "Design 3D objects visually and export embed code at [3dsvg.design](https://3dsvg.design).",
    "Design 3D objects visually and export embed code with the [3dbaan web editor](../web/README.md).",
)
replace_exact(
    "packages/engine/README.md",
    '''## License

MIT — [Renato Costa](https://renato.works)

Made in [Blueberry](https://meetblueberry.com) 🫐''',
    '''## License and upstream

The engine is distributed under the MIT License. Original copyright and source provenance are preserved in the repository root [`LICENSE`](../../LICENSE), the package [`LICENSE`](LICENSE), and [`UPSTREAM.md`](../../UPSTREAM.md).''',
)

replace_exact("llms.txt", "# 3dsvg", "# 3dbaan")
replace_exact(
    "llms.txt",
    "Monorepo containing an embeddable React 3D component and a visual web editor.",
    "3dbaan monorepo containing an embeddable React 3D engine and a visual web editor.",
)
replace_exact(
    "llms.txt",
    "Live editor: https://3dsvg.design",
    "Web editor: packages/web (deployment origin configured with NEXT_PUBLIC_SITE_URL)",
)
replace_exact(
    "llms.txt",
    "npm package: https://www.npmjs.com/package/3dsvg",
    "Compatibility npm package: https://www.npmjs.com/package/3dsvg",
)
replace_exact(
    "llms.txt",
    "GitHub: https://github.com/renatoworks/3dsvg",
    "GitHub: https://github.com/morimilpabfelon-cell/3dbaan",
)
replace_exact(
    "llms.txt",
    '''- packages/engine — The `<SVG3D>` React component, published to npm as "3dsvg". Renders extruded 3D objects from SVGs or text with PBR materials, textures, animations, configurable lighting, and shadows.''',
    '''- packages/engine — The `<SVG3D>` React component used by 3dbaan, currently published under the legacy npm name "3dsvg". Renders extruded 3D objects from SVGs or text with PBR materials, textures, animations, configurable lighting, and shadows.''',
)
replace_exact(
    "llms.txt",
    '''- packages/web — Next.js visual editor at 3dsvg.design. Renders the engine's `<SVG3D>` component directly — what users see in the editor is exactly what they get with the embed. Adds export (PNG up to 4K; video MP4/WebM; 3D model as GLB/STL/OBJ/PLY), draggable light controls, and a background plane.''',
    '''- packages/web — 3dbaan Next.js visual editor. Renders the engine's `<SVG3D>` component directly — what users see in the editor is exactly what they get with the embed. Adds export (PNG up to 4K; video MP4/WebM; 3D model as GLB/STL/OBJ/PLY), draggable light controls, and a background plane.''',
)

replace_exact("packages/engine/llms.txt", "# 3dsvg", "# 3dbaan Engine")
replace_exact(
    "packages/engine/llms.txt",
    "npm: https://www.npmjs.com/package/3dsvg",
    "Compatibility npm package: https://www.npmjs.com/package/3dsvg",
)
replace_exact(
    "packages/engine/llms.txt",
    "Visual editor: https://3dsvg.design",
    "Visual editor: packages/web (3dbaan)",
)
replace_exact(
    "packages/engine/llms.txt",
    "GitHub: https://github.com/renatoworks/3dsvg",
    "GitHub: https://github.com/morimilpabfelon-cell/3dbaan",
)

replace_exact(
    ".claude/CLAUDE.md",
    "3dsvg is a monorepo with two packages:",
    "3dbaan is a monorepo with two packages:",
)
replace_exact(
    ".claude/CLAUDE.md",
    "- **`packages/engine`** — `<SVG3D>` React component published to npm as `3dsvg`",
    "- **`packages/engine`** — `<SVG3D>` React component retained under the legacy npm name `3dsvg` for embed compatibility",
)
replace_exact(
    ".claude/CLAUDE.md",
    "- **`packages/web`** — Next.js visual editor at 3dsvg.design",
    "- **`packages/web`** — 3dbaan Next.js visual editor; production origin is configured with `NEXT_PUBLIC_SITE_URL`",
)

replace_exact(
    "DESIGN.md",
    "|  3DSVG                                                   [Export]       |",
    "|  3DBAAN                                                  [Export]       |",
)
replace_exact(
    "packages/engine/src/index.tsx",
    " * Entry point for the 3dsvg engine. Resolves text-to-SVG via Google Fonts,",
    " * Entry point for the legacy engine package used by 3dbaan. Resolves text-to-SVG via Google Fonts,",
)
replace_exact(
    "packages/engine/src/types.ts",
    " * Public type definitions for the 3dsvg engine. SVG3DProps is the single",
    " * Public type definitions for the legacy engine package used by 3dbaan. SVG3DProps is the single",
)
replace_exact(
    "packages/web/src/lib/types.ts",
    ' * Material types come from the engine ("3dsvg").',
    ' * Material types come from the legacy engine package ("3dsvg").',
)

print("Applied exact 3dbaan documentation migration.")
