import { GraphQLError } from "graphql";
import {
  db,
  certificatesTable,
  enrollmentsTable,
  lessonsTable,
  progressTable,
  coursesTable,
  usersTable,
} from "@workspace/db";
import { eq, and, inArray } from "drizzle-orm";
import type { Context } from "../context";

function requireAuth(ctx: Context) {
  if (!ctx.user)
    throw new GraphQLError("Not authenticated", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  return ctx.user;
}

function generateCertNumber(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let id = "CERT-";
  for (let i = 0; i < 8; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id + "-" + Date.now().toString(36).toUpperCase();
}

export const certificateResolvers = {
  Query: {
    myCertificates: async (_: unknown, __: unknown, ctx: Context) => {
      const user = requireAuth(ctx);
      return db
        .select()
        .from(certificatesTable)
        .where(eq(certificatesTable.userId, user.id))
        .orderBy(certificatesTable.issuedAt);
    },
  },

  Mutation: {
    generateCertificate: async (
      _: unknown,
      { courseId }: { courseId: string },
      ctx: Context,
    ) => {
      const user = requireAuth(ctx);

      // Check enrollment
      const enrollment = await db.query.enrollmentsTable.findFirst({
        where: and(
          eq(enrollmentsTable.userId, user.id),
          eq(enrollmentsTable.courseId, courseId),
        ),
      });
      if (!enrollment)
        throw new GraphQLError("Not enrolled in this course", {
          extensions: { code: "BAD_USER_INPUT" },
        });

      // Check if already has certificate
      const existing = await db.query.certificatesTable.findFirst({
        where: and(
          eq(certificatesTable.userId, user.id),
          eq(certificatesTable.courseId, courseId),
        ),
      });
      if (existing) return existing;

      // Check course completion (all lessons must be completed)
      const lessons = await db
        .select({ id: lessonsTable.id })
        .from(lessonsTable)
        .where(eq(lessonsTable.courseId, courseId));

      if (lessons.length > 0) {
        const lessonIds = lessons.map((l) => l.id);
        const completed = await db
          .select()
          .from(progressTable)
          .where(
            and(
              eq(progressTable.userId, user.id),
              inArray(progressTable.lessonId, lessonIds),
              eq(progressTable.completed, true),
            ),
          );

        if (completed.length < lessons.length) {
          throw new GraphQLError(
            "Complete all lessons before generating a certificate",
            { extensions: { code: "BAD_USER_INPUT" } },
          );
        }
      }

      const [certificate] = await db
        .insert(certificatesTable)
        .values({
          userId: user.id,
          courseId,
          certificateNumber: generateCertNumber(),
        })
        .returning();

      return certificate;
    },
  },

  Certificate: {
    course: async (cert: { courseId: string }) => {
      const [course] = await db
        .select()
        .from(coursesTable)
        .where(eq(coursesTable.id, cert.courseId));
      return course;
    },
    user: async (cert: { userId: string }) => {
      const [user] = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.id, cert.userId));
      return user;
    },
  },
};
