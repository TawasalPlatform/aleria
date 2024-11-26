import { float32ToWav, saveWavToFile } from "@/components/voice/utils";
import { urls } from "@/lib/env";
import { Audio } from "expo-av";
import { useFocusEffect } from "expo-router";
import React, {
  FC,
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

interface TTS {
  socket: WebSocket | undefined;
  isConnected: boolean;
}

export const TextToSpeechContext = createContext<TTS>({
  socket: undefined,
  isConnected: false,
});

const TextToSpeechProvider: FC<PropsWithChildren> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState<WebSocket>();
  const [promises, setPromises] = useState<Audio.Sound[]>([]);
  const [current, setCurrent] = useState(0);

  const subscribe = useCallback(() => {
    const url = urls().tts;

    const socket = new WebSocket(`${url}/audio`);

    socket.onopen = () => {
      console.log(url + " TTS socket connected");
      setSocket(socket);
      setIsConnected(true);
    };

    socket.onmessage = async (event) => {
      const float32Array = new Float32Array(event.data);
      const wav = float32ToWav(float32Array);
      const path = await saveWavToFile(wav);
      const { sound } = await Audio.Sound.createAsync({ uri: path });

      setPromises((oldPromises) => [...oldPromises, sound]);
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

        const sound = promises[i];
        await sound.playAsync();

        await new Promise<void>((resolve) => {
          sound.setOnPlaybackStatusUpdate((playbackStatus) => {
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
  }, [promises, current]);

  return (
    <TextToSpeechContext.Provider value={{ socket, isConnected }}>
      {children}
    </TextToSpeechContext.Provider>
  );
};

export const useSay = () => {
  const { socket } = useContext(TextToSpeechContext);

  const send = (text: string) => {
    console.log("sending to TTS ", { text, socket });
    socket?.send(JSON.stringify({ text, voice: "female-01" }));
  };

  return send;
};

export const useTextToSpeech = () => useContext(TextToSpeechContext);

export default TextToSpeechProvider;
