import configPromise from '@payload-config';
import { getPayload } from 'payload';
import { seedProducts } from './products';

const payload = await getPayload({ config: configPromise });
await seedProducts(payload);
process.exit(0);
