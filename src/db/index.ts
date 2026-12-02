import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

export function isDatabaseConfigured(): boolean {
  return Boolean(
    connectionString &&
      connectionString.startsWith("postgres") &&
      !connectionString.includes("username:password@ep-xxxx")
  );
}

const sql = neon(
  connectionString && connectionString.startsWith("postgres")
    ? connectionString
    : "postgresql://placeholder:placeholder@localhost:5432/placeholder"
);

export const db = drizzle(sql, { schema });
export { sql as neonSql };

