<img src="study/public/visuals/four-hearts-v9/hearts.png" width="86" align="right" alt="" />

# FOUR HEARTS

**[Index · 翻作品](https://all-about-me-phi.vercel.app/#index)　/　[Room · 进书房](https://all-about-me-phi.vercel.app/#room)**

我是王心蕊，Olivia。这是我的作品集，也是我写东西的地方。

在首页，你可以跟着一封侨批从南洋回到潮汕，也可以展开一张揉皱的纸，读一篇小说。点一下那台笑脸电脑，就进了我的书房。桌上的 Macintosh 里，还能找到刚才那封信。

I keep my projects and writing here. Start on paper in the **Index**, or step into the **Room** and open the Macintosh on the desk. Both paths lead to the same work. You can read the Index without loading the 3D scene.

## A few places to start

- [BioAZ Agent Workbench](https://all-about-me-phi.vercel.app/#index/build/bioaz-agent-workbench) — Trace a quote back to its inputs and review the evidence behind a draft report.
- [潮来有信 · A Letter, After It Arrives](https://all-about-me-phi.vercel.app/#index/question/qiaopi) — Follow a letter and the money it carried through three illustrated posters.
- [KNOCK KNOCK](https://all-about-me-phi.vercel.app/#index/play/knock-knock) — How long should a light wait before it answers you?
- [作茧 · Cocoon](https://all-about-me-phi.vercel.app/#index/journal/cocoon) — A short story in Chinese, told by a young poet and an old forest ranger.

## Run locally

The React and TypeScript app lives in [`study/`](study/). Vite builds the site. Three.js and React Three Fiber render the Room.

```sh
git clone https://github.com/wongolivia336-a11y/four-hearts.git
cd four-hearts/study
npm ci
npm run dev
```

Open the URL printed by Vite. Append `#room` to enter the study directly. Run `npm run build` for a type check and production build, then `npm run preview` to inspect it locally.

## Where things live

| Area | Start here |
| --- | --- |
| Index, Room and browser history | [App.tsx](study/src/App.tsx) |
| Paper desk, clover and notes | [IndexV9Page.tsx](study/src/ui/IndexV9Page.tsx) · [DeskPrint.tsx](study/src/ui/DeskPrint.tsx) |
| Projects and writing | [library.ts](study/src/data/library.ts) · [journal.ts](study/src/data/journal.ts) · [article files](study/src/data/journal-content) |
| Room objects and close-ups | [layout.ts](study/src/scene/layout.ts) · [hotspots.ts](study/src/data/hotspots.ts) · [CameraRig.tsx](study/src/scene/CameraRig.tsx) |
| Macintosh and project links | [LaptopDesktop.tsx](study/src/scene/LaptopDesktop.tsx) · [macSites.ts](study/src/data/macSites.ts) |

For routes, debugging and content conventions, read the [app notes](study/README.md). For lighting and geometry, see the [3D handoff](study/docs/3d-visual-upgrade-handoff.md).

<details>
<summary>Scene and asset notes for contributors</summary>

### Room

The room is assembled from primitives, procedural textures and lighting. Keep shared positions in `scene/layout.ts` so the camera targets in `data/hotspots.ts` follow the objects. The scene and DOM share [an external store](study/src/interaction/studyStore.ts).

Keep the native Three.js soft shadow map when editing lights. A previous Drei `SoftShadows` shader called `unpackRGBAToDepth` and broke material rendering. If metal and clearcoat both turn matte, check the shader console first.

### Media

- Edit account links in [links.ts](study/src/data/links.ts). Keep API keys out of browser code.
- See [audio](study/public/audio/README.md) and [poster artwork](study/public/posters/README.md) for asset formats and credits. From the repository root, `node scripts/fetch-posters.mjs` reads `TMDB_API_KEY` from your environment and writes poster URLs to `study/src/data/films.json`.
- From the repository root, `python scripts/render-portfolio.py "path/to/portfolio.pdf"` generates WebP spreads and a smaller PDF for download. This requires PyMuPDF and Pillow. The script handles complex spreads by wrapping them as XObjects.

### Hosting

The root [vercel.json](vercel.json) installs and builds in `study/`, serves `study/dist` and rewrites paths to the app entry point. Keep the repository root as the Vercel Root Directory when using this configuration.

</details>
