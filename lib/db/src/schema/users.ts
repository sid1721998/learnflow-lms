import { pgTable, text, uuid, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { organizationsTable } from "./organizations";

export const userRoleEnum = pgEnum("user_role", ["ADMIN", "INSTRUCTOR", "STUDENT"]);

export const usersTable = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  role: userRoleEnum("role").notNull().default("STUDENT"),
  organizationId: uuid("organization_id")
    .notNull()
    .references(() => organizationsTable.id),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type User = typeof usersTable.$inferSelect;
export type NewUser = typeof usersTable.$inferInsert;
