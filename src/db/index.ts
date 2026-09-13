import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL;

// Ensure database URL exists or fail gracefully in development/build
if (!connectionString && process.env.NODE_ENV === 'production') {
  console.warn('DATABASE_URL is not set.');
}

const sql = neon(connectionString || 'postgresql://placeholder:placeholder@localhost:5432/placeholder');
export const db = drizzle(sql, { schema });
