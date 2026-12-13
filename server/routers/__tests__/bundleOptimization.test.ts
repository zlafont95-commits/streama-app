import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const projectRoot = path.resolve(import.meta.dirname, '../../..');
const viteConfig = fs.readFileSync(path.join(projectRoot, 'vite.config.ts'), 'utf8');

describe('production bundle optimization', () => {
  it('keeps deterministic framework, data, UI, icon, and date vendor chunk boundaries', () => {
    expect(viteConfig).toContain('manualChunks(id)');
    expect(viteConfig).toContain('vendor-react');
    expect(viteConfig).toContain('vendor-data');
    expect(viteConfig).toContain('vendor-ui');
    expect(viteConfig).toContain('vendor-icons');
    expect(viteConfig).toContain('vendor-date');
  });

  it('assigns lucide and Radix UI before the generic React matcher', () => {
    const iconIndex = viteConfig.indexOf('lucide-react');
    const radixIndex = viteConfig.indexOf('@radix-ui');
    const reactIndex = viteConfig.indexOf('node_modules/react/');
    expect(iconIndex).toBeGreaterThan(-1);
    expect(radixIndex).toBeGreaterThan(-1);
    expect(reactIndex).toBeGreaterThan(-1);
    expect(iconIndex).toBeLessThan(reactIndex);
    expect(radixIndex).toBeLessThan(reactIndex);
  });

  it('keeps the dev-server host and hidden-file protections valid TypeScript', () => {
    expect(viteConfig).toContain('allowedHosts: [');
    expect(viteConfig).toContain('".manus.computer"');
    expect(viteConfig).toContain('fs: {');
    expect(viteConfig).toContain('deny: ["**/.*"]');
    expect(viteConfig).not.toMatch(/allowedHosts:[\s\S]*@/);
  });
});
