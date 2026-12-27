/**
 * Prepares everything in public/projects for the web. Runs before `next dev` and `next build`.
 *
 * - Each image gets smaller WebP copies in public/_media, so a phone never downloads a 5760px file.
 * - src/data/media.json lists the copies, the image sizes and a content hash for every file.
 *   URLs carry the hash, so browsers can keep files for good and still see a replaced one.
 *
 * Copies are kept in .next/cache/media, which Vercel restores between builds.
 */
import {createHash} from 'node:crypto';
import {copyFile, mkdir, readdir, readFile, rename, rm, writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {availableParallelism} from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const PUBLIC = 'public';
const SOURCE = '/projects';
const OUT = '/_media';
const CACHE = '.next/cache/media';
const MANIFEST = 'src/data/media.json';

const WIDTHS = [800, 1200, 1600, 2400, 3840];
const WEBP = {quality: 90, smartSubsample: true};
/** Part of every copy's name. Change it when WEBP changes. */
const SETTINGS = 'q90';
/** A copy that saves less than this over the next larger file is not worth having. */
const WORTH_IT = 0.9;

const hash = (data) => createHash('sha256').update(data).digest('hex').slice(0, 10);

async function resize(file, buffer, version) {
  const {width, height, format} = await sharp(buffer).metadata();
  const name = file.slice(SOURCE.length + 1).replace(/\.\w+$/, '').replace(/[^\w-]+/g, '-');

  const copies = [];
  for (const w of WIDTHS.filter((w) => w < width).concat(format === 'webp' ? [] : width)) {
    if (w > WIDTHS.at(-1)) continue;
    const output = `${name}-${version}-${SETTINGS}-${w}.webp`;
    const cached = path.join(CACHE, output);
    if (!existsSync(cached)) {
      // Written aside first, so an interrupted run cannot leave half a file in the cache.
      await sharp(buffer).resize(w).webp(WEBP).toFile(`${cached}.tmp`);
      await rename(`${cached}.tmp`, cached);
    }
    copies.push({w, output, size: (await readFile(cached)).length});
  }

  // Largest first. The original WebP is the top size when it is not oversized itself.
  const sources = [];
  let smallest = Infinity;
  if (format === 'webp' && width <= 4096) {
    sources.push([width, `${file}?v=${version}`]);
    smallest = buffer.length;
  }
  for (const {w, output, size} of copies.reverse()) {
    if (size > smallest * WORTH_IT) continue;
    await copyFile(path.join(CACHE, output), path.join(PUBLIC, OUT, output));
    sources.push([w, `${OUT}/${output}`]);
    smallest = size;
  }
  return {width, height, sources: sources.reverse()};
}

async function main() {
  await mkdir(CACHE, {recursive: true});
  await rm(path.join(PUBLIC, OUT), {recursive: true, force: true});
  await mkdir(path.join(PUBLIC, OUT), {recursive: true});

  const files = (await readdir(path.join(PUBLIC, SOURCE), {recursive: true}))
    .map((file) => `${SOURCE}/${file.split(path.sep).join('/')}`)
    .filter((file) => /\.(webp|png|jpe?g|mp4|gif)$/i.test(file))
    .sort();

  const manifest = {};
  const queue = [...files];
  const work = async () => {
    for (let file; (file = queue.shift()); ) {
      const buffer = await readFile(path.join(PUBLIC, file));
      if (!buffer.length) continue;
      const version = hash(buffer);
      manifest[file] = {version};
      if (!/\.(mp4|gif)$/i.test(file)) Object.assign(manifest[file], await resize(file, buffer, version));
    }
  };
  await Promise.all(Array.from({length: availableParallelism()}, work));

  const sorted = Object.fromEntries(files.filter((f) => manifest[f]).map((f) => [f, manifest[f]]));
  await writeFile(MANIFEST, JSON.stringify(sorted, null, 1) + '\n');
  console.log(`media: ${Object.keys(sorted).length} files ready`);
}

await main();
