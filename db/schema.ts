import { integer, jsonb, pgTable, timestamp } from 'drizzle-orm/pg-core';

export const siteContent = pgTable('site_content', {
  id: integer().primaryKey(),
  content: jsonb().notNull(),
  revision: integer().notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true }).defaultNow().notNull(),
});
