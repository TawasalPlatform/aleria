import { getSession } from "@/hooks/session";
import { ClientToServerEvents, ServerToClientEvents } from "@aleria/db";
import React, {
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react";
import { Socket, io } from "socket.io-client";

export type SocketClient = Socket<ServerToClientEvents, ClientToServerEvents>;

const SocketContext = React.createContext<{
  socket?: SocketClient;
  isConnected: boolean;
  transport: string;
}>({ isConnected: false, transport: "N/A" });

export const SocketProvider = ({ children }: PropsWithChildren) => {
  const [isConnected, setIsConnected] = useState(false);
  const [transport, setTransport] = useState("N/A");
  const [socket, setSocket] = useState<SocketClient>();
  const session = getSession();

  useEffect(() => {
    const wsUrl = process.env.EXPO_PUBLIC_WS_URL!;

    if (!session?.accessToken) {
      console.log("cannot start socket", { data: session });
      return;
    }

    const socket: SocketClient = io(wsUrl, {
      extraHeaders: {
        Authorization: `Bearer ${session.accessToken}`,
      },
    });

    console.log("socket started", { id: session?.user.id });

    if (socket.connected) {
      onConnect();
    }

    function onConnect() {
      setIsConnected(true);
      setTransport(socket.io.engine.transport.name);

      console.log("socket connected", { id: session?.user.id });

      socket.io.engine.on("upgrade", (transport) => {
        setTransport(transport.name);
      });

      setSocket(socket);
    }

    function onDisconnect() {
      setIsConnected(false);
      setTransport("N/A");
      console.log("socket disconnected", { id: session?.user.id });
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, [session?.user?.id]);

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

  useEffect(
    () => {
      socket?.on(event, callback as any);
      return () => {
        socket?.off(event);
      };
    },
    deps ? [socket, ...deps] : [socket],
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);

  return {
    ...context,
  };
};
