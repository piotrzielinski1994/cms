import type { Payload } from 'payload';
import sharp from 'sharp';
import type { CurrencyCode } from '@/config/store/currencies.config';
import { defaultContentLocale } from '@/config/store/locales.config';
import type { Config } from '@/payload.types';

type Locale = Config['locale'];
type Localized = Record<Locale, string>;
type Prices = Record<CurrencyCode, number>;

type OptionSeed = { value: string; label: Localized; color?: string };
type VariantTypeSeed = { name: string; label: Localized; options: OptionSeed[] };

type ProductSeed = {
  title: Localized;
  slug: Localized;
  description: Record<Locale, string[]>;
  category: keyof typeof categories;
  color: string;
  prices: Prices;
  inventory?: number;
  variants?: {
    types: (keyof typeof variantTypes)[];
    options: Partial<Record<keyof typeof variantTypes, string[]>>;
    soldOut?: string[][];
  };
};

const otherLocales = ['pl'] as const satisfies Exclude<Locale, typeof defaultContentLocale>[];

const categories = {
  apparel: { title: { en: 'Apparel', pl: 'Odzież' }, slug: { en: 'apparel', pl: 'odziez' } },
  accessories: {
    title: { en: 'Accessories', pl: 'Akcesoria' },
    slug: { en: 'accessories', pl: 'akcesoria' },
  },
  footwear: { title: { en: 'Footwear', pl: 'Obuwie' }, slug: { en: 'footwear', pl: 'obuwie' } },
} satisfies Record<string, { title: Localized; slug: Localized }>;

const variantTypes = {
  size: {
    name: 'size',
    label: { en: 'Size', pl: 'Rozmiar' },
    options: ['S', 'M', 'L', 'XL'].map((it) => ({
      value: it.toLowerCase(),
      label: { en: it, pl: it },
    })),
  },
  shoeSize: {
    name: 'shoe-size',
    label: { en: 'Shoe size', pl: 'Rozmiar buta' },
    options: ['40', '41', '42', '43', '44'].map((it) => ({ value: it, label: { en: it, pl: it } })),
  },
  color: {
    name: 'color',
    label: { en: 'Color', pl: 'Kolor' },
    options: [
      { value: 'black', label: { en: 'Black', pl: 'Czarny' }, color: '#1f1f1f' },
      { value: 'white', label: { en: 'White', pl: 'Biały' }, color: '#f2f2f2' },
      { value: 'navy', label: { en: 'Navy', pl: 'Granatowy' }, color: '#1f2f5a' },
      { value: 'beige', label: { en: 'Beige', pl: 'Beżowy' }, color: '#d8c3a5' },
    ],
  },
} satisfies Record<string, VariantTypeSeed>;

