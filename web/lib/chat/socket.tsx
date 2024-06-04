"use client";
import { nanoid } from "nanoid";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import React, { useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const SocketContext = React.createContext<{
  socket?: any;
  isConnected?: boolean;
  send?: (event: string, payload: any) => void;
  register?: (
    id: string,
    event: string,
    callback: (payload: any) => void,
  ) => void;
  unregister?: (
    id: string,
    event: string,
    callback: (payload: any) => void,
  ) => void;
}>({});

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [isConnected, setConnected] = useState(false);
  const session = useSession();
  const path = usePathname();

  const s = useRef<ReturnType<typeof io>>();
  const listeners = useRef<{
    [event: string]: { [id: string]: (payload: any) => void };
  }>({});

  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_WS_URL!, {
      autoConnect: false,
      extraHeaders: {
        "X-USER-ID": session.data?.user?.id,
      },
    });

    console.log("socket started");

    s.current = socket;

    socket.connect();

    socket.onAny((event, payload) => {
      // console.debug("incoming", event, payload);

      const eventListeners = listeners.current[event];

      if (eventListeners) {
        Object.values(eventListeners).forEach((listener) => {
          listener(payload);
        });
      }
    });

    socket.onAnyOutgoing((event, payload) => {
      console.debug("outgoing", event, payload);
    });

    socket.on("connect", () => {
      setConnected(true);
      console.log("socket connected");
    });

    socket.on("disconnect", () => {
      setConnected(false);
      console.log("socket disconnected");
    });

    return () => {
      socket.disconnect();
      // s.current = undefined;
    };
  }, [path, session.data?.user?.id]);

  const send = (event: string, payload: any) => {
    const socket = s.current;

    socket?.emit(event, payload);
  };

  const register = (
    id: string,
    event: string,
    callback: (payload: any) => void,
  ) => {
    listeners.current[event] = {
      ...listeners.current[event],
      [id]: callback,
    };
  };

  const unregister = (
    id: string,
    event: string,
    // callback: (payload: any) => void,
  ) => {
    const eventListeners = listeners.current[event];

    if (eventListeners) {
      delete eventListeners[id];
    }
  };

  return (
    <SocketContext.Provider value={{ send, isConnected, register, unregister }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);

  const on = (event: string, callback: (payload: any) => void) => {
    useEffect(() => {
      const listenerID = nanoid();
      context.register?.(listenerID, event, callback);

      return () => {
        context.unregister?.(listenerID, event, callback);
      };
    }, [callback, event]);
  };

  return {
    ...context,
    on,
  };
};
