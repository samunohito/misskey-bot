import { relations, sql } from "drizzle-orm";
import {
  integer,
  sqliteTable,
  text
} from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch('now'))`)
});

export const accounts = sqliteTable("accounts", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  instanceUrl: text("instance_url").notNull(),
  accessToken: text("access_token").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch('now'))`)
});

export const messages = sqliteTable("messages", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch('now'))`)
});

export const schedules = sqliteTable("schedules", {
  id: text("id").primaryKey(),
  accountId: text("account_id")
    .notNull()
    .references(() => accounts.id, { onDelete: "cascade" }),
  messageId: text("message_id")
    .notNull()
    .references(() => messages.id, { onDelete: "cascade" }),
  intervalSeconds: integer("interval_seconds").notNull(),
  nextRunAt: integer("next_run_at", { mode: "timestamp_ms" }).notNull(),
  lastRunAt: integer("last_run_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch('now'))`)
});

export const usersRelations = relations(users, ({ many }) => ({
  accounts: many(accounts),
  messages: many(messages)
}));

export const accountsRelations = relations(accounts, ({ many, one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id]
  }),
  schedules: many(schedules)
}));

export const messagesRelations = relations(messages, ({ many, one }) => ({
  user: one(users, {
    fields: [messages.userId],
    references: [users.id]
  }),
  schedules: many(schedules)
}));

export const schedulesRelations = relations(schedules, ({ one }) => ({
  account: one(accounts, {
    fields: [schedules.accountId],
    references: [accounts.id]
  }),
  message: one(messages, {
    fields: [schedules.messageId],
    references: [messages.id]
  })
}));
