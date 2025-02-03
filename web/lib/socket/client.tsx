"use client";

import { revalidate } from "@/lib/chat/revalidate";
import logger from "@/lib/logger";
import {
  ClientToServerEvents,
  ServerToClientEvents,
  Session,
} from "@aleria/db";
import React, {
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react";
import { Socket, io } from "socket.io-client";
import { DisconnectDescription } from "socket.io-client/build/esm/socket";

export type SocketClient = Socket<ServerToClientEvents, ClientToServerEvents>;

const SocketContext = React.createContext<{
  socket?: SocketClient;
  isConnected: boolean;
  transport: string;
}>({ isConnected: false, transport: "N/A" });

export const SocketProvider = ({
  children,
  session,
}: PropsWithChildren<{ session?: (Session & { token: string }) | null }>) => {
  const [isConnected, setIsConnected] = useState(false);
  const [transport, setTransport] = useState("N/A");
  const [socket, setSocket] = useState<SocketClient>();

  useEffect(() => {
    const baseIp = localStorage.getItem("baseIp");

    const wsUrl = baseIp
      ? `ws://${baseIp}:4445`
      : process.env.NEXT_PUBLIC_WS_URL!;

    const socket: SocketClient = io(wsUrl, {
      extraHeaders: {
        Authorization: `Bearer ${session?.token}`,
      },
    });

    logger.log("socket started", { userId: session?.userId });

    if (socket.connected) {
      onConnect();
    }

    function onConnect() {
      setIsConnected(true);
      setTransport(socket.io.engine.transport.name);

      logger.log("socket connected", { userId: session?.userId });

      socket.io.engine.on("upgrade", (transport) => {
        setTransport(transport.name);
      });

      setSocket(socket);

      // socket.onAny((event, args) => console.log("onAny", event, args));
    }

    function onDisconnect(
      reason: Socket.DisconnectReason,
      description?: DisconnectDescription,
    ) {
      setIsConnected(false);
      setTransport("N/A");
      logger.log("socket disconnected");
      console.log(reason);
      if (description) {
        console.log(description);
      }
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, [session]);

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
  useSocketOn("revalidate", (path) => {
    revalidate(path);
  });

  return <></>;
};
