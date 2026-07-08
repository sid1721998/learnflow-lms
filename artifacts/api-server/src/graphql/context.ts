import type { Request } from "express";
import jwt from "jsonwebtoken";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import type { User } from "@workspace/db";

export interface Context {
  user: User | null;
  organizationId: string | null;
}

export const JWT_SECRET =
  process.env.JWT_SECRET || process.env.SESSION_SECRET || "learnflow-dev-secret-change-in-production";

export function createToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "15m" });
}

export function createRefreshToken(userId: string): string {
  return jwt.sign({ userId, type: "refresh" }, JWT_SECRET, { expiresIn: "7d" });
}

export async function createContext({
  req,
}: {
  req: Request;
}): Promise<Context> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return { user: null, organizationId: null };
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as {
      userId: string;
      type?: string;
    };
    if (payload.type === "refresh") return { user: null, organizationId: null };

    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, payload.userId));
    return {
      user: user || null,
      organizationId: user?.organizationId || null,
    };
  } catch {
    return { user: null, organizationId: null };
  }
}
