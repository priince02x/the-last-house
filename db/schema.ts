import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
export const rooms = sqliteTable(
  'rooms',
  {
    code: text('code').primaryKey(),
    data: text('data').notNull(),
    rev: integer('rev').notNull(),
    updated: integer('updated').notNull(),
    queue: text('queue').notNull(),
  },
  (t) => [index('open_rooms').on(t.queue, t.updated)],
);
