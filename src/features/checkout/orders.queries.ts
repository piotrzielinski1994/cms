import { headers } from 'next/headers';
import type { Locale } from 'next-intl';
import { getPayload, type Where } from 'payload';
import configPromise from '@/payload/payload.config';

const queryOrder = async ({
  id,
  locale,
  accessToken,
}: {
  id: string;
  locale: Locale;
  accessToken?: string;
}) => {
  const payload = await getPayload({ config: configPromise });
  const { user } = await payload.auth({ headers: await headers() });
  if (!accessToken && !user) return undefined;

  const where: Where = accessToken
    ? { and: [{ id: { equals: id } }, { accessToken: { equals: accessToken } }] }
    : { id: { equals: id } };

  const result = await payload
    .find({
      collection: 'orders',
      locale,
      depth: 2,
      limit: 1,
      pagination: false,
      overrideAccess: Boolean(accessToken),
      user: accessToken ? undefined : user,
      where,
    })
    .catch(() => undefined);

  return result?.docs[0];
};

export { queryOrder };
