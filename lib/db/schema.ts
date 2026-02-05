import { pgTable, uuid, text, integer, timestamp, jsonb, check } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const profiles = pgTable('profiles', {
  id: uuid('id').primaryKey().notNull(),
  email: text('email'),
  dishPoints: integer('dish_points').default(10),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const dishes = pgTable('dishes', {
  id: uuid('id').defaultRandom().primaryKey().notNull(),
  userId: uuid('user_id').notNull(), // Foreign key constraint should be handled at DB level or usually ignored in Drizzle schema unless we want relations
  name: text('name').notNull(),
  description: text('description'),
  imageUrl: text('image_url'),
  steps: jsonb('steps'),
  ingredients: jsonb('ingredients'),
  tags: text('tags').array(),
  tips: text('tips').array(),
  tricks: text('tricks').array(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => {
  return {
  };
});

export const transactions = pgTable('transactions', {
  id: uuid('id').defaultRandom().primaryKey().notNull(),
  userId: uuid('user_id').notNull(),
  amount: integer('amount').notNull(),
  type: text('type').notNull(), // Check constraint: type in ('purchase', 'usage', 'bonus', 'refund')
  description: text('description'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => {
  return {
    typeCheck: check('type_check', sql`${table.type} IN ('purchase', 'usage', 'bonus', 'refund')`),
  };
});
