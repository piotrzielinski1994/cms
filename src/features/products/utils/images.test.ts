import { describe, expect, it } from 'vitest';
import type { Image } from '@/payload.types';
import { toGalleryImage } from './images';

const light = { id: 'light', alt: 'Light' } as Image;
const dark = { id: 'dark', alt: 'Dark' } as Image;

describe('toGalleryImage', () => {
  it('picks the dark image in dark mode', () => {
    expect(toGalleryImage({ image: light, darkImage: dark }, true)).toBe(dark);
  });

  it('picks the default image in light mode', () => {
    expect(toGalleryImage({ image: light, darkImage: dark }, false)).toBe(light);
  });

  it('falls back to the default image when no dark image is set', () => {
    expect(toGalleryImage({ image: light }, true)).toBe(light);
  });

  it('skips an unpopulated image', () => {
    expect(toGalleryImage({ image: 'light' }, false)).toBeUndefined();
  });
});
