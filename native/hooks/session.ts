import * as SecureStore from "expo-secure-store";

type Session = {
  accessToken: string;
  user: {
    id: string;
    email: string;
  };
};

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
  return { Authorization: `Bearer ${session?.accessToken}` };
};

export const signIn = async (
  email: string,
  password: string,
): Promise<Session> => {
  const session = getSession();
  return fetch(`${process.env.EXPO_PUBLIC_API_URL!}/api/auth/login`, {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
    }),
  })
    .then((r) => r.json())
    .then((session) => {
      if (session.accessToken) {
        console.log("session", session);
        setSession(session);
        return session;
      } else {
        throw new Error(session.status);
      }
    })
    .catch(console.error);
};

export const signOut = () => {
  setSession(null);
};
