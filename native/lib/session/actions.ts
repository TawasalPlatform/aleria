import { ZodError } from "zod";
import { setSession } from ".";
import { api } from "../hono-client";

export const signIn = async (email: string, password: string) => {
  const res = await api().auth.login.$post({ json: { email, password } });

  if (res.status === 200) {
    const session = await res.json();
    console.log(session);
    await setSession(session);
    return session;
  } else {
    const result = await res.json();
    console.log("throwing bad results", { result: JSON.stringify(result) });
    // @ts-ignore
    const error = result.error;
    if (typeof error === "string") {
      throw new Error(error);
    } else if ("issues" in error) {
      const zodError = error as ZodError;
      throw new Error(zodError.issues.map((i) => i.message).join("\n"));
    }
  }
};
export const signOut = () => {
  return setSession(null);
};
