import { GraphQLError } from "graphql";
import {
  db,
  quizzesTable,
  questionsTable,
  answersTable,
  lessonsTable,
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

export const quizResolvers = {
  Query: {
    quiz: async (_: unknown, { id }: { id: string }, ctx: Context) => {
      const user = requireAuth(ctx);
      // Verify quiz belongs to a lesson/course in user's org
      const quiz = await db.query.quizzesTable.findFirst({
        where: eq(quizzesTable.id, id),
      });
      if (!quiz) return null;
      const [lesson] = await db
        .select({ courseId: lessonsTable.courseId })
        .from(lessonsTable)
        .where(eq(lessonsTable.id, quiz.lessonId));
      if (!lesson) return null;
      const [course] = await db
        .select()
        .from(coursesTable)
        .where(
          and(
            eq(coursesTable.id, lesson.courseId),
            eq(coursesTable.organizationId, user.organizationId),
          ),
        );
      return course ? quiz : null;
    },
  },

  Mutation: {
    createQuiz: async (
      _: unknown,
      {
        lessonId,
        title,
        questions,
      }: {
        lessonId: string;
        title: string;
        questions: Array<{
          questionText: string;
          answers: Array<{ text: string; isCorrect: boolean }>;
        }>;
      },
      ctx: Context,
    ) => {
      requireRole(ctx, "ADMIN", "INSTRUCTOR");

      const [quiz] = await db
        .insert(quizzesTable)
        .values({ lessonId, title })
        .returning();

      for (let qi = 0; qi < questions.length; qi++) {
        const q = questions[qi];
        const [question] = await db
          .insert(questionsTable)
          .values({
            quizId: quiz.id,
            questionText: q.questionText,
            position: qi,
          })
          .returning();

        for (const a of q.answers) {
          await db.insert(answersTable).values({
            questionId: question.id,
            text: a.text,
            isCorrect: a.isCorrect,
          });
        }
      }

      return quiz;
    },

    submitQuiz: async (
      _: unknown,
      {
        quizId,
        answers,
      }: {
        quizId: string;
        answers: Array<{ questionId: string; answerId: string }>;
      },
      ctx: Context,
    ) => {
      requireAuth(ctx);

      const questions = await db
        .select()
        .from(questionsTable)
        .where(eq(questionsTable.quizId, quizId));

      let score = 0;
      for (const submission of answers) {
        const [answer] = await db
          .select()
          .from(answersTable)
          .where(eq(answersTable.id, submission.answerId));
        if (answer?.isCorrect) score++;
      }

      const total = questions.length;
      const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
      const passed = percentage >= 70;

      return { score, total, percentage, passed };
    },
  },

  Quiz: {
    questions: async (quiz: { id: string }) => {
      return db
        .select()
        .from(questionsTable)
        .where(eq(questionsTable.quizId, quiz.id))
        .orderBy(questionsTable.position);
    },
  },

  Question: {
    answers: async (question: { id: string }) => {
      return db
        .select()
        .from(answersTable)
        .where(eq(answersTable.questionId, question.id));
    },
  },
};
