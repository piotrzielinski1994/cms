## Local development

Set `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (Stripe test mode) in `.env`.

```bash
cp .env.example .env
nvm use
npm i
npm run start:db
npm run seed
npm start
```

`npm run seed` creates users, pages, layout and products, and skips what already exists.

### Other

```bash
npm run test:watch
npm run storybook
```

## Notes:

- languages: en, pl (en)
- css prefix (cms-)
- configurable enabling/disabling features
- breadcrumbs, drawer
