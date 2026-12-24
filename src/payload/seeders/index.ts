import type { Payload, PayloadRequest } from 'payload';
import { seedLayoutItems } from './layout';
import { seedPages } from './pages';
import { seedProducts } from './products';
import { seedShipping } from './shipping';
import { seedShopPages } from './shop-pages';
import { seedUsers } from './users';

const seed = async ({ payload }: { payload: Payload; req?: PayloadRequest }) => {
  payload.logger.info('Seeding database...');

  await seedUsers(payload);
  await seedPages(payload);
  await seedShopPages(payload);
  await seedLayoutItems(payload);
  await seedProducts(payload);
  await seedShipping(payload);

  payload.logger.info('Seeded database successfully!');
};

export { seed };
