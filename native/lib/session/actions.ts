import { setSession } from ".";
import { api } from "../hono-client";

export const signIn = async (email: string, password: string) => {
  const res = await api().auth.login.$post({ json: { email, password } });

  if (res.status === 200) {
    const session = await res.json();
    setSession(session);
    return session;
  }
};
export const signOut = () => {
  setSession(null);
};
