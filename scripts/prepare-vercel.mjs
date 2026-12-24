import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, resolve, dirname, sep } from 'node:path';

// Keep source pointers unchanged: editorial rows may reference the same paths.
const required = ['SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY'];
const missing = required.filter(name => !process.env[name]);
if (missing.length) throw new Error(`Variables Vercel manquantes : ${missing.join(', ')}`);
const originValue = process.env['LOVABLE_ASSET_ORIGIN'];
if (!originValue) throw new Error('LOVABLE_ASSET_ORIGIN doit désigner une origine HTTPS publique servant les images existantes, sans connexion Lovable.');
const origin = new URL(originValue);
if (origin.protocol !== 'https:' || origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash) {
  throw new Error('LOVABLE_ASSET_ORIGIN doit être une origine HTTPS seule, sans identifiants, chemin ou paramètres.');
}

async function pointers(directory) {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await pointers(file));
    else if (entry.name.endsWith('.asset.json')) result.push(JSON.parse(await readFile(file, 'utf8')));
  }
  return result;
}

const root = resolve('public');
const assets = await pointers(resolve('src/assets'));
const jobs = assets.map(asset => {
  if (!/^\/__l5e\/assets-v1\/[a-f0-9-]+\/[^/]+$/.test(asset.url) || /[%\\?#]/.test(asset.url)) {
    throw new Error('Chemin d’image invalide dans un pointeur.');
  }
  const target = resolve(root, `.${asset.url}`);
  if (!target.startsWith(root + sep)) throw new Error('Chemin d’image hors du dossier public.');
  if (!Number.isSafeInteger(asset.size) || asset.size <= 0 || !asset.content_type?.startsWith('image/')) {
    throw new Error('Métadonnées d’image invalides.');
  }
  return { asset, target };
});

if (process.argv.includes('--check')) {
  console.log(`Configuration validée : ${jobs.length} images. Aucun téléchargement effectué.`);
} else {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, async () => {
    while (next < jobs.length) {
      const { asset, target } = jobs[next++];
      const response = await fetch(new URL(asset.url, origin), { redirect: 'error', signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw new Error(`Image indisponible (${response.status}) : ${asset.url}`);
      const type = response.headers.get('content-type')?.split(';')[0];
      if (type !== asset.content_type) throw new Error(`L’origine ne sert pas l’image attendue : ${asset.url}`);
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.length !== asset.size) throw new Error(`Image incomplète : ${asset.url}`);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, bytes);
    }
  }));
  console.log(`${jobs.length} images préparées pour Vercel.`);
}