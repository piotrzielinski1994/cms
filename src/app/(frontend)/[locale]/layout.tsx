import { GoogleTagManager } from '@next/third-parties/google';
import { draftMode } from 'next/headers';
import { notFound } from 'next/navigation';
import type { ComponentProps } from 'react';
import { SkipLinkContainer } from '@/components/advanced/skip-link/skip-link.container';
import { clientEnv } from '@/config/env.client.config';
import { FontScaleConstants } from '@/config/store/font-scales.config';
import { isLocale, LocalesConstants } from '@/config/store/locales.config';
import { getThemeConfig, ThemeConstants } from '@/config/store/themes.config';
import { ShopPathsProvider } from '@/features/shop/shop-paths.context';
import { getShopPaths } from '@/features/shop/shop-paths.queries';
import { AdminBar } from '@/payload/_old/components/AdminBar';
import { CookiesBannerContainer } from '@/payload/blocks/advanced/cookies-banner/cookies-banner.container';
import { FooterContainer } from '@/payload/blocks/layout/footer.container';
import { HeaderContainer } from '@/payload/blocks/layout/header.container';
import { Providers } from '@/providers';
import { EcommerceProvider } from '@/providers/ecommerce';
import { getPreferences } from '@/utils/nextjs/headers';
import { toPageMetadata } from '@/utils/nextjs/metadata';
import { cn } from '@/utils/tailwind';
import './globals.scss';

const metadata = toPageMetadata();

const Layout = async ({ children, params }: LayoutProps<'/[locale]'>) => {
  const { locale } = await params;

  if (!isLocale(locale)) return notFound();

  const { isEnabled } = await draftMode();
  const { colorPreference, theme, scale, cookiesConsent, currency } = await getPreferences();
  const shopPaths = await getShopPaths(locale);
  const themeColorPreference = getThemeConfig(theme, colorPreference).colorPreference;
  const htmlProps = {
    lang: locale,
    [LocalesConstants.DOM_KEY]: locale,
    [FontScaleConstants.DOM_KEY]: scale,
    [ThemeConstants.DOM_KEY]: theme !== 'system' ? theme : colorPreference,
    [ThemeConstants.COLOR_PREFERENCE_DOM_KEY]: themeColorPreference,
    style: { colorScheme: themeColorPreference },
  };
  const providersProps: Omit<ComponentProps<typeof Providers>, 'children'> = {
    locale,
    theme,
    colorPreference,
    scale,
    isAllowed: cookiesConsent,
  };

  const renderGtm = () => {
    if (clientEnv.gtmId === undefined) return null;
    if (cookiesConsent) return <GoogleTagManager gtmId={clientEnv.gtmId} />;
    return <CookiesBannerContainer locale={locale} />;
  };

  return (
    <html {...htmlProps}>
      <head>
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      </head>
      <body className={cn('bg-background text-foreground', 'flex flex-col', 'min-h-[100vh]')}>
        <Providers {...providersProps}>
          <ShopPathsProvider paths={shopPaths}>
            <EcommerceProvider locale={locale} currency={currency}>
              <SkipLinkContainer />
              <AdminBar adminBarProps={{ preview: isEnabled }} />
              <HeaderContainer locale={locale} />
              <main
                className={cn('flex-grow my-20 grid content-start gap-20', 'outline-none')}
                id="main"
                tabIndex={-1} // skip link
              >
                {children}
              </main>
              <FooterContainer locale={locale} />
              {renderGtm()}
            </EcommerceProvider>
          </ShopPathsProvider>
        </Providers>
      </body>
    </html>
  );
};

export { metadata };
export default Layout;
