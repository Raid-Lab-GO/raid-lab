#!/usr/bin/env node
// Builds public/sprites/ and src/data/sprites.json: one small WebP icon per
// Pokémon in src/data/pokemon.json, taken from the game's own icons
// (PokeMiners/pogo_assets, "Images/Pokemon - 256x256/Addressable Assets").
//
// Run with `pnpm run sprites` (needs internet). It uses sharp to resize, which is
// not a permanent dependency so CI stays light (`pnpm add -D sharp` locally first).
// Pokémon the asset set doesn't cover keep the Pokémon Showdown fallback in
// packages/data/src/localSprites.ts; they're listed in the script's output.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FETCH_TIMEOUT_MS = 30_000;
const cliArgs = process.argv.slice(2);
const dryRun = cliArgs.includes('--dry-run');
if (cliArgs.includes('--help') || cliArgs.includes('-h')) {
  console.log(`Usage: node packages/data/scripts/build-sprites.mjs [options]

Options:
  --dry-run      Resolve sprite mapping against PokeMiners tree without writing files
  -h, --help     Show this help message and exit`);
  process.exit(0);
}

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(pkgRoot, '..', '..');
const OUT_DIR = path.join(repoRoot, 'apps/web/public/sprites');
const MAP_FILE = path.join(pkgRoot, 'src/sprites.json');
const POKEMON_FILE = path.join(pkgRoot, 'src/pokemon.json');

const REPO = 'PokeMiners/pogo_assets';
const ASSET_DIR = ['Images', 'Pokemon - 256x256', 'Addressable Assets'];
const PVPOKE_GM = 'https://raw.githubusercontent.com/pvpoke/pvpoke/master/src/data/gamemaster.json';
const SIZE = 160; // Trimmed 160x160 WebP icons for crisp dense lists/tables without bloating Git
const CONCURRENCY = 16;

// App id words that the asset files spell differently.
const TOKEN_ALIAS = { alolan: 'ALOLA', galarian: 'GALARIAN', hisuian: 'HISUIAN', paldean: 'PALDEA' };
// Species with no plain icon whose default form isn't the first one alphabetically.
const FORM_OVERRIDES = {
  mimikyu: 'DISGUISED',
  oricorio_pom_pom: 'POMPOM',
  wishiwashi: 'SOLO',
  zygarde: 'FIFTY_PERCENT',
  zygarde_10: 'TEN_PERCENT',
  toxtricity: 'AMPED',
};

async function getJson(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'raid-lab-build' },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

/** File names in the asset folder, walking the git tree one level at a time (the recursive tree is too big). */
async function listAssetFiles() {
  let tree = await getJson(`https://api.github.com/repos/${REPO}/git/trees/master`);
  for (const dir of ASSET_DIR) {
    const entry = tree.tree.find((e) => e.path === dir && e.type === 'tree');
    if (!entry) throw new Error(`asset folder "${dir}" not found in ${REPO}`);
    tree = await getJson(entry.url);
  }
  return tree.tree.filter((e) => e.type === 'blob').map((e) => e.path);
}

/** dex number -> { formName ('' = plain icon) -> file name } */
function indexIcons(files) {
  const byDex = new Map();
  for (const name of files) {
    const m = /^pm(\d+)(?:\.f([A-Z0-9_]+))?\.icon\.png$/.exec(name);
    if (!m) continue; // shinies (.s.), costumes (.c), genders (.g2)
    const dex = Number(m[1]);
    if (!byDex.has(dex)) byDex.set(dex, {});
    byDex.get(dex)[m[2] ?? ''] = name;
  }
  return byDex;
}

/** The icon file for one app id, or null. Picks the form whose every word appears in the id. */
export function pickIcon(id, baseId, forms) {
  if (!forms) return null;
  if (FORM_OVERRIDES[baseId] && forms[FORM_OVERRIDES[baseId]]) return forms[FORM_OVERRIDES[baseId]];
  const tokens = baseId.split('_').map((t) => TOKEN_ALIAS[t] ?? t.toUpperCase());
  let best = null;
  let bestScore = 0;
  for (const form of Object.keys(forms)) {
    if (!form) continue;
    const words = form.split('_');
    if (!words.every((w) => tokens.includes(w))) continue;
    if (words.length > bestScore) {
      best = form;
      bestScore = words.length;
    }
  }
  if (best) return forms[best];
  if (forms['']) return forms[''];
  const normal = Object.keys(forms).find((f) => f.endsWith('NORMAL'));
  return forms[normal ?? Object.keys(forms).sort()[0]];
}

