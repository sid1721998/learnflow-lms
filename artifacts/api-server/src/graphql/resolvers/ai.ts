import { GraphQLError } from "graphql";
import { aiService } from "../../services/AIService";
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

export const aiResolvers = {
  Mutation: {
    generateAICourse: async (
      _: unknown,
      {
        prompt,
        category,
        difficulty,
      }: {
        prompt: string;
        category?: string;
        difficulty?: string;
      },
      ctx: Context,
    ) => {
      requireRole(ctx, "ADMIN", "INSTRUCTOR");
      return aiService.generateCourse(prompt, category, difficulty);
    },
  },
};
