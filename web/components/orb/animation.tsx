"use-client";
import type { AnimationItem, AnimationSegment } from "lottie-web";
import { useEffect, useRef } from "react";
import fullOrb from "./lottie.json";

const totalLengthInSeconds = 40.5;
const totalLengthInSegments = 1150; // even tho its 1213
const playingWindowInSeconds = 10.5;
const playingWindowInSegments = [0, 318] as AnimationSegment; //totalLengthInSegments * (playingWindowInSeconds / totalLengthInSeconds);
const idleWindowInSegments = [450, 750] as AnimationSegment;

export const OrbAnimation = (props: {
  status: "play" | "idle";
  isDragging: boolean;
}) => {
  const ref = useRef<AnimationItem>();

  function animate() {
    const l = ref.current;

    // no lottie no animotie
    if (!l) return;
    // dont animate if its initial render
    if (!l.currentFrame) return;

    // removing all previous animation listeners
    l.removeEventListener("loopComplete");

    console.log("animating orb to", props.status);
    if (props.status === "idle") {
      // playing from current frame to idle start
      l.playSegments([l.currentFrame, idleWindowInSegments[0]], true);
      l.addEventListener("loopComplete", () => {
        // after reaching idle start, looping idle
        l.playSegments(idleWindowInSegments, true);
        l.removeEventListener("loopComplete");
      });
    } else {
      // playing from current frame to end of the video
      // however current frame is relative to idle window, so we need to add idle start offset
      l.playSegments(
        [idleWindowInSegments[0] + l.currentFrame, totalLengthInSegments],
        true,
      );
      l.addEventListener("loopComplete", () => {
        // after reaching end of the video, looping play window
        l.playSegments(playingWindowInSegments, true);
        l.removeEventListener("loopComplete");
      });
    }
  }

  useEffect(() => {
    async function startLottie() {
      const Lottie = (await import("lottie-web")).default;
      const l = Lottie.loadAnimation({
        container: document.getElementById(
          "lottie-card-section-1",
        ) as HTMLElement,
        autoplay: true,
        loop: true,
        renderer: "svg",
        animationData: fullOrb,
        initialSegment: idleWindowInSegments,
        rendererSettings: {},
      });

      ref.current = l;
      l.setSpeed(5);
    }
    startLottie();
    return () => {
      ref.current?.destroy();
      ref.current = undefined;
    };
  }, [props.isDragging]);

  useEffect(() => {
    animate();
  }, [props.status, ref.current]);

  return (
    <div>
      <div
        className="pointer-events-none relative z-50 select-none overflow-hidden rounded-full"
        id="lottie-card-section-1"
      />
    </div>
  );
};
