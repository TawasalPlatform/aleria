import { authConfig } from "@/auth.config";
import NextAuth, { AuthError, Session } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

import { api } from "@/api-client";
import { headers } from "next/headers";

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

          const headersList = headers();
          const host = headersList.get("host");

          const res = await api.auth.login.$post({
            json: { email, password, host },
          });

          if (res.status === 200) {
            const { user, token, roles } = await res.json();

            return {
              ...user,
              roles,
              accessToken: token,
            } as Session["user"];
          }

          throw new AuthError(((await res.json()) as { error: string }).error, {
            cause: { code: res.status },
          });
        }

        return null;
      },
    }),
  ],
});
