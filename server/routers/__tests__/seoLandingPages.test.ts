import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const projectRoot = path.resolve(import.meta.dirname, '../../..');
const appSource = fs.readFileSync(path.join(projectRoot, 'client/src/App.tsx'), 'utf8');
const landingSource = fs.readFileSync(path.join(projectRoot, 'client/src/components/UseCaseLanding.tsx'), 'utf8');

describe('SEO use-case landing pages', () => {
  it('registers the approved social-streaming use-case routes', () => {
    expect(appSource).toContain('path="/learn/watch-party"');
    expect(appSource).toContain('path="/learn/shared-music-queue"');
    expect(appSource).toContain('path="/learn/social-streaming"');
    expect(appSource).toContain('path="/learn/streama-rewards"');
  });

  it('creates dynamic descriptions and FAQ structured data for search pages', () => {
    expect(landingSource).toContain('meta[name="description"]');
    expect(landingSource).toContain("'https://schema.org'");
    expect(landingSource).toContain("'FAQPage'");
  });
});
