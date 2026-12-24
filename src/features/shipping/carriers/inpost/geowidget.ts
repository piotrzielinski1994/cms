import { clientEnv } from '@/config/env.client.config';
import type { DeliveryPoint } from '@/features/shipping/model/shipping';

type GeowidgetEnv = typeof clientEnv.inpost.env;

const GEOWIDGET_POINT_EVENT = 'onpoint';

const geowidgetHosts = {
  sandbox: 'https://sandbox-easy-geowidget-sdk.easypack24.net',
  production: 'https://geowidget.inpost.pl',
} satisfies Record<GeowidgetEnv, string>;

const toGeowidgetAssets = (env: GeowidgetEnv = clientEnv.inpost.env) => ({
  script: `${geowidgetHosts[env]}/inpost-geowidget.js`,
  stylesheet: `${geowidgetHosts[env]}/inpost-geowidget.css`,
});

let geowidgetPromise: Promise<void> | undefined;

const loadGeowidget = (assets = toGeowidgetAssets()) => {
  geowidgetPromise ??= new Promise<void>((resolve, reject) => {
    if (!document.querySelector(`link[href="${assets.stylesheet}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = assets.stylesheet;
      document.head.append(link);
    }
    const script = document.createElement('script');
    script.src = assets.script;
    script.async = true;
    script.addEventListener('load', () => resolve());
    script.addEventListener('error', () => {
      geowidgetPromise = undefined;
      script.remove();
      reject(new Error(`Geowidget script failed to load: ${assets.script}`));
    });
    document.head.append(script);
  });
  return geowidgetPromise;
};

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : {};

const toDeliveryPoint = (detail: unknown): DeliveryPoint => {
  const { name, address } = asRecord(detail);
  const { line1, line2 } = asRecord(address);
  const id = typeof name === 'string' ? name : '';
  return {
    id,
    name: id,
    address: [line1, line2]
      .filter((it): it is string => typeof it === 'string' && it.length > 0)
      .join(', '),
  };
};

export { GEOWIDGET_POINT_EVENT, loadGeowidget, toDeliveryPoint, toGeowidgetAssets };
