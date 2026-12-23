import configPromise from '@payload-config';
import { getPayload } from 'payload';
import { seed } from '.';

const payload = await getPayload({ config: configPromise });
await seed({ payload });
process.exit(0);
