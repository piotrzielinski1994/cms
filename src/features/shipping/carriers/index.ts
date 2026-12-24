import type { Carrier } from './carrier';
import { inpost } from './inpost/inpost';

const carriers: Record<string, Carrier> = { inpost };

const findService = (methodId: string) => {
  const [carrierId, serviceId] = methodId.split('.');
  const carrier = carriers[carrierId];
  const service = carrier?.services.find((it) => it.id === serviceId);
  return carrier && service ? { carrier, service } : undefined;
};

const serviceOptions = Object.values(carriers).flatMap((carrier) =>
  carrier.services.map((service) => ({
    label: `${carrier.label}: ${service.label}`,
    value: `${carrier.id}.${service.id}`,
  })),
);

export { carriers, findService, serviceOptions };
