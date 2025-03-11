import { useRestoreState } from "@/hooks/useRestoreState";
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
  useEffect,
} from "react";
import { DeviceEventEmitter, View } from "react-native";
import { TouchableOpacity } from "react-native-gesture-handler";
import InCallManager from "react-native-incall-manager";
import {
  mediaDevices,
  MediaStream,
  RTCPeerConnection,
} from "react-native-webrtc";
import ReactNativeWidgetExtension from "react-native-widget-extension";
import { Button } from "../ui/button";
import { Text } from "../ui/text";
import { OrbAnimation } from "../voice/orb-animation";

// adding listeners to silence debuging errors. well, maybe it will be usefull some time later too?
DeviceEventEmitter.addListener("Proximity", function (...args) {
  console.log("Proximity", args);
});
DeviceEventEmitter.addListener("WiredHeadset", function (...args) {
  console.log("WiredHeadset", args);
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
  const [isConnected, setIsConnected] = useRestoreState("isConnected", false);
  const [isConnecting, setIsConnecting] = useRestoreState(
    "isConnecting",
    false,
  );

  const [isMuted, setIsMuted] = useRestoreState("isMuted", false);
  const [isSpeaker, setIsSpeaker] = useRestoreState("isSpeaker", true);
  const [onlyListen, setOnlyListen] = useRestoreState("onlyListen", false);

  const [peerConnection, setPeerConnection] =
    useRestoreState<RTCPeerConnection | null>("peerConnection", null);
  const [datachannel, setDatachannel] = useRestoreState<RTCDataChannel | null>(
    "datachannel",
    null,
  );

  const session = getSession();

  const connect = useCallback(async () => {
    if (isConnecting || isConnected || peerConnection) {
      return;
    }

    setIsConnecting(true);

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
        ReactNativeWidgetExtension.startActivity("orbin...", true, true);
      });
      datachannel.addEventListener("close", (event) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setIsConnected(false);
        setDatachannel(null);
        ReactNativeWidgetExtension.endActivity();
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
      setOnlyListen(false);
    }
    ReactNativeWidgetExtension.endActivity();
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
        console.log(`audio sender track enabled=${track.enabled}`);
      });
      ReactNativeWidgetExtension.updateActivity(!shouldMute, !onlyListen);
    }
  }, [isConnected, isMuted, onlyListen]);

  const toggleSpeaker = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (isConnected) {
      const shouldSpeak = !isSpeaker;
      // toggling speaker will toggke between speaker and earpiece, keeping it here, might be useful
      // InCallManager.setForceSpeakerphoneOn(shouldSpeak);
      peerConnection?.getReceivers().forEach((receiver) => {
        const track = receiver.track;
        if (!track) return;
        track.enabled = shouldSpeak;
        console.log(`audio receiver track enabled=${track.enabled}`);
      });
      setIsSpeaker(shouldSpeak);
      ReactNativeWidgetExtension.updateActivity(!isMuted, shouldSpeak);
    }
  }, [isConnected, isSpeaker, datachannel]);

  const toggleOnlyListen = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (isConnected) {
      const shouldOnlyListen = !onlyListen;
      sendMessage("change-settings", { onlyListen: shouldOnlyListen });
      setOnlyListen(shouldOnlyListen);
      ReactNativeWidgetExtension.updateActivity(!isMuted, !shouldOnlyListen);
    }
  }, [isConnected, isMuted, onlyListen, datachannel]);

  useEffect(() => {
    const micListener = ReactNativeWidgetExtension.addListener(
      "ToggleMic",
      toggleMic,
    );
    const speakerListener = ReactNativeWidgetExtension.addListener(
      "ToggleSpeaker",
      toggleSpeaker,
    );
    return () => {
      micListener.remove();
      speakerListener.remove();
    };
  }, [isMuted, onlyListen, toggleMic, toggleSpeaker]);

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
  const { connect, disconnect, isConnected, isConnecting } = useOrb();

  return (
    <View className={cn("h-16 w-16 overflow-hidden rounded-full")}>
      <TouchableOpacity
        onPress={isConnected ? disconnect : connect}
        disabled={isConnecting}
      >
        <OrbAnimation status={isConnected ? "play" : "idle"} />
      </TouchableOpacity>
    </View>
  );
}

export function OrbControls() {
  const {
    isConnected,
    toggleMic,
    isConnecting,
    toggleSpeaker,
    isMuted,
    isSpeaker,
  } = useOrb();

  if (!isConnected) return null;

  if (isConnecting) {
    return (
      <Text className="text-muted-foreground flex-row justify-center py-2 text-center text-xl">
        connecting...
      </Text>
    );
  }

  return (
    <View className="absolute bottom-20 left-0 right-0 z-10">
      <View className="flex-row items-center justify-center gap-4 bg-transparent">
        <Button
          onPress={toggleMic}
          className="bg-card h-16 w-16 rounded-full"
          variant="ghost"
          size="icon"
        >
          {isMuted ? (
            <MicOff className="text-destructive" size={26} />
          ) : (
            <Mic className="stroke-primary" size={26} />
          )}
        </Button>
        <Button
          onPress={toggleSpeaker}
          className="bg-card h-16 w-16 rounded-full"
          variant="ghost"
          size="icon"
        >
          {isSpeaker ? (
            <Volume2 className="stroke-primary" size={26} />
          ) : (
            <VolumeOff className="text-destructive" size={26} />
          )}
        </Button>
      </View>
    </View>
  );
}
