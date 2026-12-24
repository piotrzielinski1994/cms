'use client';

import { useTranslations } from 'next-intl';
import { Suspense, useId, useState } from 'react';
import { Alert } from '@/components/basic/alert/alert';
import { Button } from '@/components/basic/button/button';
import { findService } from '@/features/shipping/carriers';
import {
  type CartTotals,
  calculateShippingCost,
  type DeliveryMethod,
  type ShippingSelection,
} from '@/features/shipping/model/shipping';

type DeliverySectionProps = {
  methods: DeliveryMethod[];
  selection?: ShippingSelection;
  totals: CartTotals;
  locale: string;
  format(amount: number): string;
  onChange(selection: ShippingSelection): void;
};

const DeliverySection = (props: DeliverySectionProps) => {
  const { methods, selection, totals, locale, format, onChange } = props;
  const t = useTranslations('frontend.checkout');
  const name = useId();
  const [isChangingPoint, setIsChangingPoint] = useState(false);

  const select = (next: ShippingSelection) => {
    setIsChangingPoint(false);
    onChange(next);
  };

  return (
    <section className="grid gap-2">
      <h2 className="text-2xl font-semibold">{t('delivery')}</h2>
      {methods.length === 0 && <Alert type="error">{t('errors.noDelivery')}</Alert>}
      <div className="grid gap-3">
        {methods.map((method) => {
          const cost = calculateShippingCost(method.rate, totals);
          const isSelected = selection?.methodId === method.id;
          const point = isSelected ? selection?.point : undefined;
          const PointPicker = findService(method.id)?.carrier.PointPicker;
          const isPickerOpen =
            isSelected && method.kind === 'point' && (!point?.id || isChangingPoint);
          return (
            <div key={method.id} className="grid gap-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name={name}
                  value={method.id}
                  checked={isSelected}
                  onChange={() => select({ methodId: method.id })}
                />
                <span className="flex-grow">{method.label}</span>
                <span suppressHydrationWarning>
                  {cost.ok && (cost.value === 0 ? t('free') : format(cost.value))}
                </span>
              </label>
              {point?.id && (
                <div className="flex flex-wrap items-center gap-2 ps-7">
                  <span>
                    <span className="font-semibold">{point.name}</span>
                    {point.address && <span> - {point.address}</span>}
                  </span>
                  <Button variant="secondary" onClick={() => setIsChangingPoint(true)}>
                    {t('changePoint')}
                  </Button>
                </div>
              )}
              {isPickerOpen && PointPicker && (
                <div className="ps-7">
                  <Suspense
                    fallback={
                      <p role="status" className="grid h-[28rem] place-items-center">
                        {t('loadingMap')}
                      </p>
                    }
                  >
                    <PointPicker
                      serviceId={method.id}
                      locale={locale}
                      onSelect={(it) => select({ methodId: method.id, point: it })}
                    />
                  </Suspense>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export { DeliverySection };
