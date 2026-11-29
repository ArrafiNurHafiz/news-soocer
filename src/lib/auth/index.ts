import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";

function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(email.toLowerCase());
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    ...(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
      ? [
          Google({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
          }),
        ]
      : []),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ user }) {
      const db = getDb();
      if (db && user.email) {
        const existing = await db
          .select()
          .from(schema.users)
          .where(eq(schema.users.email, user.email))
          .limit(1);
        if (existing.length === 0) {
          await db.insert(schema.users).values({
            name: user.name ?? "Pembaca",
            email: user.email,
            image: user.image ?? null,
            role: isAdminEmail(user.email) ? "ADMIN" : "USER",
          });
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.email) {
        token.role = isAdminEmail(user.email) ? "ADMIN" : "USER";
        const db = getDb();
        if (db) {
          const rows = await db
            .select({ id: schema.users.id, role: schema.users.role })
            .from(schema.users)
            .where(eq(schema.users.email, user.email))
            .limit(1);
          if (rows[0]) {
            token.userId = rows[0].id;
            token.role = rows[0].role;
          }
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const sessionUser = session.user as unknown as {
          dbUserId?: number;
          role?: string;
        };
        sessionUser.dbUserId =
          typeof token.userId === "number" ? token.userId : undefined;
        sessionUser.role = typeof token.role === "string" ? token.role : "USER";
      }
      return session;
    },
  },
});

export async function requireAdmin(): Promise<{
  ok: boolean;
  userId?: number;
  email?: string;
}> {
  const session = await auth();
  const user = session?.user as
    | { dbUserId?: number; email?: string | null; role?: string }
    | undefined;
  if (!user?.email) return { ok: false };
  if (user.role === "ADMIN" || user.role === "EDITOR" || isAdminEmail(user.email)) {
    return { ok: true, userId: user.dbUserId, email: user.email };
  }
  return { ok: false };
}
