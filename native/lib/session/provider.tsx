import { useStoredObject } from "@/hooks/useStoredState";
import { createContext, ReactNode, useContext, useEffect } from "react";
import { Session } from ".";
import { getMe } from "./actions";

const SessionContext = createContext<{
  session: Session | undefined;
  setSession: (session: Session | undefined) => void;
}>({
  session: undefined,
  setSession: () => {},
});

export const SessionProvider = (props: { children: ReactNode }) => {
  const [session, setSession] = useStoredObject<Session>("session");

  useEffect(() => {
    if (!session) {
      return;
    }
    const fetchSession = async () => {
      getMe()
        .then((user) => {
          console.log("updated user details", user);
          const newSession = { ...session, user, roles: user.roles };
          setSession(newSession);
        })
        .catch((e) => {
          console.log("cannot refresh user", e);
        });
    };

    fetchSession();
  }, []);

  return (
    <SessionContext.Provider value={{ session, setSession }}>
      {props.children}
    </SessionContext.Provider>
  );
};

export const useSession = () => {
  return useContext(SessionContext);
};
