import { NextAuthConfig } from "next-auth";

// IMPORTANT this file is used in middleware, so put here everything that is edge compatible, everything else should go to auth.ts

export const authConfig = {
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  pages: {
    signIn: "/auth/sign-in",
    newUser: "/auth/sign-up",
  },
  providers: [
    // added later in auth.ts since it requires bcrypt which is only compatible with Node.js
    // while this file is also used in non-Node.js environments
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user, trigger }) {
      user && (token.user = user);
      return token;
    },
    async session({ session, token, trigger }) {
      session.user = token.user as any;
      session.user.password = "";
      return session;
    },
  },
} satisfies NextAuthConfig;
