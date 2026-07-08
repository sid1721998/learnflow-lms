import { pgTable, uuid, text, timestamp, unique } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { coursesTable } from "./courses";

export const certificatesTable = pgTable(
  "certificates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => usersTable.id),
    courseId: uuid("course_id")
      .notNull()
      .references(() => coursesTable.id),
    certificateNumber: text("certificate_number").notNull().unique(),
    issuedAt: timestamp("issued_at").notNull().defaultNow(),
  },
  (t) => [unique("uq_certificate").on(t.userId, t.courseId)],
);

export type Certificate = typeof certificatesTable.$inferSelect;
