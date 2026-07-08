import { GraphQLError } from "graphql";
import {
  db,
  coursesTable,
  lessonsTable,
  enrollmentsTable,
  progressTable,
  usersTable,
} from "@workspace/db";
import { eq, and, count, inArray } from "drizzle-orm";
import type { Context } from "../context";

function requireAuth(ctx: Context) {
  if (!ctx.user)
    throw new GraphQLError("Not authenticated", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  return ctx.user;
}

function requireRole(ctx: Context, ...roles: string[]) {
  const user = requireAuth(ctx);
  if (!roles.includes(user.role)) {
    throw new GraphQLError("Not authorized", {
      extensions: { code: "FORBIDDEN" },
    });
  }
  return user;
}

async function getCourseProgress(
  courseId: string,
  userId: string,
): Promise<number> {
  const lessons = await db
    .select({ id: lessonsTable.id })
    .from(lessonsTable)
    .where(eq(lessonsTable.courseId, courseId));
  if (lessons.length === 0) return 0;

  const lessonIds = lessons.map((l) => l.id);
  const completed = await db
    .select()
    .from(progressTable)
    .where(
      and(
        eq(progressTable.userId, userId),
        inArray(progressTable.lessonId, lessonIds),
        eq(progressTable.completed, true),
      ),
    );
  return Math.round((completed.length / lessons.length) * 100);
}

export const courseResolvers = {
  Query: {
    courses: async (
      _: unknown,
      { status, category }: { status?: string; category?: string },
      ctx: Context,
    ) => {
      const user = requireAuth(ctx);
      const conditions: ReturnType<typeof eq>[] = [
        eq(coursesTable.organizationId, user.organizationId),
      ];
      if (status)
        conditions.push(eq(coursesTable.status, status as "DRAFT" | "PUBLISHED" | "ARCHIVED"));
      if (category) conditions.push(eq(coursesTable.category, category));
      return db
        .select()
        .from(coursesTable)
        .where(and(...conditions))
        .orderBy(coursesTable.createdAt);
    },

    course: async (_: unknown, { id }: { id: string }, ctx: Context) => {
      const user = requireAuth(ctx);
      const [course] = await db
        .select()
        .from(coursesTable)
        .where(
          and(
            eq(coursesTable.id, id),
            eq(coursesTable.organizationId, user.organizationId),
          ),
        );
      if (!course)
        throw new GraphQLError("Course not found", {
          extensions: { code: "NOT_FOUND" },
        });
      return course;
    },

    myCourses: async (_: unknown, __: unknown, ctx: Context) => {
      const user = requireAuth(ctx);
      return db
        .select()
        .from(enrollmentsTable)
        .where(eq(enrollmentsTable.userId, user.id))
        .orderBy(enrollmentsTable.enrolledAt);
    },
  },

  Mutation: {
    createCourse: async (
      _: unknown,
      args: {
        title: string;
        description?: string;
        thumbnail?: string;
        category?: string;
        difficulty?: string;
      },
      ctx: Context,
    ) => {
      const user = requireRole(ctx, "ADMIN", "INSTRUCTOR");
      const [course] = await db
        .insert(coursesTable)
        .values({
          ...args,
          difficulty: (args.difficulty as "BEGINNER" | "INTERMEDIATE" | "ADVANCED") || "BEGINNER",
          organizationId: user.organizationId,
          createdById: user.id,
        })
        .returning();
      return course;
    },

    updateCourse: async (
      _: unknown,
      { id, ...updates }: { id: string; [key: string]: unknown },
      ctx: Context,
    ) => {
      const user = requireRole(ctx, "ADMIN", "INSTRUCTOR");
      const [course] = await db
        .update(coursesTable)
        .set({ ...updates, updatedAt: new Date() } as Partial<typeof coursesTable.$inferInsert>)
        .where(
          and(
            eq(coursesTable.id, id),
            eq(coursesTable.organizationId, user.organizationId),
          ),
        )
        .returning();
      if (!course)
        throw new GraphQLError("Course not found", {
          extensions: { code: "NOT_FOUND" },
        });
      return course;
    },

    deleteCourse: async (
      _: unknown,
      { id }: { id: string },
      ctx: Context,
    ) => {
      const user = requireRole(ctx, "ADMIN");
      await db
        .delete(coursesTable)
        .where(
          and(
            eq(coursesTable.id, id),
            eq(coursesTable.organizationId, user.organizationId),
          ),
        );
      return true;
    },

    publishCourse: async (
      _: unknown,
      { id }: { id: string },
      ctx: Context,
    ) => {
      const user = requireRole(ctx, "ADMIN", "INSTRUCTOR");
      const [course] = await db
        .update(coursesTable)
        .set({ status: "PUBLISHED", updatedAt: new Date() })
        .where(
          and(
            eq(coursesTable.id, id),
            eq(coursesTable.organizationId, user.organizationId),
          ),
        )
        .returning();
      if (!course)
        throw new GraphQLError("Course not found", {
          extensions: { code: "NOT_FOUND" },
        });
      return course;
    },

    enrollCourse: async (
      _: unknown,
      { courseId }: { courseId: string },
      ctx: Context,
    ) => {
      const user = requireAuth(ctx);
      const [course] = await db
        .select()
        .from(coursesTable)
        .where(
          and(
            eq(coursesTable.id, courseId),
            eq(coursesTable.organizationId, user.organizationId),
          ),
        );
      if (!course)
        throw new GraphQLError("Course not found", {
          extensions: { code: "NOT_FOUND" },
        });

      const existing = await db.query.enrollmentsTable.findFirst({
        where: and(
          eq(enrollmentsTable.userId, user.id),
          eq(enrollmentsTable.courseId, courseId),
        ),
      });
      if (existing) return existing;

      const [enrollment] = await db
        .insert(enrollmentsTable)
        .values({ userId: user.id, courseId })
        .returning();
      return enrollment;
    },
  },

  Course: {
    lessons: async (course: { id: string }) => {
      return db
        .select()
        .from(lessonsTable)
        .where(eq(lessonsTable.courseId, course.id))
        .orderBy(lessonsTable.position);
    },

    lessonCount: async (course: { id: string }) => {
      const [{ value }] = await db
        .select({ value: count() })
        .from(lessonsTable)
        .where(eq(lessonsTable.courseId, course.id));
      return value;
    },

    enrollmentCount: async (course: { id: string }) => {
      const [{ value }] = await db
        .select({ value: count() })
        .from(enrollmentsTable)
        .where(eq(enrollmentsTable.courseId, course.id));
      return value;
    },

    isEnrolled: async (course: { id: string }, _: unknown, ctx: Context) => {
      if (!ctx.user) return false;
      const enrollment = await db.query.enrollmentsTable.findFirst({
        where: and(
          eq(enrollmentsTable.userId, ctx.user.id),
          eq(enrollmentsTable.courseId, course.id),
        ),
      });
      return !!enrollment;
    },

    progress: async (course: { id: string }, _: unknown, ctx: Context) => {
      if (!ctx.user) return 0;
      return getCourseProgress(course.id, ctx.user.id);
    },
  },

  Enrollment: {
    course: async (enrollment: { courseId: string }) => {
      const [course] = await db
        .select()
        .from(coursesTable)
        .where(eq(coursesTable.id, enrollment.courseId));
      return course;
    },
    progress: async (
      enrollment: { courseId: string; userId: string },
      _: unknown,
      ctx: Context,
    ) => {
      const userId = ctx.user?.id || enrollment.userId;
      return getCourseProgress(enrollment.courseId, userId);
    },
  },
};
