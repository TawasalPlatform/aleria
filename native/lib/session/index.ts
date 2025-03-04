import * as SecureStore from "expo-secure-store";

import { User, UserRoles } from "@aleria/db";

export type Session = { token: string; user: User; roles: UserRoles[] };

export const setSession = async (session: Session | null) => {
  if (session) {
    return SecureStore.setItemAsync("session", JSON.stringify(session), {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
    });
  } else {
    return SecureStore.deleteItemAsync("session", {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
    });
  }
};

export const getSession = (): Session | null => {
  const value = SecureStore.getItem("session", {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
  });
  return value && JSON.parse(value);
};

export const authHeaders = () => {
  const session = getSession();
  return { Authorization: `Bearer ${session?.token}` };
};
