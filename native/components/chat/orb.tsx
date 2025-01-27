import React, {
  PropsWithChildren,
  useCallback,
  useContext,
  useState,
} from "react";

import InCallManager from "react-native-incall-manager";

import { Audio } from "expo-av";

import {
  MediaStream,
  RTCPeerConnection,
  mediaDevices,
} from "react-native-webrtc";

import { Button } from "@/components/ui/button";
import { urls } from "@/lib/env";
import { getSession } from "@/lib/session";
import { cn } from "@/lib/utils";

const OrbContext = React.createContext<{
  isConnected: boolean;
  connect?: () => void;
  disconnect?: () => void;
}>({ isConnected: false });

export function OrbProvider({ children }: PropsWithChildren) {
  const [permissionResponse, requestPermission] = Audio.usePermissions();
  const [isConnected, setIsConnected] = useState(false);
  const [peerConnection, setPeerConnection] =
    useState<RTCPeerConnection | null>(null);

  const session = getSession();

  const connect = useCallback(async () => {
    InCallManager.start();
    InCallManager?.setForceSpeakerphoneOn(true);

    let peerConstraints = {
      iceServers: [
        {
          urls: "stun:stun.l.google.com:19302",
        },
      ],
    };
    let stream: MediaStream;
    let isVoiceOnly = false;
    let mediaConstraints = {
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    };

    try {
      console.log("Requesting permission..", permissionResponse);
      if (permissionResponse?.status !== "granted") {
        console.log("Requesting permission..");
        await requestPermission();
      }

      // @ts-ignore
      const mediaStream = await mediaDevices.getUserMedia(mediaConstraints);

      stream = mediaStream;

      let pc = new RTCPeerConnection(peerConstraints);

      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      let datachannel = pc.createDataChannel("my_channel");

      datachannel.addEventListener("open", (event) => {
        setIsConnected(true);
      });
      datachannel.addEventListener("close", (event) => {
        setIsConnected(false);
      });
      datachannel.addEventListener("closing", (event) => {
        setIsConnected(false);
      });
      datachannel.addEventListener("message", (message) => {});

      pc.addEventListener("datachannel", (event) => {
        let datachannel = event.channel;

        // Now you've got the datachannel.
        // You can hookup and use the same events as above ^
      });

      await pc.setLocalDescription(await pc.createOffer({}));
      try {
        const response = await fetch(
          `${urls().orb}/connect`,
          // `http://localhost:3132/connect`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session?.token}`,
            },
            body: JSON.stringify({ sdp: pc.localDescription }),
          },
        );
        console.log({ response });
        const { sdp } = await response.json();
        console.log({ sdp });
        await pc.setRemoteDescription(sdp);
      } catch (err) {
        console.log(err, `${urls().orb}/connect`);
        // Handle Errors
      }

      setPeerConnection(pc);
    } catch (err) {
      console.log(err);
      // Handle Error
    }
  }, [permissionResponse, requestPermission, session]);

  const disconnect = useCallback(async () => {
    if (peerConnection) {
      peerConnection.getSenders().forEach((sender) => sender.track?.stop());
      peerConnection.close();
      setPeerConnection(null);
      setIsConnected(false);
    }
  }, [peerConnection]);

  return (
    <OrbContext.Provider value={{ isConnected, connect, disconnect }}>
      {children}
    </OrbContext.Provider>
  );
}

export function useOrb(props?: { chatId?: string }) {
  const { isConnected, connect, disconnect } = useContext(OrbContext);

  return { isConnected, connect, disconnect };
}

export function Orb() {
  const { connect, disconnect, isConnected } = useOrb();
  return (
    <Button
      onPress={isConnected ? disconnect : connect}
      className={cn(
        "absolute left-3 top-10 z-20 h-12 w-12 rounded-full",
        isConnected ? "bg-primary" : "bg-muted-foreground",
      )}
    />
  );
}
