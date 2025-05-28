import { Table } from "drizzle-orm";
import { integer, pgTable } from "drizzle-orm/pg-core";

export const users: Table = pgTable('users', {
  id: integer().primaryKey()
})

export type User = typeof users.$inferSelect