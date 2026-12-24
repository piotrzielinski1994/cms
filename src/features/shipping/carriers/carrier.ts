import type { ComponentType } from 'react';
import type { DeliveryPoint, MethodKind } from '@/features/shipping/model/shipping';

type CarrierService = { id: string; kind: MethodKind; label: string };

type PointPickerProps = {
  serviceId: string;
  locale: string;
  onSelect(point: DeliveryPoint): void;
};

type Carrier = {
  id: string;
  label: string;
  services: CarrierService[];
  isAvailable?(serviceId: string): boolean;
  PointPicker?: ComponentType<PointPickerProps>;
};

export type { Carrier, CarrierService, PointPickerProps };
