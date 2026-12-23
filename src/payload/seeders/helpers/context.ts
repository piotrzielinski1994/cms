// Revalidation needs the Next.js runtime, which `npm run seed` does not have; seeded pages are fresh anyway.
const seedContext = { disableRevalidate: true };

export { seedContext };
