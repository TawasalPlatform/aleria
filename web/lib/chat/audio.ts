"use client";

import { useEffect, useState } from "react";

export const useAudioContext = () => {
  const [audioContext, setAudioContext] = useState<AudioContext>();

  useEffect(() => {
    setAudioContext(new AudioContext());
  }, []);

  return [audioContext as AudioContext];
};
