import { sendReport } from "@/app/auth/actions";
import { authConfig } from "@/auth.config";
import logger from "@/lib/logger";
import { getUserByEmail, getUserRole } from "@aleria/db";
import { compare } from "bcrypt-ts";
import NextAuth, { AuthError } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

class InvalidLoginError extends AuthError {
  code = "Invalid credentials";
}

class NoAccessError extends AuthError {
  code = "No access";
}

async function getUser(email: string) {
  try {
    return await getUserByEmail(email);
  } catch (error) {
    logger.error("Failed to fetch user:", { error });
  }
}

async function getRole(userId: string) {
  try {
    return await getUserRole(userId);
  } catch (error) {
    logger.error("Failed to fetch user role: ", { error });
    return null;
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
          .object({
            email: z.string().email().toLowerCase(),
            password: z.string().min(3),
          })
          .safeParse(credentials);

        if (parsedCredentials.success) {
          const { email, password } = parsedCredentials.data;

          const user = await getUser(email);
          if (!user) throw new InvalidLoginError("Invalid credentials");

          logger.debug("user", { user });

          const roles = await getRole(user.id);
          if (roles?.length === 0) {
            await sendReport(`🫵🤣 Tried to login, not whitelisted: ${email}`);
            throw new NoAccessError("No access");
          }

          const passwordsMatch = await compare(password, user.password);

          logger.debug("passwordsMatch", { user, passwordsMatch });
          if (passwordsMatch)
            return { ...user, roles: roles?.map((role) => role.role) };

          throw new InvalidLoginError("Invalid credentials");
        }

        logger.debug("parsedCredentials", { parsedCredentials });

        return null;
      },
    }),
  ],
});
