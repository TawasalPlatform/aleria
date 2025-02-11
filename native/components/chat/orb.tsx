import { urls } from "@/lib/env";
import { Mic, MicOff, Volume2 } from "@/lib/icons";
import { getSession } from "@/lib/session";
import { cn } from "@/lib/utils";
import { Audio } from "expo-av";
import * as Haptics from "expo-haptics";
import React, {
  PropsWithChildren,
  useCallback,
  useContext,
  useState,
} from "react";
import { View } from "react-native";
import { TouchableOpacity } from "react-native-gesture-handler";
import InCallManager from "react-native-incall-manager";
import {
  mediaDevices,
  MediaStream,
  RTCPeerConnection,
} from "react-native-webrtc";
import { OrbAnimation } from "../voice/orb-animation";

const OrbContext = React.createContext<{
  isConnected: boolean;
  isConnecting: boolean;
  isMuted: boolean;
  isSpeaker: boolean;
  connect?: () => void;
  disconnect?: () => void;
  toggleMic?: () => void;
  toggleSpeaker?: () => void;
}>({
  isConnected: false,
  isConnecting: false,
  isMuted: false,
  isSpeaker: true,
});

export function OrbProvider({ children }: PropsWithChildren) {
  const stunAddr =
    process.env.EXPO_PUBLIC_STUN_ADDRESS || "stun:stun.l.google.com:19302";
  const turnAddr = process.env.EXPO_PUBLIC_TURN_ADDRESS;
  const turnUsername = process.env.EXPO_PUBLIC_TURN_USERNAME;
  const turnPassword = process.env.EXPO_PUBLIC_TURN_PASSWORD;

  const [permissionResponse, requestPermission] = Audio.usePermissions();
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(true);

  const [peerConnection, setPeerConnection] =
    useState<RTCPeerConnection | null>(null);

  const session = getSession();

  const connect = useCallback(async () => {
    if (isConnecting || isConnected || peerConnection) {
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    InCallManager.start();
    InCallManager?.setForceSpeakerphoneOn(true);

    const peerConstraints = {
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

    let stream: MediaStream;
    let mediaConstraints = {
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    };

    try {
      setIsConnecting(true);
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
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setIsConnected(true);
      });
      datachannel.addEventListener("close", (event) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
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
        setPeerConnection(pc);
      } catch (err) {
        console.log(err, `${urls().orb}/connect`);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setIsConnecting(false);
    }
  }, [
    permissionResponse,
    requestPermission,
    session,
    isConnecting,
    isConnected,
  ]);

  const disconnect = useCallback(async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (peerConnection) {
      peerConnection.getSenders().forEach((sender) => sender.track?.stop());
      peerConnection.close();
      setPeerConnection(null);
      setIsConnected(false);
      setIsMuted(false);
      setIsSpeaker(true);
    }
  }, [peerConnection]);

  const toggleMic = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (isConnected) {
      const shouldMute = !isMuted;
      setIsMuted(shouldMute);
      InCallManager.setMicrophoneMute(shouldMute);
      peerConnection?.getSenders().forEach((sender) => {
        const track = sender.track;
        if (!track) return;
        track.enabled = !shouldMute;
        console.log(`audio track enabled=${track.enabled}`);
      });
    }
  }, [isConnected, isMuted]);

  const toggleSpeaker = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (isConnected) {
      InCallManager.setForceSpeakerphoneOn(!isSpeaker);
      setIsSpeaker(!isSpeaker);
    }
  }, [isConnected, isSpeaker]);

  return (
    <OrbContext.Provider
      value={{
        isConnected,
        isConnecting,
        connect,
        disconnect,
        toggleMic,
        toggleSpeaker,
        isMuted,
        isSpeaker,
      }}
    >
      {children}
    </OrbContext.Provider>
  );
}

export function useOrb(props?: { chatId?: string }) {
  const orbContext = useContext(OrbContext);

  return orbContext;
}

export function Orb() {
  const {
    connect,
    disconnect,
    isConnected,
    isConnecting,
    toggleMic,
    toggleSpeaker,
    isMuted,
    isSpeaker,
  } = useOrb();

  return (
    <View className="flex-row items-center">
      {isConnected && (
        <View className="mr-8 flex-row gap-6">
          <TouchableOpacity onPress={toggleMic}>
            {isMuted ? (
              <MicOff className={"text-destructive"} />
            ) : (
              <Mic className={"stroke-primary"} />
            )}
          </TouchableOpacity>
          <TouchableOpacity onPress={toggleSpeaker}>
            <Volume2
              className={cn(
                isSpeaker ? "stroke-primary" : "stroke-muted-foreground",
              )}
            />
          </TouchableOpacity>
        </View>
      )}
      <View className={cn("h-16 w-16 overflow-hidden rounded-full")}>
        <TouchableOpacity
          onPress={isConnected ? disconnect : connect}
          disabled={isConnecting}
        >
          <OrbAnimation status={isConnected ? "play" : "idle"} />
        </TouchableOpacity>
      </View>
    </View>
  );
}
