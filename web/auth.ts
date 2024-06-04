import { authConfig } from "@/auth.config";
import logger from "@/lib/logger";
import { getUserByEmail } from "@aleria/db";
import { compare } from "bcrypt-ts";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

async function getUser(email: string) {
  try {
    const user = await getUserByEmail(email);

    return user;
  } catch (error) {
    logger.error("Failed to fetch user:", { error });
  }
}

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
          .object({ email: z.string().email(), password: z.string().min(3) })
          .safeParse(credentials);

        if (parsedCredentials.success) {
          const { email, password } = parsedCredentials.data;
          const user = await getUser(email);

          logger.debug("user", { user });
          if (!user) return null;

          const passwordsMatch = await compare(password, user.password);

          logger.debug("passwordsMatch", { user, passwordsMatch });
          if (passwordsMatch) return user;

          return null;
        }

        logger.debug("parsedCredentials", { parsedCredentials });

        return null;
      },
    }),
  ],
});
