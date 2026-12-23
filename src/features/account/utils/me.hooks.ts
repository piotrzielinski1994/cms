'use client';

import { useEcommerce } from '@payloadcms/plugin-ecommerce/client/react';
import { useEffect, useState } from 'react';

type Me = { id: string; email: string; name?: string | null };

const useMe = () => {
  const { user } = useEcommerce();
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    if (!user) {
      setMe(null);
      return;
    }
    const controller = new AbortController();
    fetch('/api/users/me?depth=0', { credentials: 'include', signal: controller.signal })
      .then((response) => response.json())
      .then((data: { user?: Me | null }) => setMe(data.user ?? null))
      .catch(() => undefined);
    return () => controller.abort();
  }, [user]);

  return me;
};

const logout = async () => {
  await fetch('/api/users/logout', { method: 'POST', credentials: 'include' });
};

export { logout, type Me, useMe };
