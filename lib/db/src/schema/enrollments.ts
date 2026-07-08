import { pgTable, uuid, timestamp, unique } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { coursesTable } from "./courses";

export const enrollmentsTable = pgTable(
  "enrollments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => usersTable.id),
    courseId: uuid("course_id")
      .notNull()
      .references(() => coursesTable.id),
    enrolledAt: timestamp("enrolled_at").notNull().defaultNow(),
  },
  (t) => [unique("uq_enrollment").on(t.userId, t.courseId)],
);

export type Enrollment = typeof enrollmentsTable.$inferSelect;
