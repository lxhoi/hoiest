<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Images and videos

- `scripts/media.mjs` runs before `dev` and `build`. It makes smaller copies of everything in `public/projects` and writes `src/data/media.json`. Neither is committed. Run `npm run media` after adding a file while the dev server is running.
- Get URLs from `getMedia()` in `src/lib/media.ts`, not by joining paths. They carry a content hash, and browsers keep them for a year.
- Avoid GIFs, which are several times heavier. Use a silent `.mp4` with `-poster.jpg` beside it, and a lighter `-preview.mp4` when the full file is over about 4 MB.
