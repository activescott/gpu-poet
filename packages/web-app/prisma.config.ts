import { defineConfig } from "prisma/config"

// eslint-disable-next-line import/no-unused-modules -- loaded by the Prisma CLI
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    // seeds the database with bootstrap or test data. See https://www.prisma.io/docs/guides/migrate/seed-database.
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // migrations use a direct connection; the app connects through POSTGRES_PRISMA_URL (see src/pkgs/server/db/db.ts).
    // process.env rather than env() so `prisma generate` still runs where the var is unset.
    url: process.env.POSTGRES_URL_NON_POOLING,
  },
})
