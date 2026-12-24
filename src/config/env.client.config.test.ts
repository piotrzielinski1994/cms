import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const importClientEnv = async () => {
  vi.resetModules();
  return (await import('./env.client.config')).clientEnv;
};

describe('clientEnv.inpost', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  // TC-026 -> AC-018
  it('should fail to parse if NEXT_PUBLIC_INPOST_ENV is not sandbox or production', async () => {
    vi.stubEnv('NEXT_PUBLIC_INPOST_ENV', 'staging');
    await expect(importClientEnv()).rejects.toThrow();
  });

  // TC-026 -> AC-018
  it('should default to sandbox if NEXT_PUBLIC_INPOST_ENV is unset', async () => {
    vi.stubEnv('NEXT_PUBLIC_INPOST_ENV', undefined);
    const clientEnv = await importClientEnv();
    expect(clientEnv.inpost.env).toBe('sandbox');
  });

  // AC-018
  it('should list both InPost variables in .env.example if a developer copies it', () => {
    const example = readFileSync(resolve(process.cwd(), '.env.example'), 'utf8');
    expect(example).toMatch(/^NEXT_PUBLIC_INPOST_GEOWIDGET_TOKEN=$/m);
    expect(example).toMatch(/^NEXT_PUBLIC_INPOST_ENV=sandbox$/m);
  });
});
