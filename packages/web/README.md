# 3dbaan — Web Editor

The 3dbaan visual editor creates interactive 3D objects from SVGs, text, and pixel art. It exports images, video, 3D model files, and reusable React embed code.

## Development

From the **monorepo root**:

```bash
npm install
npm run build:engine   # build the engine first
npm run dev:web        # http://localhost:3000
```

Or from this directory:

```bash
npm run dev
```

Set `NEXT_PUBLIC_SITE_URL` to the deployed production origin so metadata and social previews use the correct URL.

## Engine compatibility

The web editor imports the engine as a workspace dependency using the legacy technical package name:

```json
"3dsvg": "file:../engine"
```

This name is intentionally unchanged during the public-brand migration because generated embed code currently installs the published `3dsvg` package. The engine package migration will be handled separately after a valid 3dbaan distribution scope is available.

## Features

- **4 input methods** — Text, Pixel Editor, SVG Code, and File Upload
- **10 material presets** — Default, Plastic, Metal, Glass, Rubber, Chrome, Gold, Clay, Emissive, and Holographic
- **7 animations** — Spin, Float, Pulse, Wobble, Swing, Spin+Float, or static
- **Textures** — Procedural presets or custom uploads
- **Configurable lighting** — Key light, ambient light, and shadows
- **PNG export** — Transparent or with background, up to 4K resolution
- **Video export** — 60fps capture, trimming, MP4 conversion, and WebM
- **3D model export** — GLB, STL, OBJ, and PLY
- **Camera mode** — Shutter control, aspect-ratio picker, and viewfinder overlay
- **Interactive canvas** — Drag rotation, momentum, zoom, and cursor-follow orbit
- **Embed code export** — Copy-ready `<SVG3D>` JSX generated from the editor state
- **Drag and drop** — Load SVG files directly into the editor

## Quality and security

The application is checked by permanent pull-request gates for:

- locked dependency installation;
- ESLint and React safety rules;
- complete engine and web builds;
- bundle-size budgets;
- production dependency advisories.

Conservative HTTP response headers are configured in `next.config.ts`.

## Tech Stack

| Library | Purpose |
|---------|---------|
| [Next.js 16](https://nextjs.org/) | Application framework |
| [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) | Declarative Three.js rendering |
| [Framer Motion](https://www.framer.com/motion/) | UI animation |
| [FFmpeg WASM](https://ffmpegwasm.netlify.app/) | Browser video conversion |
| [shadcn/ui](https://ui.shadcn.com/) | UI components |
| [Tailwind CSS v4](https://tailwindcss.com/) | Styling |

## License and upstream

The web editor is distributed under the MIT License. Original upstream copyright and provenance are preserved in the repository root [`LICENSE`](../../LICENSE) and [`UPSTREAM.md`](../../UPSTREAM.md).
