import { router } from "expo-router";
import { ZodError } from "zod";
import { setSession } from ".";
import { api } from "../hono-client";

export const signIn = async (email: string, password: string) => {
  //@ts-ignore idk idc fixme
  const res = await api().auth.login.$post({ json: { email, password } });

  if (res.status === 200) {
    const session = await res.json();
    console.log("sign-in success", session);
    await setSession(session);
    if (session.roles.length > 0) {
      router.replace("/");
    } else {
      router.replace("/auth/waitlist");
    }
  } else {
    const result = await res.json();
    console.log("throwing bad results", {
      result: JSON.stringify(result),
    });
    if (result.message) {
      throw new Error(result.message);
    } else if ("error" in result) {
      const zodError = result.error as ZodError;
      throw new Error(zodError.issues.map((i) => i.message).join("\n"));
    }
  }
};

export const signUp = async (email: string, password: string) => {
  //@ts-ignore idk idc fixme
  const res = await api().auth.signup.$post({ json: { email, password } });
  if (res.status === 200) {
    await signIn(email, password);
  } else {
    const result = await res.json();
    console.log("throwing bad results", {
      result: JSON.stringify(result),
    });
    if (result.message) {
      throw new Error(result.message);
    } else if ("error" in result) {
      const zodError = result.error as ZodError;
      throw new Error(zodError.issues.map((i) => i.message).join("\n"));
    }
  }
};

export const signOut = () => {
  return setSession(null);
};

export async function forgotPassword(email: string) {
  try {
    await api().auth.reset.$post({
      json: { email },
    });

    return { status: "success", message: "email with link sent to " + email };
  } catch (error) {
    return { status: "error", error };
  }
}

export async function getMe() {
  try {
    const res = await api().users.me.$get();
    const { user } = await res.json();
    return user;
  } catch (error) {
    throw error;
  }
}
