import { createNavigation } from 'next-intl/navigation';
import { defineRouting } from 'next-intl/routing';
import type { TypedLocale } from 'payload';
import { contentLocales, defaultContentLocale, translations } from '@/config/store/locales.config';

// Types ====================================

declare module 'next-intl' {
  interface AppConfig {
    Locale: TypedLocale;
    Messages: typeof translations.en;
  }
}

// Variables ====================================

const routing = defineRouting({
  locales: contentLocales,
  defaultLocale: defaultContentLocale,
  localePrefix: 'as-needed',
});

const { Link, redirect, usePathname, useRouter } = createNavigation(routing);

export { Link, redirect, routing, usePathname, useRouter };
