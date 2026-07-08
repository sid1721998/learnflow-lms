import { pgTable, text, uuid, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { organizationsTable } from "./organizations";
import { usersTable } from "./users";

export const courseDifficultyEnum = pgEnum("course_difficulty", [
  "BEGINNER",
  "INTERMEDIATE",
  "ADVANCED",
]);
export const courseStatusEnum = pgEnum("course_status", [
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
]);

export const coursesTable = pgTable("courses", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description"),
  thumbnail: text("thumbnail"),
  category: text("category"),
  difficulty: courseDifficultyEnum("difficulty").notNull().default("BEGINNER"),
  status: courseStatusEnum("status").notNull().default("DRAFT"),
  organizationId: uuid("organization_id")
    .notNull()
    .references(() => organizationsTable.id),
  createdById: uuid("created_by_id").references(() => usersTable.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Course = typeof coursesTable.$inferSelect;
export type NewCourse = typeof coursesTable.$inferInsert;
