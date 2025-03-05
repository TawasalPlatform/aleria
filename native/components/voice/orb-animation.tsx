import LottieView from "lottie-react-native";
import React, { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";

const AnimatedLottieView = Animated.createAnimatedComponent(LottieView);
export const OrbAnimation = (props: { status: "play" | "idle" }) => {
  const animationProgress = useRef(new Animated.Value(0.5));

  useEffect(() => {
    animationProgress.current.addListener(({ value }) => {});

    if (props.status === "idle") {
      const loopIDLE = () => {
        Animated.timing(animationProgress.current, {
          toValue: 0.75,
          duration: 2500,
          easing: Easing.linear,
          useNativeDriver: true,
        }).start((r) => {
          if (!r.finished) {
            console.log("aborted idle");
            return;
          }
          animationProgress.current.setValue(0.5);
          loopIDLE();
        });
      };
      loopIDLE();
      return () => {
        animationProgress.current?.stopAnimation();
        animationProgress.current?.removeAllListeners();
      };
    }
    if (props.status === "play") {
      const loopPlay = () => {
        Animated.timing(animationProgress.current, {
          toValue: 0,
          duration: 2500,
          easing: Easing.linear,
          useNativeDriver: true,
        }).start((r) => {
          if (!r.finished) {
            console.log("aborted play");
            return;
          }
          animationProgress.current.setValue(10.5 / 40.5);
          loopPlay();
        });
      };
      loopPlay();
      return () => {
        animationProgress.current?.stopAnimation();
        animationProgress.current?.removeAllListeners();
      };
    }
  }, [props.status]);

  return (
    <AnimatedLottieView
      source={require("@/assets/orb-full.json")}
      progress={animationProgress.current}
      style={{
        width: "100%",
        height: "100%",
      }}
    />
  );
};
