import type { Image, Product } from '@/payload.types';

type GalleryItem = NonNullable<Product['gallery']>[number];

const toGalleryImage = (item: GalleryItem | undefined, prefersDark: boolean) => {
  const image = (prefersDark && item?.darkImage) || item?.image;
  return image && typeof image === 'object' ? (image as Image) : undefined;
};

export { toGalleryImage };
