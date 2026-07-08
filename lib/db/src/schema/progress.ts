import { pgTable, uuid, boolean, timestamp, unique } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { lessonsTable } from "./lessons";

export const progressTable = pgTable(
  "progress",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => usersTable.id),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessonsTable.id),
    completed: boolean("completed").notNull().default(false),
    completedAt: timestamp("completed_at"),
  },
  (t) => [unique("uq_progress").on(t.userId, t.lessonId)],
);

export type Progress = typeof progressTable.$inferSelect;