async function mapLimit(items, limit, fn) {
  const out = [];
  let next = 0;
  const workers = Array.from({ length: limit }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return out;
}

async function main() {
  let sharp = null;
  if (!dryRun) {
    try {
      sharp = (await import('sharp')).default;
    } catch {
      console.error('sharp is not installed. Install sharp locally first, then rerun `pnpm run sprites`.');
      process.exit(1);
    }
  }

  const pokemon = JSON.parse(await fs.readFile(POKEMON_FILE, 'utf8'));
  const pvpoke = await getJson(PVPOKE_GM);
  const dexOf = new Map(pvpoke.pokemon.map((p) => [p.speciesId, p.dex]));
  const icons = indexIcons(await listAssetFiles());

  const map = {};
  const missing = [];
  for (const p of pokemon) {
    const baseId = p.id.endsWith('_shadow') ? p.id.slice(0, -'_shadow'.length) : p.id;
    const dex = dexOf.get(baseId) ?? dexOf.get(p.id);
    const file = dex ? pickIcon(p.id, baseId, icons.get(dex)) : null;
    if (file) map[p.id] = file.replace(/\.icon\.png$/, '.webp');
    else missing.push(p.id);
  }

  const files = [...new Set(Object.values(map))];
  if (!dryRun) {
    const stageDir = `${OUT_DIR}.tmp-${process.pid}`;
    const backupDir = `${OUT_DIR}.bak-${process.pid}`;
    const tmpMap = `${MAP_FILE}.tmp-${process.pid}`;
    await fs.rm(stageDir, { recursive: true, force: true });
    await fs.mkdir(stageDir, { recursive: true });
    try {
      const base = `https://raw.githubusercontent.com/${REPO}/master/${ASSET_DIR.map(encodeURIComponent).join('/')}`;
      let done = 0;
      await mapLimit(files, CONCURRENCY, async (webp) => {
        const src = webp.replace(/\.webp$/, '.icon.png');
        const res = await fetch(`${base}/${encodeURIComponent(src)}`, {
          signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        });
        if (!res.ok) throw new Error(`${src}: HTTP ${res.status}`);
        const png = Buffer.from(await res.arrayBuffer());
        const out = await sharp(png)
          .trim({ threshold: 10 })
          .resize(SIZE, SIZE, {
            fit: 'contain',
            background: { r: 0, g: 0, b: 0, alpha: 0 },
          });
        await out.webp({ quality: 82, alphaQuality: 90 }).toFile(path.join(stageDir, webp));
        if (++done % 200 === 0) console.log(`${done}/${files.length} icons`);
      });

      const sorted = Object.fromEntries(Object.entries(map).sort(([a], [b]) => a.localeCompare(b)));
      const serialized = `${JSON.stringify(sorted, null, 0).replace(/,"/g, ',\n"')}\n`;
      await fs.writeFile(tmpMap, serialized);
      JSON.parse(await fs.readFile(tmpMap, 'utf8'));

      // Atomic directory & map swap: existing OUT_DIR stays intact until every fetch/encode succeeded.
      await fs.rm(backupDir, { recursive: true, force: true });
      const hadExisting = await fs
        .stat(OUT_DIR)
        .then(() => true)
        .catch(() => false);
      if (hadExisting) await fs.rename(OUT_DIR, backupDir);
      await fs.rename(stageDir, OUT_DIR);
      await fs.rename(tmpMap, MAP_FILE);
      if (hadExisting) await fs.rm(backupDir, { recursive: true, force: true });
    } catch (err) {
      await fs.rm(stageDir, { recursive: true, force: true }).catch(() => {});
      await fs.rm(tmpMap, { force: true }).catch(() => {});
      throw err;
    }
  }
  console.log(
    `${files.length} icons for ${Object.keys(map).length} Pokémon${dryRun ? ' [dry-run]' : ''}; ${missing.length} without a game icon:`
  );
  console.log(missing.join(', '));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
