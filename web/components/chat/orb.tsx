import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { Session } from "@aleria/db";
import { LoaderPinwheel } from "lucide-react";
import React, {
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

const OrbContext = React.createContext<{
  isConnected: boolean;
  isConnecting: boolean;
  connect?: () => void;
  disconnect?: () => void;
  remoteStream: MediaStream | null;
}>({
  isConnected: false,
  isConnecting: false,
  remoteStream: null,
});

export function OrbProvider({
  children,
  session,
}: PropsWithChildren<{ session?: (Session & { token: string }) | null }>) {
  const stunAddr =
    process.env.NEXT_PUBLIC_STUN_ADDRESS || "stun:stun.l.google.com:19302";

  const turnAddr = process.env.NEXT_PUBLIC_TURN_ADDRESS;
  const turnUsername = process.env.NEXT_PUBLIC_TURN_USERNAME;
  const turnPassword = process.env.NEXT_PUBLIC_TURN_PASSWORD;

  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  const [peerConnection, setPeerConnection] =
    useState<RTCPeerConnection | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);

  const connect = useCallback(async () => {
    console.log({ isConnecting });
    if (isConnecting || isConnected || peerConnection) {
      return;
    }

    setIsConnecting(true);

    const peerConstraints: RTCConfiguration = {
      iceServers: [
        {
          urls: stunAddr,
        },
        turnAddr
          ? {
              urls: turnAddr,
              username: turnUsername,
              credential: turnPassword,
            }
          : undefined,
      ].filter((ice) => ice !== undefined) as RTCIceServer[],
      iceTransportPolicy: "all",
      iceCandidatePoolSize: 1,
    } as const;

    try {
      const pc = new RTCPeerConnection(peerConstraints);
      const localStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // Add local stream tracks to connection
      localStream
        .getTracks()
        .forEach((track) => pc.addTrack(track, localStream));

      // Set up remote stream handling
      const remoteStream = new MediaStream();
      setRemoteStream(remoteStream);

      pc.ontrack = (event) => {
        event.streams[0].getTracks().forEach((track) => {
          remoteStream.addTrack(track);
        });
      };

      const datachannel = pc.createDataChannel("my_channel");
      setupDataChannelListeners(datachannel, setIsConnected);

      await negotiateConnection(pc, session?.token);

      setPeerConnection(pc);
      return () => {
        localStream.getTracks().forEach((track) => track.stop());
      };
    } catch (err) {
      console.error("Connection error:", err);
    } finally {
      setIsConnecting(false);
    }
  }, [session?.token, isConnecting, isConnected, peerConnection]);

  const negotiateConnection = async (pc: RTCPeerConnection, token?: string) => {
    await pc.setLocalDescription(await pc.createOffer());

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_ORB_URL!}/connect`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ sdp: pc.localDescription }),
      },
    );

    const { sdp } = await response.json();
    await pc.setRemoteDescription(new RTCSessionDescription(sdp));
  };

  const setupDataChannelListeners = (
    datachannel: RTCDataChannel,
    setIsConnected: React.Dispatch<boolean>,
  ) => {
    datachannel.onopen = () => setIsConnected(true);
    datachannel.onclose = () => setIsConnected(false);
    datachannel.onclosing = () => setIsConnected(false);
  };

  const disconnect = useCallback(async () => {
    if (peerConnection) {
      peerConnection.close();
      setPeerConnection(null);
      setIsConnected(false);
      remoteStream?.getTracks().forEach((track) => track.stop());
      setRemoteStream(null);
    }
  }, [peerConnection, remoteStream]);

  return (
    <OrbContext.Provider
      value={{ isConnected, connect, disconnect, remoteStream, isConnecting }}
    >
      {children}
    </OrbContext.Provider>
  );
}

export function useOrb() {
  const orbContext = useContext(OrbContext);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current && orbContext.remoteStream) {
      audioRef.current.srcObject = orbContext.remoteStream;
    }
  }, [orbContext.remoteStream]);

  return { ...orbContext, audioRef };
}

export function Orb() {
  const { connect, disconnect, isConnected, audioRef, isConnecting } = useOrb();

  return (
    <div className="absolute bottom-10 left-10 flex items-center gap-2">
      <Button
        variant="ghost-primary"
        className="mb-1 h-10 w-10 rounded-full"
        onClick={isConnected ? disconnect : connect}
        disabled={isConnecting}
      >
        <LoaderPinwheel
          className={cn("shrink-0", isConnected && "text-primary animate-spin")}
          size={20}
        />
      </Button>
      <audio ref={audioRef} autoPlay controls className="hidden" />
    </div>
  );
}
