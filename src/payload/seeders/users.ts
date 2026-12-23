import type { Payload, RequiredDataFromCollectionSlug } from 'payload';

const users: RequiredDataFromCollectionSlug<'users'>[] = [
  {
    name: 'Super Admin',
    email: 'superadmin@cms.com',
    password: 'password',
    roles: ['admin'],
  },
  {
    name: 'Some Editor',
    email: 'editor@cms.com',
    password: 'password',
    roles: ['editor'],
  },
  {
    name: 'Some User',
    email: 'user@cms.com',
    password: 'password',
    roles: ['user'],
  },
];

const seedUsers = async (payload: Payload) => {
  const existing = await payload.find({
    collection: 'users',
    depth: 0,
    pagination: false,
    where: { email: { in: users.map((it) => it.email) } },
    select: { email: true },
  });
  const existingEmails = existing.docs.map((it) => it.email);
  return Promise.all(
    users
      .filter((it) => !existingEmails.includes(it.email))
      .map((it) => payload.create({ collection: 'users', depth: 0, data: it })),
  );
};

export { seedUsers };