const products: ProductSeed[] = [
  {
    title: { en: 'Classic T-shirt', pl: 'Klasyczna koszulka' },
    slug: { en: 'classic-t-shirt', pl: 'klasyczna-koszulka' },
    description: {
      en: [
        'A soft cotton T-shirt with a regular fit, made for everyday wear.',
        '100% organic cotton. Machine wash at 30°C.',
      ],
      pl: [
        'Miękka bawełniana koszulka o klasycznym kroju, do noszenia na co dzień.',
        '100% bawełny organicznej. Pranie w pralce w 30°C.',
      ],
    },
    category: 'apparel',
    color: '#3b82f6',
    prices: { USD: 2500, PLN: 9900 },
    variants: {
      types: ['size', 'color'],
      options: { size: ['s', 'm', 'l', 'xl'], color: ['black', 'white'] },
      soldOut: [['xl', 'white']],
    },
  },
  {
    title: { en: 'Hooded sweatshirt', pl: 'Bluza z kapturem' },
    slug: { en: 'hooded-sweatshirt', pl: 'bluza-z-kapturem' },
    description: {
      en: ['A warm hoodie with a kangaroo pocket and a lined hood.', '80% cotton, 20% polyester.'],
      pl: [
        'Ciepła bluza z kieszenią typu kangurka i podszytym kapturem.',
        '80% bawełny, 20% poliestru.',
      ],
    },
    category: 'apparel',
    color: '#8b5cf6',
    prices: { USD: 5500, PLN: 21900 },
    variants: {
      types: ['size', 'color'],
      options: { size: ['s', 'm', 'l'], color: ['black', 'navy'] },
    },
  },
  {
    title: { en: 'Baseball cap', pl: 'Czapka z daszkiem' },
    slug: { en: 'baseball-cap', pl: 'czapka-z-daszkiem' },
    description: {
      en: ['A six-panel cap with an adjustable strap.', 'One size fits most.'],
      pl: [
        'Sześciopanelowa czapka z regulowanym paskiem.',
        'Jeden rozmiar pasuje na większość głów.',
      ],
    },
    category: 'accessories',
    color: '#f59e0b',
    prices: { USD: 1800, PLN: 6900 },
    variants: {
      types: ['color'],
      options: { color: ['black', 'navy', 'beige'] },
    },
  },
  {
    title: { en: 'Running sneakers', pl: 'Buty do biegania' },
    slug: { en: 'running-sneakers', pl: 'buty-do-biegania' },
    description: {
      en: ['Light running shoes with a breathable mesh upper.', 'Cushioned sole for long runs.'],
      pl: [
        'Lekkie buty do biegania z oddychającą cholewką z siateczki.',
        'Amortyzowana podeszwa na długie biegi.',
      ],
    },
    category: 'footwear',
    color: '#10b981',
    prices: { USD: 8900, PLN: 34900 },
    variants: {
      types: ['shoeSize', 'color'],
      options: { shoeSize: ['40', '41', '42', '43', '44'], color: ['white', 'black'] },
    },
  },
  {
    title: { en: 'City backpack', pl: 'Plecak miejski' },
    slug: { en: 'city-backpack', pl: 'plecak-miejski' },
    description: {
      en: ['A 20-liter backpack with a padded laptop sleeve.', 'Water-resistant fabric.'],
      pl: [
        'Plecak o pojemności 20 litrów z wyściełaną kieszenią na laptopa.',
        'Wodoodporny materiał.',
      ],
    },
    category: 'accessories',
    color: '#ef4444',
    prices: { USD: 4200, PLN: 16900 },
    inventory: 25,
  },
  {
    title: { en: 'Ceramic mug', pl: 'Kubek ceramiczny' },
    slug: { en: 'ceramic-mug', pl: 'kubek-ceramiczny' },
    description: {
      en: ['A 350 ml ceramic mug. Dishwasher safe.', 'Currently sold out.'],
      pl: ['Kubek ceramiczny o pojemności 350 ml. Można myć w zmywarce.', 'Chwilowo wyprzedany.'],
    },
    category: 'accessories',
    color: '#64748b',
    prices: { USD: 1200, PLN: 4900 },
    inventory: 0,
  },
];

const toRichText = (paragraphs: string[]) => ({
  root: {
    type: 'root',
    direction: 'ltr' as const,
    format: '' as const,
    indent: 0,
    version: 1,
    children: paragraphs.map((text) => ({
      type: 'paragraph',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      textFormat: 0,
      children: [
        { type: 'text', version: 1, text, detail: 0, format: 0, mode: 'normal', style: '' },
      ],
    })),
  },
});

