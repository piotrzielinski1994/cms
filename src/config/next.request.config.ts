import { getRequestConfig } from 'next-intl/server';
import type { TypedLocale } from 'payload';
import { routing } from '@/config/next.routing.config';
import { translations } from '@/config/store/locales.config';

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = (await requestLocale) as TypedLocale;

  if (!locale || !routing.locales.includes(locale)) {
    locale = routing.defaultLocale;
  }

  return { locale, messages: translations[locale] };
});
