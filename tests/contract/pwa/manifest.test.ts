import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const manifestPath = resolve(
  import.meta.dirname,
  '../../../public/manifest.webmanifest',
);

interface WebAppManifest {
  name?: string;
  short_name?: string;
  start_url?: string;
  scope?: string;
  display?: string;
  theme_color?: string;
  background_color?: string;
  icons?: Array<{ src: string; sizes: string; type?: string; purpose?: string }>;
}

describe('manifest.webmanifest', () => {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as WebAppManifest;

  it('declares standalone display and root scope for path-based satellites', () => {
    expect(manifest.name).toBe('Harbour');
    expect(manifest.short_name).toBe('Harbour');
    expect(manifest.start_url).toBe('/');
    expect(manifest.scope).toBe('/');
    expect(manifest.display).toBe('standalone');
    expect(manifest.theme_color).toBe('#5cabca');
    expect(manifest.background_color).toBe('#0d1117');
  });

  it('includes required icon sizes for Chrome install', () => {
    const icons = manifest.icons ?? [];
    const sizes = icons.map((i) => i.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    expect(icons.some((i) => i.purpose === 'maskable')).toBe(true);
  });
});
