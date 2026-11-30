import { TypeOrmModuleOptions } from '@nestjs/typeorm';

/**
 * Elige el motor según el entorno: PostgreSQL en producción (DATABASE_URL)
 * y SQLite en desarrollo, para que el proyecto arranque sin instalar nada.
 */
export function construirConfigBaseDatos(): TypeOrmModuleOptions {
  const sincronizar = (process.env.DB_SYNC ?? 'true') === 'true';
  const url = process.env.DATABASE_URL;

  if (url) {
    return {
      type: 'postgres',
      url,
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
      autoLoadEntities: true,
      synchronize: sincronizar,
    };
  }

  return {
    type: 'better-sqlite3',
    database: process.env.SQLITE_PATH ?? 'reservaterque.sqlite',
    autoLoadEntities: true,
    synchronize: sincronizar,
  };
}
