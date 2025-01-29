import { Socket, io } from "socket.io-client";

export function connect(addr: string, name: string, token?: string): Socket {
  const socket = io(addr, {
    transports: ["websocket"],
    tryAllTransports: false,
    extraHeaders: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  socket.on("connect", () => {
    console.log(name, "socket connected", socket.io.engine.transport.name);
    socket.io.engine.on("upgrade", (transport) => {
      console.log(name, "socket transport", transport.name);
    });
  });
  socket.on("connect_error", (err) => {
    console.error(name, "error", err);
  });
  return socket;
}
