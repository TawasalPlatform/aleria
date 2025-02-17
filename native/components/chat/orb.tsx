import { urls } from "@/lib/env";
import { Mic, MicOff, Volume2, VolumeOff } from "@/lib/icons";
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
import { NativeModules, View } from "react-native";
import { TouchableOpacity } from "react-native-gesture-handler";
import InCallManager from "react-native-incall-manager";
import {
  mediaDevices,
  MediaStream,
  RTCPeerConnection,
} from "react-native-webrtc";
import { OrbAnimation } from "../voice/orb-animation";

// adding listeners to silence debuging errors. well, maybe it will be usefull some time later too?
NativeModules.InCallManager.addListener("Proximity", (...data: any[]) => {
  console.log("Proximity", data);
});
NativeModules.InCallManager.addListener("WiredHeadset", (...data: any[]) => {
  console.log("WiredHeadset", data);
});

type RTCDataChannel = ReturnType<RTCPeerConnection["createDataChannel"]>;

const OrbContext = React.createContext<{
  isConnected: boolean;
  isConnecting: boolean;
  isMuted: boolean;
  isSpeaker: boolean;
  connect?: () => void;
  disconnect?: () => void;
  toggleMic?: () => void;
  toggleSpeaker?: () => void;
  toggleOnlyListen?: () => void;
  onlyListen: boolean;
}>({
  isConnected: false,
  isConnecting: false,
  isMuted: false,
  isSpeaker: true,
  onlyListen: false,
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
  const [onlyListen, setOnlyListen] = useState(false);

  const [datachannel, setDatachannel] = useState<RTCDataChannel>();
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

      const datachannel = pc.createDataChannel("data", {
        id: 0,
        negotiated: true,
        ordered: true,
        maxRetransmits: 3,
      });

      datachannel.addEventListener("open", (event) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setIsConnected(true);
        setDatachannel(datachannel);
      });
      datachannel.addEventListener("close", (event) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setIsConnected(false);
        setDatachannel(undefined);
      });
      datachannel.addEventListener("closing", (event) => {
        setIsConnected(false);
      });
      datachannel.addEventListener("message", (message) => {
        console.log("message received", message);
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

  const sendMessage = async (event: string, payload?: object) => {
    datachannel?.send(JSON.stringify({ event, payload }));
  };

  const disconnect = useCallback(async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (peerConnection) {
      peerConnection.getSenders().forEach((sender) => sender.track?.stop());
      peerConnection.close();
      setPeerConnection(null);
      setIsConnected(false);
      setIsMuted(false);
      setIsSpeaker(true);
      setOnlyListen(true);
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
      const shouldSpeak = !isSpeaker;
      InCallManager.setForceSpeakerphoneOn(shouldSpeak);
      setIsSpeaker(shouldSpeak);
    }
  }, [isConnected, isSpeaker, datachannel]);

  const toggleOnlyListen = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (isConnected) {
      const shouldOnlyListen = !onlyListen;
      sendMessage("change-settings", { onlyListen: shouldOnlyListen });
      setOnlyListen(shouldOnlyListen);
    }
  }, [isConnected, onlyListen, datachannel]);

  return (
    <OrbContext.Provider
      value={{
        isConnected,
        isConnecting,
        connect,
        disconnect,
        toggleMic,
        toggleSpeaker,
        toggleOnlyListen,
        isMuted,
        isSpeaker,
        onlyListen,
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
    toggleOnlyListen,
    isMuted,
    isSpeaker,
    onlyListen,
  } = useOrb();

  return (
    <View className="flex-row items-center">
      {isConnected && (
        <View className="mr-8 flex-row gap-6">
          <TouchableOpacity onPress={toggleMic}>
            {isMuted ? (
              <MicOff className="text-destructive" />
            ) : (
              <Mic className="stroke-primary" />
            )}
          </TouchableOpacity>
          {/* <TouchableOpacity onPress={toggleSpeaker}>
            <Volume2
              className={cn(
                isSpeaker ? "stroke-primary" : "stroke-muted-foreground",
              )}
            />
          </TouchableOpacity> */}
          <TouchableOpacity onPress={toggleOnlyListen}>
            {onlyListen ? (
              <VolumeOff className="text-destructive" />
            ) : (
              <Volume2 className="stroke-primary" />
            )}
          </TouchableOpacity>
        </View>
      )}
      <View className={cn("h-16 w-16 overflow-hidden rounded-full")}>
        <TouchableOpacity
          onPress={isConnected ? disconnect : connect}
          disabled={isConnecting}
        >
          {/* <SimpleLottieAnimation status={isConnected ? "play" : "idle"} /> */}
          <OrbAnimation status={isConnected ? "play" : "idle"} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// dont remove cause we need it to compare with the lottie sometimes
const SimpleLottieAnimation = (props: { status: "play" | "idle" }) => {
  return (
    <View
      className={cn(
        "h-full w-full rounded-full",
        props.status === "play" ? "bg-primary" : "bg-foreground/50",
      )}
    />
  );
};
