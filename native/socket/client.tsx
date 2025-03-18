import { getSession } from "@/lib/session";
import { ClientToServerEvents, ServerToClientEvents } from "@aleria/db";
import { useFocusEffect } from "expo-router";
import React, {
  PropsWithChildren,
  useCallback,
  useContext,
  useState,
} from "react";
import { Socket, io } from "socket.io-client";

export type SocketClient = Socket<ServerToClientEvents, ClientToServerEvents>;

const SocketContext = React.createContext<{
  socket?: SocketClient;
  isConnected: boolean;
  transport: string;
}>({ isConnected: false, transport: "N/A" });

export const SocketProvider = ({
  url,
  children,
}: PropsWithChildren & { url: string }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [transport, setTransport] = useState("N/A");
  const [socket, setSocket] = useState<SocketClient>();

  const connect = useCallback(() => {
    const session = getSession();

    if (!session?.token) {
      console.log(url + " cannot start socket without session token", {
        data: session,
      });
      return;
    }

    const socket: SocketClient = io(url, {
      extraHeaders: {
        Authorization: `Bearer ${session.token}`,
      },
    });

    console.log(url + " socket started", { id: session?.user?.id });

    if (socket.connected) {
      onConnect();
    }

    function onConnect() {
      setIsConnected(true);
      setTransport(socket.io.engine.transport.name);

      console.log(url + " socket connected", { id: session?.user?.id });

      socket.io.engine.on("upgrade", (transport) => {
        setTransport(transport.name);
      });

      setSocket(socket);

      // socket.onAny((event, args) => console.log("onAny", event, args));
    }

    function onDisconnect() {
      setIsConnected(false);
      setTransport("N/A");
      console.log(url + " socket disconnected", { id: session?.user?.id });
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, []);

  useFocusEffect(connect);

  return (
    <SocketContext.Provider value={{ isConnected, socket, transport }}>
      {children}
    </SocketContext.Provider>
  );
};
export const useSocketOn = <Event extends keyof ServerToClientEvents>(
  event: Event,
  callback: ServerToClientEvents[Event],
  deps?: any[],
) => {
  const { socket } = useContext(SocketContext);

  const subscribe = useCallback(
    () => {
      socket?.on(event, callback as any);
      return () => {
        // socket?.off(event);
      };
    },
    deps ? [socket, ...deps] : [socket],
  );

  useFocusEffect(subscribe);
};

export const useSocket = () => {
  const context = useContext(SocketContext);

  return {
    ...context,
  };
};
