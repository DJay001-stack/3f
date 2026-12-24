import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';

const env = {
  ...process.env,
  SUPABASE_URL: 'https://example.com',
  SUPABASE_PUBLISHABLE_KEY: 'public-test-value',
  VITE_SUPABASE_URL: 'https://example.com',
  VITE_SUPABASE_PUBLISHABLE_KEY: 'public-test-value',
  LOVABLE_ASSET_ORIGIN: 'https://example.com',
};
const check = (overrides: Record<string, string>) => execFileSync(process.execPath, ['scripts/prepare-vercel.mjs', '--check'], {
  cwd: process.cwd(), env: { ...env, ...overrides }, encoding: 'utf8', stdio: 'pipe',
});

describe('Préparation Vercel', () => {
  it('valide les pointeurs existants sans télécharger ni modifier les images', () => {
    expect(check({})).toMatch(/Configuration validée : 66 images/);
  });
  it('refuse de produire un site sans origine pour les images', () => {
    expect(() => check({ LOVABLE_ASSET_ORIGIN: '' })).toThrow(/LOVABLE_ASSET_ORIGIN/);
  });
  it('refuse une origine non sécurisée', () => {
    expect(() => check({ LOVABLE_ASSET_ORIGIN: 'http://example.com' })).toThrow(/HTTPS/);
  });
  it('refuse les identifiants dans une origine', () => {
    expect(() => check({ LOVABLE_ASSET_ORIGIN: 'https://user:password@example.com' })).toThrow(/identifiants/);
  });
  it('refuse une configuration sans les variables serveur', () => {
    expect(() => check({ SUPABASE_URL: '' })).toThrow(/Variables Vercel manquantes/);
  });
  it('prépare une image au chemin original pour la sortie statique Vercel', () => {
    const directory = mkdtempSync(join(tmpdir(), 'vercel-assets-'));
    try {
      mkdirSync(join(directory, 'src/assets'), { recursive: true });
      writeFileSync(join(directory, 'src/assets/sample.asset.json'), JSON.stringify({
        url: '/__l5e/assets-v1/abcd/sample.png', size: 4, content_type: 'image/png',
      }));
      const script = pathToFileURL(resolve('scripts/prepare-vercel.mjs')).href;
      execFileSync(process.execPath, ['--input-type=module', '--eval', `
        globalThis.fetch = async (url, options) => {
          if (url.href !== 'https://example.com/__l5e/assets-v1/abcd/sample.png' || options.redirect !== 'error') throw new Error('Unexpected request');
          return new Response(new Uint8Array([1, 2, 3, 4]), {headers: {'content-type': 'image/png'}});
        };
        await import(${JSON.stringify(script)});
      `], { cwd: directory, env, stdio: 'pipe' });
      expect([...readFileSync(join(directory, 'public/__l5e/assets-v1/abcd/sample.png'))]).toEqual([1, 2, 3, 4]);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
  it('refuse une page de connexion à la place d’une image', () => {
    const script = pathToFileURL(resolve('scripts/prepare-vercel.mjs')).href;
    expect(() => execFileSync(process.execPath, ['--input-type=module', '--eval', `
      globalThis.fetch = async () => new Response('<html>Connexion</html>', {headers: {'content-type': 'text/html'}});
      await import(${JSON.stringify(script)});
    `], { cwd: process.cwd(), env, stdio: 'pipe' })).toThrow(/ne sert pas l’image attendue/);
  });
});