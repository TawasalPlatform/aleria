import { float32ToWav, saveWavToFile } from "@/components/voice/utils";
import { urls } from "@/lib/env";
import { useSettings } from "@/lib/settings-provider";
import { Audio } from "expo-av";
import { useFocusEffect } from "expo-router";
import React, {
  Dispatch,
  FC,
  MutableRefObject,
  PropsWithChildren,
  SetStateAction,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

interface TTS {
  socket: WebSocket | undefined;
  isConnected: boolean;
  lastMessageId: MutableRefObject<string | null>;
  interrupted: MutableRefObject<boolean>;
  setStop: Dispatch<SetStateAction<boolean>>;
}

export const TextToSpeechContext = createContext<TTS>({} as TTS);

const TextToSpeechProvider: FC<PropsWithChildren> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState<WebSocket>();
  const [promises, setPromises] = useState<
    { sound: Audio.Sound; id: string }[]
  >([]);
  const [current, setCurrent] = useState(0);
  const [shouldStop, setStop] = useState<boolean>(false);

  let playingMessageId = useRef<string>("");
  let lastMessageId = useRef<string | null>(null);
  let interrupted = useRef<boolean>(false);

  const subscribe = useCallback(() => {
    function connect() {
      const url = urls().tts;

      const socket = new WebSocket(`${url}/audio_json`);

      socket.onopen = () => {
        console.log(url + " TTS socket connected");
        setSocket(socket);
        setIsConnected(true);
      };

      socket.onmessage = async (event) => {
        if (typeof event.data === "string") {
          const json = JSON.parse(event.data);
          if (
            (!json?.error && json?.messageId !== playingMessageId.current) ||
            interrupted.current
          ) {
            setStop(true);
            setPromises([]);
            setCurrent(0);
            playingMessageId.current = json?.messageId;
            setStop(false);
          }
        } else if (typeof event.data === "object") {
          if (lastMessageId.current === playingMessageId.current) {
            const float32Array = new Float32Array(event.data);
            const wav = float32ToWav(float32Array);
            const path = await saveWavToFile(wav);

            await Audio.setAudioModeAsync({
              playsInSilentModeIOS: true,
              staysActiveInBackground: true,
            });
            const { sound } = await Audio.Sound.createAsync({ uri: path });

            setPromises((oldPromises) => [
              ...oldPromises,
              { sound, id: playingMessageId.current },
            ]);
          }
        }
      };

      socket.onclose = () => {
        setIsConnected(false);
        console.log(url + " TTS socket disconnected");
        setTimeout(function () {
          connect();
        }, 700);
      };
      return socket;
    }

    const socket = connect();

    return () => {
      socket.close();
      socket.onclose = null;
      socket.onopen = null;
      socket.onmessage = null;
    };
  }, []);

  useFocusEffect(subscribe);

  useEffect(() => {
    let isCancelled = false;

    async function playSounds() {
      for (let i = current; i < promises.length; i++) {
        if (isCancelled) return;

        const queuedSound = promises[i];

        if (
          (shouldStop || interrupted.current) &&
          queuedSound &&
          queuedSound?.sound
        ) {
          await queuedSound.sound.unloadAsync();
        }
        if (queuedSound && queuedSound?.sound) {
          const status = await queuedSound?.sound?.getStatusAsync();
          if (status.isLoaded) {
            await queuedSound.sound.playAsync();
          }
        }

        await new Promise<void>((resolve) => {
          queuedSound.sound.setOnPlaybackStatusUpdate((playbackStatus) => {
            if ("error" in playbackStatus) {
              console.log("playback error");
              return;
            } else if (
              "didJustFinish" in playbackStatus &&
              playbackStatus.didJustFinish
            ) {
              setCurrent(i + 1);
              resolve();
            }
          });
        });
      }
    }

    if (!interrupted.current) {
      playSounds();
    }
    return () => {
      isCancelled = true;
    };
  }, [promises, current, socket, shouldStop, interrupted]);

  useEffect(() => {
    if (shouldStop) {
      setPromises([]);
      setCurrent(0);
    }
  }, [shouldStop]);

  return (
    <TextToSpeechContext.Provider
      value={{ socket, lastMessageId, isConnected, interrupted, setStop }}
    >
      {children}
    </TextToSpeechContext.Provider>
  );
};

export const useSay = (messageId: string) => {
  const { socket } = useContext(TextToSpeechContext);
  const settings = useSettings();

  const send = (text: string) => {
    console.log("sending to TTS ", text);
    socket?.send(
      JSON.stringify({ text, voice: `${settings.voiceType}-01`, messageId }),
    );
  };

  return send;
};

export const useTextToSpeech = () => useContext(TextToSpeechContext);

export default TextToSpeechProvider;
