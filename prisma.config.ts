import { defineConfig } from 'prisma/config';
import { config as loadEnv } from 'dotenv';

loadEnv({ path: '.env', quiet: true });

const databaseUrl = process.env.DATABASE_URL?.trim();
const migrateDatabaseUrl = process.env.MIGRATE_DATABASE_URL?.trim();
const shadowDatabaseUrl = process.env.SHADOW_DATABASE_URL?.trim();

if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL est manquante. Ajoutez-la dans le fichier .env avant d'utiliser Prisma."
  );
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: migrateDatabaseUrl || databaseUrl,
    ...(shadowDatabaseUrl ? { shadowDatabaseUrl } : {}),
  },
});

