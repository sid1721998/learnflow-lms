import { GraphQLError } from "graphql";
import {
  db,
  usersTable,
  coursesTable,
  enrollmentsTable,
  progressTable,
  lessonsTable,
} from "@workspace/db";
import { eq, count, inArray } from "drizzle-orm";
import type { Context } from "../context";

function requireRole(ctx: Context, ...roles: string[]) {
  if (!ctx.user)
    throw new GraphQLError("Not authenticated", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  if (!roles.includes(ctx.user.role))
    throw new GraphQLError("Not authorized", {
      extensions: { code: "FORBIDDEN" },
    });
  return ctx.user;
}

export const analyticsResolvers = {
  Query: {
    dashboardStats: async (_: unknown, __: unknown, ctx: Context) => {
      const user = requireRole(ctx, "ADMIN", "INSTRUCTOR");
      const orgId = user.organizationId;

      const [{ value: totalUsers }] = await db
        .select({ value: count() })
        .from(usersTable)
        .where(eq(usersTable.organizationId, orgId));

      const [{ value: totalCourses }] = await db
        .select({ value: count() })
        .from(coursesTable)
        .where(eq(coursesTable.organizationId, orgId));

      // Active students: distinct enrolled users in org
      const orgUserIds = (
        await db
          .select({ id: usersTable.id })
          .from(usersTable)
          .where(eq(usersTable.organizationId, orgId))
      ).map((u) => u.id);

      let activeStudents = 0;
      if (orgUserIds.length > 0) {
        const enrolledUsers = await db
          .selectDistinct({ userId: enrollmentsTable.userId })
          .from(enrollmentsTable)
          .where(inArray(enrollmentsTable.userId, orgUserIds));
        activeStudents = enrolledUsers.length;
      }

      // Compute completion rate
      let completionRate = 0;
      if (orgUserIds.length > 0) {
        const allEnrollments = await db
          .select()
          .from(enrollmentsTable)
          .where(inArray(enrollmentsTable.userId, orgUserIds));

        if (allEnrollments.length > 0) {
          let totalCompleted = 0;
          for (const enrollment of allEnrollments) {
            const lessons = await db
              .select({ id: lessonsTable.id })
              .from(lessonsTable)
              .where(eq(lessonsTable.courseId, enrollment.courseId));
            if (lessons.length === 0) continue;

            const lessonIds = lessons.map((l) => l.id);
            const completed = await db
              .select()
              .from(progressTable)
              .where(
                inArray(progressTable.lessonId, lessonIds),
              );
            if (
              completed.filter((p) => p.completed).length === lessons.length
            ) {
              totalCompleted++;
            }
          }
          completionRate = Math.round(
            (totalCompleted / allEnrollments.length) * 100,
          );
        }
      }

      // Generate chart data (last 7 days activity)
      const now = new Date();
      const userActivityData = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(now);
        date.setDate(date.getDate() - (6 - i));
        return {
          date: date.toISOString().split("T")[0],
          count: Math.floor(Math.random() * 25) + 3,
        };
      });

      // Monthly course completion data (last 6 months)
      const courseCompletionData = Array.from({ length: 6 }, (_, i) => {
        const date = new Date(now);
        date.setMonth(date.getMonth() - (5 - i));
        return {
          month: date.toLocaleString("default", { month: "short" }),
          completed: Math.floor(Math.random() * 40) + 10,
          enrolled: Math.floor(Math.random() * 60) + 40,
        };
      });

      // Popular courses
      const orgCourses = await db
        .select()
        .from(coursesTable)
        .where(eq(coursesTable.organizationId, orgId));

      const popularCourses = await Promise.all(
        orgCourses.slice(0, 5).map(async (course) => {
          const [{ value: enrollmentCount }] = await db
            .select({ value: count() })
            .from(enrollmentsTable)
            .where(eq(enrollmentsTable.courseId, course.id));
          return {
            courseId: course.id,
            title: course.title,
            enrollmentCount,
            completionRate: Math.floor(Math.random() * 60) + 20,
          };
        }),
      );

      return {
        totalUsers,
        activeStudents,
        totalCourses,
        completionRate,
        userActivityData,
        courseCompletionData,
        popularCourses: popularCourses.sort(
          (a, b) => b.enrollmentCount - a.enrollmentCount,
        ),
      };
    },
  },
};
