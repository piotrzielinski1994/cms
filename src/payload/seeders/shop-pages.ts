import type { GlobalSlug, Payload } from 'payload';
import type { ShopBlockType } from '@/features/shop/shop-paths.config';
import type { Config, Header, Page } from '@/payload.types';
import { seedContext } from './helpers/context';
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

type NavItem = NonNullable<Header['navItems']>[number];

const linksTo = (item: NavItem, pageId: string) => {
  const value = item.link.reference?.value;
  return (typeof value === 'object' ? value?.id : value) === pageId;
};

const seedShopNavItem = async (payload: Payload, page: Page, title: ShopPageSeed['title']) => {
  for (const slug of ['header', 'footer'] satisfies GlobalSlug[]) {
    const global = await payload.findGlobal({ slug, locale: 'en', depth: 0 });
    const navItems = (global.navItems ?? []) as NavItem[];
    if (navItems.some((item) => linksTo(item, page.id))) continue;

    payload.logger.info(`Seeding ${page.slug} link in ${slug}...`);
    const link = {
      type: 'reference',
      label: title.en,
      reference: { relationTo: 'pages', value: page.id },
    } as const;
    const updated = await payload.updateGlobal({
      slug,
      locale: 'en',
      depth: 0,
      context: seedContext,
      data: { navItems: [...navItems, { link }] },
    });
    const rowId = (updated.navItems as NavItem[]).at(-1)?.id;
    const localized = await payload.findGlobal({ slug, locale: 'pl', depth: 0 });
    await payload.updateGlobal({
      slug,
      locale: 'pl',
      depth: 0,
      context: seedContext,
      data: {
        navItems: ((localized.navItems ?? []) as NavItem[]).map((item) =>
          item.id === rowId ? { ...item, link: { ...item.link, label: title.pl } } : item,
        ),
      },
    });
  }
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

  const products = pages.products;
  const productsSeed = shopPages.find(({ blockType }) => blockType === 'products');
  if (products && productsSeed) await seedShopNavItem(payload, products, productsSeed.title);
};

export { seedShopPages };
