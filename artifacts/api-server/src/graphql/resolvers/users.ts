import { GraphQLError } from "graphql";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import type { Context } from "../context";

function requireAdmin(ctx: Context) {
  if (!ctx.user)
    throw new GraphQLError("Not authenticated", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  if (ctx.user.role !== "ADMIN")
    throw new GraphQLError("Admin access required", {
      extensions: { code: "FORBIDDEN" },
    });
  return ctx.user;
}

export const userResolvers = {
  Query: {
    users: async (_: unknown, __: unknown, ctx: Context) => {
      const admin = requireAdmin(ctx);
      return db
        .select()
        .from(usersTable)
        .where(eq(usersTable.organizationId, admin.organizationId))
        .orderBy(usersTable.createdAt);
    },
  },

  Mutation: {
    createUser: async (
      _: unknown,
      {
        email,
        password,
        firstName,
        lastName,
        role,
      }: {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
        role: "ADMIN" | "INSTRUCTOR" | "STUDENT";
      },
      ctx: Context,
    ) => {
      const admin = requireAdmin(ctx);
      const existing = await db.query.usersTable.findFirst({
        where: eq(usersTable.email, email.toLowerCase()),
      });
      if (existing)
        throw new GraphQLError("Email already in use", {
          extensions: { code: "BAD_USER_INPUT" },
        });

      const passwordHash = await bcrypt.hash(password, 10);
      const [user] = await db
        .insert(usersTable)
        .values({
          email: email.toLowerCase(),
          passwordHash,
          firstName,
          lastName,
          role,
          organizationId: admin.organizationId,
        })
        .returning();
      return user;
    },

    updateUser: async (
      _: unknown,
      {
        id,
        role,
        firstName,
        lastName,
      }: {
        id: string;
        role?: "ADMIN" | "INSTRUCTOR" | "STUDENT";
        firstName?: string;
        lastName?: string;
      },
      ctx: Context,
    ) => {
      const admin = requireAdmin(ctx);
      const updates: Partial<typeof usersTable.$inferInsert> = { updatedAt: new Date() };
      if (role) updates.role = role;
      if (firstName) updates.firstName = firstName;
      if (lastName) updates.lastName = lastName;

      const [user] = await db
        .update(usersTable)
        .set(updates)
        .where(
          and(
            eq(usersTable.id, id),
            eq(usersTable.organizationId, admin.organizationId),
          ),
        )
        .returning();
      if (!user)
        throw new GraphQLError("User not found", {
          extensions: { code: "NOT_FOUND" },
        });
      return user;
    },

    deleteUser: async (
      _: unknown,
      { id }: { id: string },
      ctx: Context,
    ) => {
      const admin = requireAdmin(ctx);
      await db
        .delete(usersTable)
        .where(
          and(
            eq(usersTable.id, id),
            eq(usersTable.organizationId, admin.organizationId),
          ),
        );
      return true;
    },
  },
};