const escapeXml = (value: string) => value.replace(/[<>&'"]/g, (it) => `&#${it.charCodeAt(0)};`);

const renderImage = async (background: string, accent: string, label: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200">
    <rect width="100%" height="100%" fill="${background}"/>
    <circle cx="600" cy="520" r="300" fill="${accent}"/>
    <text x="600" y="1000" font-family="sans-serif" font-size="72" text-anchor="middle" fill="#ffffff" stroke="#000000" stroke-width="2">${escapeXml(label)}</text>
  </svg>`;
  return sharp(Buffer.from(svg)).webp({ quality: 80 }).toBuffer();
};

const createImage = async (payload: Payload, name: string, data: Buffer, alt: Localized) => {
  const image = await payload.create({
    collection: 'images',
    locale: defaultContentLocale,
    data: { alt: alt.en },
    file: { data, mimetype: 'image/webp', name: `${name}.webp`, size: data.byteLength },
  });
  for (const locale of otherLocales) {
    await payload.update({
      collection: 'images',
      id: image.id,
      locale,
      data: { alt: alt[locale] },
    });
  }
  return image;
};

const createLocalized = async <T extends 'categories' | 'variantTypes' | 'variantOptions'>(
  payload: Payload,
  collection: T,
  data: Record<Locale, Record<string, unknown>>,
) => {
  const doc = await payload.create({
    collection,
    locale: defaultContentLocale,
    depth: 0,
    data: data.en as never,
  });
  for (const locale of otherLocales) {
    await payload.update({ collection, id: doc.id, locale, depth: 0, data: data[locale] as never });
  }
  return doc;
};

const cartesian = (groups: string[][]) =>
  groups.reduce<string[][]>(
    (acc, group) => acc.flatMap((combo) => group.map((it) => [...combo, it])),
    [[]],
  );

const seedProducts = async (payload: Payload) => {
  const existing = await payload.count({ collection: 'products' });
  if (existing.totalDocs > 0) {
    payload.logger.info('Products already seeded, skipping.');
    return;
  }

  payload.logger.info('Seeding categories...');
  const categoryIds: Record<string, string> = {};
  for (const [key, category] of Object.entries(categories)) {
    const doc = await createLocalized(payload, 'categories', {
      en: { title: category.title.en, slug: category.slug.en },
      pl: { title: category.title.pl, slug: category.slug.pl },
    });
    categoryIds[key] = doc.id;
  }

  payload.logger.info('Seeding variant types and options...');
  const typeIds: Record<string, string> = {};
  const optionIds: Record<string, Record<string, string>> = {};
  for (const [key, type] of Object.entries(variantTypes)) {
    const typeDoc = await createLocalized(payload, 'variantTypes', {
      en: { name: type.name, label: type.label.en },
      pl: { label: type.label.pl },
    });
    typeIds[key] = typeDoc.id;
    optionIds[key] = {};
    for (const option of type.options) {
      const optionDoc = await createLocalized(payload, 'variantOptions', {
        en: { variantType: typeDoc.id, value: option.value, label: option.label.en },
        pl: { label: option.label.pl },
      });
      optionIds[key][option.value] = optionDoc.id;
    }
  }

  payload.logger.info('Seeding products...');
  for (const product of products) {
    const colorOptions = product.variants?.options.color ?? [];
    const colors = variantTypes.color.options.filter((it) => colorOptions.includes(it.value));
    const galleryItems = colors.length
      ? colors.map((color) => ({ color, accent: color.color ?? product.color }))
      : [{ color: undefined, accent: product.color }];

    const gallery: { image: string; variantOption?: string }[] = [];
    for (const { color, accent } of galleryItems) {
      const label = color ? `${product.title.en} - ${color.label.en}` : product.title.en;
      const data = await renderImage(product.color, accent, label);
      const image = await createImage(
        payload,
        `${product.slug.en}${color ? `-${color.value}` : ''}`,
        data,
        {
          en: label,
          pl: color ? `${product.title.pl} - ${color.label.pl}` : product.title.pl,
        },
      );
      gallery.push({
        image: image.id,
        ...(color ? { variantOption: optionIds.color[color.value] } : {}),
      });
    }

    const hasVariants = Boolean(product.variants);
    const doc = await payload.create({
      collection: 'products',
      locale: defaultContentLocale,
      depth: 0,
      data: {
        _status: 'published',
        title: product.title.en,
        slug: product.slug.en,
        description: toRichText(product.description.en),
        gallery,
        categories: [categoryIds[product.category]],
        enableVariants: hasVariants,
        variantTypes: product.variants?.types.map((it) => typeIds[it]) ?? [],
        inventory: product.inventory ?? 0,
        priceInUSDEnabled: true,
        priceInUSD: product.prices.USD,
        priceInPLNEnabled: true,
        priceInPLN: product.prices.PLN,
        meta: { title: product.title.en, description: product.description.en[0] },
      },
    });

    for (const locale of otherLocales) {
      await payload.update({
        collection: 'products',
        id: doc.id,
        locale,
        depth: 0,
        data: {
          _status: 'published',
          title: product.title[locale],
          slug: product.slug[locale],
          description: toRichText(product.description[locale]),
          meta: { title: product.title[locale], description: product.description[locale][0] },
        },
      });
    }

    if (!product.variants) continue;
    const { types, options, soldOut = [] } = product.variants;
    const combos = cartesian(types.map((type) => options[type] ?? []));
    for (const combo of combos) {
      const isSoldOut = soldOut.some((it) => it.every((value, index) => combo[index] === value));
      await payload.create({
        collection: 'variants',
        depth: 0,
        data: {
          _status: 'published',
          product: doc.id,
          options: combo.map((value, index) => optionIds[types[index]][value]),
          inventory: isSoldOut ? 0 : 10,
          priceInUSDEnabled: true,
          priceInUSD: product.prices.USD,
          priceInPLNEnabled: true,
          priceInPLN: product.prices.PLN,
        },
      });
    }
  }

  payload.logger.info('Seeded products.');
};

export { seedProducts };
