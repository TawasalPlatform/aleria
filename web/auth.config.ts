import { NextAuthConfig } from "next-auth";

// IMPORTANT this file is used in middleware, so put here everything that is EDGE compatible, everything else should go to auth.ts

export const authConfig = {
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  pages: {
    signIn: "/auth/sign-in",
    newUser: "/auth/sign-up",
  },
  providers: [
    // added later in auth.ts since it requires bcrypt (and drizzle?) which is only compatible with Node.js
    // while this file is also used in non-Node.js environments
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, profile, account, user }) {
      // credential auth
      if (user) {
        token.user = user;
      }

      // for oauth
      if (profile && account) {
        // possible xss vulnerability but it is from authjs docs.... https://authjs.dev/guides/integrating-third-party-backends#storing-the-token-in-the-session
        token.accessToken = account.access_token;
        token.user = { id: profile.sub, email: profile.email };
      }

      return token;
    },
    async session({ session, token }) {
      session.user = token.user as any;

      // for oauth
      session.accessToken = token.accessToken as string;
      return session;
    },
  },
} satisfies NextAuthConfig;
