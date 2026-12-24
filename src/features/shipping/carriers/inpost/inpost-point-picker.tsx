'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Alert } from '@/components/basic/alert/alert';
import { clientEnv } from '@/config/env.client.config';
import type { PointPickerProps } from '../carrier';
import { GEOWIDGET_POINT_EVENT, loadGeowidget, toDeliveryPoint } from './geowidget';

type Status = 'loading' | 'ready' | 'error';

const InpostPointPicker = ({ locale, onSelect }: PointPickerProps) => {
  const t = useTranslations('frontend.checkout');
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>('loading');
  const onPoint = useEffectEvent((event: Event) => {
    onSelect(toDeliveryPoint((event as CustomEvent<unknown>).detail));
  });

  useEffect(() => {
    const controller = new AbortController();
    loadGeowidget().then(
      () => !controller.signal.aborted && setStatus('ready'),
      () => !controller.signal.aborted && setStatus('error'),
    );
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (status !== 'ready' || !container) return;
    const widget = document.createElement('inpost-geowidget');
    widget.setAttribute('token', clientEnv.inpost.geowidgetToken ?? '');
    widget.setAttribute('language', locale);
    widget.setAttribute('config', 'parcelcollect');
    widget.setAttribute('onpoint', GEOWIDGET_POINT_EVENT);
    widget.className = 'block h-full w-full';
    container.append(widget);
    document.addEventListener(GEOWIDGET_POINT_EVENT, onPoint);
    return () => {
      document.removeEventListener(GEOWIDGET_POINT_EVENT, onPoint);
      widget.remove();
    };
  }, [status, locale]);

  if (status === 'error') return <Alert type="error">{t('errors.mapLoad')}</Alert>;

  return (
    <section className="relative h-[28rem] w-full" aria-label={t('pickupPointMap')}>
      {status === 'loading' && (
        <p role="status" className="absolute inset-0 grid place-items-center">
          {t('loadingMap')}
        </p>
      )}
      <div ref={containerRef} className="h-full w-full" />
    </section>
  );
};

export { InpostPointPicker };
