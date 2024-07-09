import { authConfig } from "@/auth.config";
import logger from "@/lib/logger";
import { attemptAuth, createAccessToken } from "@aleria/db";
import NextAuth, { AuthError } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { sendReport } from "./app/auth/actions";
import { ip, userAgent } from "./lib/request";

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  ...authConfig,
  callbacks: {
    async jwt({ token, user }) {
      user && (token.user = user);
      return token;
    },
    async session({ session, token }) {
      const user = token.user as any;
      if (user) {
        if (!user.accessToken) {
          try {
            logger.log("session missing token, creating");
            user.accessToken = (
              await createAccessToken(user.id, ip() || "", userAgent() || "")
            ).token;
          } catch (e) {
            logger.error("session createAccessToken error", { e });
          }
        }
        session.user = user;
      }

      return session;
    },
  },
  providers: [
    Credentials({
      async authorize(credentials, req) {
        const parsedCredentials = z
          .object({
            email: z.string().email().toLowerCase(),
            password: z.string().min(3),
          })
          .safeParse(credentials);

        if (!parsedCredentials.success) {
          logger.debug("parsedCredentials failure", { parsedCredentials });
          return null;
        }

        const { email, password } = parsedCredentials.data;
        const { user, roles, accessToken, error, report } = await attemptAuth(
          email,
          password,
          ip() || "",
          userAgent() || "",
        );

        if (report) {
          await sendReport(report);
        }

        if (error) {
          throw new AuthError(error, { cause: { code: error } });
        }

        logger.log("credentials.authorize: attemptAuth", {
          user,
          roles,
          accessToken,
          error,
          report,
        });
        return {
          ...user,
          roles,
          accessToken: accessToken?.token,
        };
      },
    }),
  ],
});
