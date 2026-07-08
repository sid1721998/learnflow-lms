import { GraphQLError } from "graphql";
import {
  db,
  lessonsTable,
  quizzesTable,
  progressTable,
  coursesTable,
} from "@workspace/db";
import { eq, and } from "drizzle-orm";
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
  if (!roles.includes(user.role))
    throw new GraphQLError("Not authorized", {
      extensions: { code: "FORBIDDEN" },
    });
  return user;
}

export const lessonResolvers = {
  Query: {
    myProgress: async (
      _: unknown,
      { courseId }: { courseId: string },
      ctx: Context,
    ) => {
      const user = requireAuth(ctx);
      const lessons = await db
        .select()
        .from(lessonsTable)
        .where(eq(lessonsTable.courseId, courseId));
      const lessonIds = lessons.map((l) => l.id);
      if (lessonIds.length === 0) return [];

      const results = [];
      for (const lessonId of lessonIds) {
        const prog = await db.query.progressTable.findFirst({
          where: and(
            eq(progressTable.userId, user.id),
            eq(progressTable.lessonId, lessonId),
          ),
        });
        if (prog) results.push(prog);
      }
      return results;
    },
  },

  Mutation: {
    createLesson: async (
      _: unknown,
      args: {
        courseId: string;
        title: string;
        content?: string;
        videoUrl?: string;
        position?: number;
        duration?: number;
      },
      ctx: Context,
    ) => {
      const user = requireRole(ctx, "ADMIN", "INSTRUCTOR");
      // Verify course belongs to org
      const [course] = await db
        .select()
        .from(coursesTable)
        .where(
          and(
            eq(coursesTable.id, args.courseId),
            eq(coursesTable.organizationId, user.organizationId),
          ),
        );
      if (!course)
        throw new GraphQLError("Course not found", {
          extensions: { code: "NOT_FOUND" },
        });

      // Auto-assign position if not provided
      let position = args.position;
      if (position === undefined || position === null) {
        const existing = await db
          .select()
          .from(lessonsTable)
          .where(eq(lessonsTable.courseId, args.courseId));
        position = existing.length;
      }

      const [lesson] = await db
        .insert(lessonsTable)
        .values({ ...args, position })
        .returning();
      return lesson;
    },

    updateLesson: async (
      _: unknown,
      { id, ...updates }: { id: string; [key: string]: unknown },
      ctx: Context,
    ) => {
      const user = requireRole(ctx, "ADMIN", "INSTRUCTOR");
      const [existing] = await db
        .select({ courseId: lessonsTable.courseId })
        .from(lessonsTable)
        .where(eq(lessonsTable.id, id));
      if (!existing)
        throw new GraphQLError("Lesson not found", {
          extensions: { code: "NOT_FOUND" },
        });

      const [course] = await db
        .select()
        .from(coursesTable)
        .where(
          and(
            eq(coursesTable.id, existing.courseId),
            eq(coursesTable.organizationId, user.organizationId),
          ),
        );
      if (!course)
        throw new GraphQLError("Not authorized", {
          extensions: { code: "FORBIDDEN" },
        });

      const [lesson] = await db
        .update(lessonsTable)
        .set({ ...updates, updatedAt: new Date() } as Partial<typeof lessonsTable.$inferInsert>)
        .where(eq(lessonsTable.id, id))
        .returning();
      return lesson;
    },

    deleteLesson: async (
      _: unknown,
      { id }: { id: string },
      ctx: Context,
    ) => {
      const user = requireRole(ctx, "ADMIN", "INSTRUCTOR");
      // Verify lesson belongs to a course in user's org
      const [lesson] = await db
        .select({ courseId: lessonsTable.courseId })
        .from(lessonsTable)
        .where(eq(lessonsTable.id, id));
      if (!lesson) return true;
      const [course] = await db
        .select()
        .from(coursesTable)
        .where(
          and(
            eq(coursesTable.id, lesson.courseId),
            eq(coursesTable.organizationId, user.organizationId),
          ),
        );
      if (!course)
        throw new GraphQLError("Not authorized", {
          extensions: { code: "FORBIDDEN" },
        });
      await db.delete(lessonsTable).where(eq(lessonsTable.id, id));
      return true;
    },

    reorderLessons: async (
      _: unknown,
      { courseId, lessonIds }: { courseId: string; lessonIds: string[] },
      ctx: Context,
    ) => {
      const user = requireRole(ctx, "ADMIN", "INSTRUCTOR");
      // Verify course belongs to user's org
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
        throw new GraphQLError("Not authorized", {
          extensions: { code: "FORBIDDEN" },
        });
      const updates = lessonIds.map((id, index) =>
        db
          .update(lessonsTable)
          .set({ position: index })
          .where(eq(lessonsTable.id, id))
          .returning(),
      );
      const results = await Promise.all(updates);
      return results.flat().sort((a, b) => a.position - b.position);
    },

    completeLesson: async (
      _: unknown,
      { lessonId }: { lessonId: string },
      ctx: Context,
    ) => {
      const user = requireAuth(ctx);
      const existing = await db.query.progressTable.findFirst({
        where: and(
          eq(progressTable.userId, user.id),
          eq(progressTable.lessonId, lessonId),
        ),
      });

      if (existing) {
        const [updated] = await db
          .update(progressTable)
          .set({ completed: true, completedAt: new Date() })
          .where(eq(progressTable.id, existing.id))
          .returning();
        return updated;
      }

      const [progress] = await db
        .insert(progressTable)
        .values({
          userId: user.id,
          lessonId,
          completed: true,
          completedAt: new Date(),
        })
        .returning();
      return progress;
    },
  },

  Lesson: {
    quiz: async (lesson: { id: string }) => {
      return db.query.quizzesTable.findFirst({
        where: eq(quizzesTable.lessonId, lesson.id),
      }) ?? null;
    },

    isCompleted: async (lesson: { id: string }, _: unknown, ctx: Context) => {
      if (!ctx.user) return false;
      const prog = await db.query.progressTable.findFirst({
        where: and(
          eq(progressTable.userId, ctx.user.id),
          eq(progressTable.lessonId, lesson.id),
          eq(progressTable.completed, true),
        ),
      });
      return !!prog;
    },
  },
};
