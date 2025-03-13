import storage from "@/lib/store";

import { User, UserRoles } from "@aleria/db";

export type Session = { token: string; user: User; roles: UserRoles[] };

export const setSession = (session: Session | null) => {
  if (session) {
    return storage.setItem("session", JSON.stringify(session));
  } else {
    return storage.deleteItem("session");
  }
};

export const getSession = (): Session | null => {
  const value = storage.getItem("session");
  return value && JSON.parse(value);
};

export const authHeaders = () => {
  const session = getSession();
  return { Authorization: `Bearer ${session?.token}` };
};
