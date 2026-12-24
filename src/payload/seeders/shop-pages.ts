import type { Payload } from 'payload';
import type { ShopBlockType } from '@/features/shop/shop-paths.config';
import type { Config, Page } from '@/payload.types';
import { createPage } from './helpers/pages';

type Locale = Config['locale'];
type ShopPageSeed = {
  blockType: ShopBlockType;
  parent?: ShopBlockType;
  slug: Record<Locale, string>;
  title: Record<Locale, string>;
};

const shopPages: ShopPageSeed[] = [
  {
    blockType: 'products',
    slug: { en: 'products', pl: 'produkty' },
    title: { en: 'Products', pl: 'Produkty' },
  },
  {
    blockType: 'checkout',
    slug: { en: 'checkout', pl: 'zamowienie' },
    title: { en: 'Checkout', pl: 'Zamówienie' },
  },
  {
    blockType: 'confirm-order',
    parent: 'checkout',
    slug: { en: 'confirm-order', pl: 'potwierdzenie' },
    title: { en: 'Confirm order', pl: 'Potwierdzenie zamówienia' },
  },
  {
    blockType: 'order',
    slug: { en: 'orders', pl: 'zamowienia' },
    title: { en: 'Orders', pl: 'Zamówienia' },
  },
  {
    blockType: 'login',
    slug: { en: 'login', pl: 'logowanie' },
    title: { en: 'Log in', pl: 'Logowanie' },
  },
  {
    blockType: 'create-account',
    slug: { en: 'create-account', pl: 'rejestracja' },
    title: { en: 'Create account', pl: 'Rejestracja' },
  },
];

const findPage = async (payload: Payload, where: Parameters<Payload['find']>[0]['where']) => {
  const { docs } = await payload.find({ collection: 'pages', depth: 0, limit: 1, where });
  return docs[0] as Page | undefined;
};

const seedShopPages = async (payload: Payload) => {
  const home = await findPage(payload, { slug: { equals: '' } });
  const pages: Partial<Record<ShopBlockType, Page>> = {};

  for (const seed of shopPages) {
    const existing = await findPage(payload, { 'sections.blockType': { equals: seed.blockType } });
    if (existing) {
      pages[seed.blockType] = existing;
      continue;
    }

    payload.logger.info(`Seeding ${seed.blockType} page...`);
    const parent = (seed.parent ? pages[seed.parent] : home)?.id;
    pages[seed.blockType] = await createPage(
      payload,
      {
        _status: 'published',
        title: seed.title.en,
        slug: seed.slug.en,
        seo: { title: seed.title.en },
        sections: [{ blockType: seed.blockType }],
        parent,
      },
      (page) => ({
        pl: {
          _status: 'published',
          title: seed.title.pl,
          slug: seed.slug.pl,
          seo: { title: seed.title.pl },
          sections: page.sections.map(({ id, blockType }) => ({ id, blockType })),
          parent,
        } as Page,
      }),
    );
  }
};

export { seedShopPages };
