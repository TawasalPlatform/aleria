import { sendReport } from "@/app/auth/actions";
import { authConfig } from "@/auth.config";
import logger from "@/lib/logger";
import NextAuth, { AuthError } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

import { ip, userAgent } from "@/lib/request";
import { attemptAuth } from "@aleria/db";

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsedCredentials = z
          .object({
            email: z.string().email().toLowerCase(),
            password: z.string().min(3),
          })
          .safeParse(credentials);

        if (parsedCredentials.success) {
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
        }

        return null;
      },
    }),
    // Zitadel({
    //   issuer: process.env.ZITADEL_ISSUER,
    //   clientId: process.env.ZITADEL_CLIENT_ID,
    //   clientSecret: process.env.ZITADEL_CLIENT_SECRET,
    //   authorization: {
    //     params: {
    //       scope: `openid email profile offline_access`,
    //     },
    //   },
    //   async profile(profile) {
    //     await db
    //       .insert(users)
    //       .values({ id: profile.sub, email: profile.email, password: "dummy" })
    //       .onConflictDoUpdate({
    //         target: users.id,
    //         set: { email: profile.email },
    //       });
    //     return {};
    //   },
    // }),
  ],
});
