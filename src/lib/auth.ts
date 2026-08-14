import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { loginSchema } from "@/lib/validations";

function passwordChangedMs(value: Date | string | undefined): number {
  if (!value) return 0;
  const time = value instanceof Date ? value.getTime() : Date.parse(value);
  return Number.isFinite(time) ? time : 0;
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        await connectDB();
        const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).select(
          "+passwordHash"
        );
        if (!user) return null;

        const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          passwordChangedAt: (user.passwordChangedAt ?? new Date()).toISOString(),
        };
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.passwordChangedAt =
          "passwordChangedAt" in user && typeof user.passwordChangedAt === "string"
            ? user.passwordChangedAt
            : new Date().toISOString();
        return token;
      }

      if (!token.id) return token;

      await connectDB();
      const dbUser = await User.findById(token.id).select("passwordChangedAt").lean();
      if (!dbUser) {
        delete token.id;
        return token;
      }

      const dbTime = passwordChangedMs(dbUser.passwordChangedAt);
      const tokenTime = passwordChangedMs(token.passwordChangedAt);
      if (dbTime > tokenTime) {
        delete token.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
};
