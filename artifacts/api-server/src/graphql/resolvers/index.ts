import { authResolvers } from "./auth";
import { courseResolvers } from "./courses";
import { lessonResolvers } from "./lessons";
import { quizResolvers } from "./quizzes";
import { userResolvers } from "./users";
import { analyticsResolvers } from "./analytics";
import { certificateResolvers } from "./certificates";
import { aiResolvers } from "./ai";

function mergeDeep(
  target: Record<string, unknown>,
  ...sources: Record<string, unknown>[]
): Record<string, unknown> {
  for (const source of sources) {
    for (const key of Object.keys(source)) {
      if (
        source[key] !== null &&
        typeof source[key] === "object" &&
        !Array.isArray(source[key])
      ) {
        if (!target[key]) target[key] = {};
        mergeDeep(
          target[key] as Record<string, unknown>,
          source[key] as Record<string, unknown>,
        );
      } else {
        target[key] = source[key];
      }
    }
  }
  return target;
}

export const resolvers = mergeDeep(
  {},
  authResolvers as unknown as Record<string, unknown>,
  courseResolvers as unknown as Record<string, unknown>,
  lessonResolvers as unknown as Record<string, unknown>,
  quizResolvers as unknown as Record<string, unknown>,
  userResolvers as unknown as Record<string, unknown>,
  analyticsResolvers as unknown as Record<string, unknown>,
  certificateResolvers as unknown as Record<string, unknown>,
  aiResolvers as unknown as Record<string, unknown>,
);
