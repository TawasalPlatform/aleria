import { float32ToWav, saveWavToFile } from "@/components/voice/utils";
import { urls } from "@/lib/env";
import { Audio } from "expo-av";
import { useFocusEffect } from "expo-router";
import React, {
  FC,
  MutableRefObject,
  PropsWithChildren,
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
  lastStreamedMessage: MutableRefObject<string | null>;
}

export const TextToSpeechContext = createContext<TTS>({} as TTS);

const TextToSpeechProvider: FC<PropsWithChildren> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState<WebSocket>();
  const [promises, setPromises] = useState<
    { sound: Audio.Sound; id: string }[]
  >([]);
  const [current, setCurrent] = useState(0);
  let playingMessageId = useRef<string>("");
  let lastStreamedMessage = useRef<string | null>(null);

  useEffect(() => {
    setPromises([]);
    setCurrent(0);
  }, [lastStreamedMessage]);

  const subscribe = useCallback(() => {
    const url = urls().tts;

    const socket = new WebSocket(`${url}/audio_json`);

    socket.onopen = () => {
      console.log(url + " TTS socket connected");
      setSocket(socket);
      setIsConnected(true);
    };

    socket.onmessage = async (event) => {
      if (typeof event.data === "string") {
        const { messageId } = JSON.parse(event.data);
        playingMessageId.current = messageId;
      } else if (typeof event.data === "object") {
        console.log(
          "id of last message sent to back: ",
          lastStreamedMessage.current,
        );
        console.log("id from back: ", playingMessageId.current);
        if (lastStreamedMessage.current === playingMessageId.current) {
          const float32Array = new Float32Array(event.data);
          const wav = float32ToWav(float32Array);
          const path = await saveWavToFile(wav);
          const { sound } = await Audio.Sound.createAsync({ uri: path });
          setPromises((oldPromises) => [
            ...oldPromises,
            { sound, id: playingMessageId.current },
          ]);
        }
        if (lastStreamedMessage.current !== playingMessageId.current) {
          const filteredSounds = promises.filter(
            (promise) => promise.id === playingMessageId.current,
          );
          setPromises(filteredSounds);
        }
      }
    };

    socket.onclose = () => {
      setIsConnected(false);
      console.log(url + " TTS socket disconnected");
    };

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
        await queuedSound.sound.playAsync();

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

    playSounds();

    return () => {
      isCancelled = true;
    };
  }, [promises, current, socket]);

  return (
    <TextToSpeechContext.Provider
      value={{ socket, lastStreamedMessage, isConnected }}
    >
      {children}
    </TextToSpeechContext.Provider>
  );
};

export const useSay = (messageId: string) => {
  const { socket } = useContext(TextToSpeechContext);
  const send = (text: string) => {
    console.log("sending to TTS ", text);
    socket?.send(JSON.stringify({ text, voice: "female-01", messageId }));
  };

  return send;
};

export const useTextToSpeech = () => useContext(TextToSpeechContext);

export default TextToSpeechProvider;
