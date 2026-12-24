import { lazy } from 'react';
import { clientEnv } from '@/config/env.client.config';
import type { Carrier } from '../carrier';

const inpost: Carrier = {
  id: 'inpost',
  label: 'InPost',
  services: [
    { id: 'locker', kind: 'point', label: 'InPost Paczkomat 24/7' },
    { id: 'courier', kind: 'address', label: 'InPost courier' },
  ],
  isAvailable: (serviceId) => serviceId !== 'locker' || Boolean(clientEnv.inpost.geowidgetToken),
  PointPicker: lazy(() =>
    import('./inpost-point-picker').then((it) => ({ default: it.InpostPointPicker })),
  ),
};

export { inpost };
