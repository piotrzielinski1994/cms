import type { StaticImageData } from 'next/image';
import type { Payload } from 'payload';
import { defaultContentLocale } from '@/config/store/locales.config';
import type { Config, Image } from '@/payload.types';
import { placeholderDarkWebp, placeholderWebp } from '@/placeholders';
import { createImage } from './files';

type Alt = Record<Config['locale'], string>;

const seedPlaceholderImage = async (payload: Payload, file: StaticImageData, alt: Alt) => {
  const { docs } = await payload.find({
    collection: 'images',
    locale: defaultContentLocale,
    depth: 0,
    limit: 1,
    where: { alt: { equals: alt.en } },
  });
  return (
    (docs[0] as Image | undefined) ??
    createImage(file, { alt: alt.en }, (image) => ({ pl: { id: image.id, alt: alt.pl } }))
  );
};

const seedPlaceholderImages = async (payload: Payload) => ({
  defaultImage: await seedPlaceholderImage(payload, placeholderWebp, {
    en: 'Default image',
    pl: 'Domyślne zdjęcie',
  }),
  darkImage: await seedPlaceholderImage(payload, placeholderDarkWebp, {
    en: 'Dark image',
    pl: 'Ciemne zdjęcie',
  }),
});

export { seedPlaceholderImages };
