# 3dbaan

![3dbaan](.github/assets/demo.png)

Create interactive 3D scenes from SVGs, text, and pixel art, then export them as images, video, 3D models, or reusable React code.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Overview

**3dbaan** is a monorepo with two packages:

| Package | Description |
|---------|-------------|
| [`packages/engine`](packages/engine/) | Embeddable `<SVG3D>` React component. During the controlled migration it remains available under the legacy npm package name [`3dsvg`](https://www.npmjs.com/package/3dsvg). |
| [`packages/web`](packages/web/) | The 3dbaan visual editor for designing and exporting interactive 3D objects. |

The web editor renders the engine's `<SVG3D>` component directly, so the editor preview and generated embed use the same rendering engine.

## Current migration state

The public product identity is **3dbaan**. The internal engine package is still named `3dsvg` to keep existing embed installation instructions functional. Renaming and publishing the engine will be handled as a separate, versioned migration after a valid distribution scope is established.

## Quick Start

```bash
npm install
npm run build:engine
npm run dev:web
```

Open [http://localhost:3000](http://localhost:3000).

For deployed metadata, set `NEXT_PUBLIC_SITE_URL` to the production origin.

## Embed

The currently published compatibility package remains:

```bash
npm install 3dsvg
```

```tsx
import { SVG3D } from "3dsvg";

<SVG3D text="Hello" animate="spin" />
<SVG3D svg="/logo.svg" material="gold" />
```

See the full [engine documentation](packages/engine/README.md) for all props.

## Web Editor Features

- **4 input methods** — Text, Pixel Editor, SVG Code, and File Upload
- **10 material presets** — Default, Plastic, Metal, Glass, Rubber, Chrome, Gold, Clay, Emissive, and Holographic
- **7 animations** — Spin, Float, Pulse, Wobble, Swing, Spin+Float, or static
- **Textures** — Procedural presets or custom uploads
- **Configurable lighting** — Key light position and intensity, ambient light, and shadows
- **PNG export** — Transparent or with background, up to 4K resolution
- **Video export** — 60fps capture, trimming, MP4 conversion through FFmpeg WASM, and WebM
- **3D model export** — GLB, STL, OBJ, and PLY
- **Camera mode** — Shutter control, aspect-ratio picker, and viewfinder overlay
- **Interactive canvas** — Drag rotation, momentum, zoom, and cursor-follow orbit
- **Embed code export** — Copy-ready `<SVG3D>` JSX generated from the editor state
- **Drag and drop** — Load SVG files directly into the editor

## Project Structure

```text
3dbaan/
├── packages/
│   ├── engine/                 # legacy npm package name: "3dsvg"
│   │   └── src/
│   │       ├── index.tsx       # SVG3D component and public API
│   │       ├── scene.tsx       # Three.js scene and extruded SVG rendering
│   │       ├── controls.tsx    # animations and smooth controls
│   │       ├── materials.ts    # PBR material presets
│   │       ├── types.ts        # SVG3DProps and defaults
│   │       └── use-font.ts     # font loading
│   └── web/                    # Next.js editor application
│       └── src/
│           ├── app/            # application routes
│           ├── components/     # editor and export UI
│           └── lib/            # brand, textures, FFmpeg, and utilities
├── config/                     # security and performance policies
├── scripts/                    # deterministic verification scripts
└── package.json                # npm workspaces root
```

## Quality Gates

Every pull request runs:

- locked dependency installation;
- ESLint with the Next.js 16 and React 19 rules;
- engine and web builds;
- bundle-size budgets;
- production dependency advisory policy.

## Tech Stack

| Library | Purpose |
|---------|---------|
| [Next.js 16](https://nextjs.org/) | Web application framework |
| [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) | Declarative Three.js rendering |
| [Three.js](https://threejs.org/) | 3D rendering |
| [tsup](https://tsup.egoist.dev/) | Engine bundling |
| [opentype.js](https://opentype.js.org/) | Font-to-vector conversion |
| [FFmpeg WASM](https://ffmpegwasm.netlify.app/) | Browser video conversion |
| [shadcn/ui](https://ui.shadcn.com/) | UI components |
| [Tailwind CSS v4](https://tailwindcss.com/) | Styling |

## License and upstream

3dbaan is distributed under the MIT License. It is based on the upstream `renatoworks/3dsvg` project. Original copyright, license text, and source provenance are preserved in [`LICENSE`](LICENSE) and [`UPSTREAM.md`](UPSTREAM.md).
