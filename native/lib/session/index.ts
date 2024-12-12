import * as SecureStore from "expo-secure-store";

import { User } from "@aleria/db";

type Session = { token: string; user: User; roles: string[] };

export const setSession = async (session: Session | null) => {
  if (session) {
    return SecureStore.setItemAsync("session", JSON.stringify(session));
  } else {
    return SecureStore.deleteItemAsync("session");
  }
};

export const getSession = (): Session | null => {
  const value = SecureStore.getItem("session");
  return value && JSON.parse(value);
};

export const authHeaders = () => {
  const session = getSession();
  return { Authorization: `Bearer ${session?.token}` };
};
