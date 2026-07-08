import { GraphQLError } from "graphql";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db, usersTable, organizationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { createToken, createRefreshToken, JWT_SECRET } from "../context";
import type { Context } from "../context";

export const authResolvers = {
  Query: {
    currentUser: async (_: unknown, __: unknown, ctx: Context) => {
      return ctx.user;
    },

    organizations: async (_: unknown, __: unknown, ctx: Context) => {
      if (!ctx.user) throw new GraphQLError("Not authenticated", { extensions: { code: "UNAUTHENTICATED" } });
      // Only return the user's own organization (multi-tenancy isolation)
      return db
        .select()
        .from(organizationsTable)
        .where(eq(organizationsTable.id, ctx.user.organizationId));
    },
  },

  Mutation: {
    register: async (
      _: unknown,
      {
        email,
        password,
        firstName,
        lastName,
        organizationSlug,
      }: {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
        organizationSlug: string;
      },
    ) => {
      // Find or create organization
      let org = await db.query.organizationsTable.findFirst({
        where: eq(organizationsTable.slug, organizationSlug.toLowerCase()),
      });

      if (!org) {
        const orgName =
          organizationSlug.charAt(0).toUpperCase() +
          organizationSlug.slice(1).replace(/-/g, " ");
        [org] = await db
          .insert(organizationsTable)
          .values({ name: orgName, slug: organizationSlug.toLowerCase() })
          .returning();
      }

      // Check if email already exists
      const existing = await db.query.usersTable.findFirst({
        where: eq(usersTable.email, email.toLowerCase()),
      });
      if (existing) {
        throw new GraphQLError("Email already registered", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      // First user in org becomes admin
      const orgUsers = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.organizationId, org.id));
      const role: "ADMIN" | "STUDENT" = orgUsers.length === 0 ? "ADMIN" : "STUDENT";

      const passwordHash = await bcrypt.hash(password, 10);
      const [newUser] = await db
        .insert(usersTable)
        .values({
          email: email.toLowerCase(),
          passwordHash,
          firstName,
          lastName,
          role,
          organizationId: org.id,
        })
        .returning();

      return {
        token: createToken(newUser.id),
        refreshToken: createRefreshToken(newUser.id),
        user: newUser,
      };
    },

    login: async (
      _: unknown,
      { email, password }: { email: string; password: string },
    ) => {
      const user = await db.query.usersTable.findFirst({
        where: eq(usersTable.email, email.toLowerCase()),
      });

      if (!user) {
        throw new GraphQLError("Invalid email or password", {
          extensions: { code: "UNAUTHENTICATED" },
        });
      }

      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (!isValid) {
        throw new GraphQLError("Invalid email or password", {
          extensions: { code: "UNAUTHENTICATED" },
        });
      }

      return {
        token: createToken(user.id),
        refreshToken: createRefreshToken(user.id),
        user,
      };
    },

    refreshToken: async (
      _: unknown,
      { refreshToken }: { refreshToken: string },
    ) => {
      try {
        const payload = jwt.verify(refreshToken, JWT_SECRET) as {
          userId: string;
          type: string;
        };
        if (payload.type !== "refresh")
          throw new Error("Invalid token type");

        const [user] = await db
          .select()
          .from(usersTable)
          .where(eq(usersTable.id, payload.userId));
        if (!user) throw new Error("User not found");

        return {
          token: createToken(user.id),
          refreshToken: createRefreshToken(user.id),
          user,
        };
      } catch {
        throw new GraphQLError("Invalid or expired refresh token", {
          extensions: { code: "UNAUTHENTICATED" },
        });
      }
    },
  },

  User: {
    fullName: (parent: { firstName: string; lastName: string }) =>
      `${parent.firstName} ${parent.lastName}`,
  },
};
