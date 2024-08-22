"use client";

import { revalidate } from "@/lib/chat/revalidate";
import logger from "@/lib/logger";
import { ClientToServerEvents, ServerToClientEvents } from "@aleria/db";
import { Session } from "next-auth";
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

export const SocketProvider = ({
  children,
  session,
}: PropsWithChildren<{ session: Session | null }>) => {
  const [isConnected, setIsConnected] = useState(false);
  const [transport, setTransport] = useState("N/A");
  const [socket, setSocket] = useState<SocketClient>();

  useEffect(() => {
    const baseIp = localStorage.getItem("baseIp");

    const wsUrl = baseIp
      ? `ws://${baseIp}:4445`
      : process.env.NEXT_PUBLIC_WS_URL!;

    if (!session?.user?.accessToken) {
      logger.log("cannot start socket", { data: session });
      return;
    }

    const socket: SocketClient = io(wsUrl, {
      extraHeaders: {
        Authorization: `Bearer ${session.user.accessToken}`,
      },
    });

    logger.log("socket started", { id: session?.user.id });

    if (socket.connected) {
      onConnect();
    }

    function onConnect() {
      setIsConnected(true);
      setTransport(socket.io.engine.transport.name);

      logger.log("socket connected", { id: session?.user.id });

      socket.io.engine.on("upgrade", (transport) => {
        setTransport(transport.name);
      });

      setSocket(socket);

      revalidate("/", "layout");
    }

    function onDisconnect() {
      setIsConnected(false);
      setTransport("N/A");
      logger.log("socket disconnected", { id: session?.user.id });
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
      <RevalidateListener />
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

export const RevalidateListener = () => {
  useSocketOn("revalidate", (path: string) => {
    revalidate(path);
  });

  return <></>;
};
