import { compare } from "bcrypt-ts";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { accessTokens, db, users } from "..";
import { getUserByEmail, getUserRoles } from "../data/users";

export const attemptAuth = async (
  email: string,
  password: string,
  ipAddress: string,
  userAgent: string,
) => {
  const user = await getUserByEmail(email);
  if (!user) {
    return { error: "Invalid credentials" };
  }

  const roles = await getUserRoles(user.id);
  if (roles?.length === 0) {
    return {
      error: "No access",
      report: `🫵🤣 Tried to login, not whitelisted: ${email}`,
    };
  }

  const passwordsMatch = await compare(password, user.password);
  if (!passwordsMatch) {
    return { error: "Invalid credentials" };
  }
  const userId = user.id;

  const accessToken = await createAccessToken(userId, ipAddress, userAgent);

  return {
    user: { ...user, password: null },
    roles: roles?.map((role) => role.role),
    accessToken,
  };
};

export const createAccessToken = async (
  userId: string,
  ipAddress: string,
  userAgent: string,
) => {
  const [accessToken] = await db
    .insert(accessTokens)
    .values({
      userId,
      ipAddress,
      token: nanoid(64),
      userAgent,
      active: true,
    })
    .returning();
  return accessToken;
};

export const getToken = async (token: string) => {
  const [accessToken] = await db
    .select()
    .from(accessTokens)
    .where(eq(accessTokens.token, token))
    .innerJoin(users, eq(accessTokens.userId, users.id));
  return accessToken;
};
