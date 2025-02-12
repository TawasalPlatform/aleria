import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { getSession, Session } from ".";
import { getMe } from "./actions";

const SessionContext = createContext<Session | null>(null);

export const SessionProvider = (props: { children: ReactNode }) => {
  const [session, setSession] = useState(getSession());

  useEffect(() => {
    if (!session) {
      return;
    }
    const fetchSession = async () => {
      getMe()
        .then((user) => {
          console.log("updated user details", user);
          setSession({ ...session, user });
        })
        .catch((e) => {
          console.log("cannot refresh user");
        });
    };

    fetchSession();
  }, []);

  return (
    <SessionContext.Provider value={session}>
      {props.children}
    </SessionContext.Provider>
  );
};

export const useSession = () => {
  return useContext(SessionContext);
};
