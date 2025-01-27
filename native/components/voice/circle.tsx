import { Canvas, Circle } from "@shopify/react-native-skia";
import React from "react";
import { useWindowDimensions } from "react-native";
import {
  ReduceMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

export const AudioCircle = ({
  speechProb = 0,
  height = 120,
  baseRadius = 40,
  maxRadius = 50,
  circleColor = "#00FF00",
  silence,
}: {
  speechProb?: number;
  height?: number;
  baseRadius?: number;
  maxRadius?: number;
  circleColor?: string;
  silence: boolean;
}) => {
  const { width } = useWindowDimensions();

  const normalizedRadius = baseRadius + speechProb * (maxRadius - baseRadius);

  const animatedOpacity = useSharedValue(0.5);
  animatedOpacity.value = withSpring(silence ? 0.5 : 1, {
    duration: 1000,
    dampingRatio: 0.5,
    stiffness: 100,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 2,
    reduceMotion: ReduceMotion.System,
  });

  const animatedRadius = useSharedValue(baseRadius);
  animatedRadius.value = withSpring(normalizedRadius, {
    duration: 1500,
    dampingRatio: 0.5,
    stiffness: 100,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 2,
    reduceMotion: ReduceMotion.System,
  });

  return (
    <>
      <Canvas style={{ width, height }}>
        <Circle
          opacity={animatedOpacity}
          cx={width / 2}
          cy={height / 2}
          r={animatedRadius}
          color={circleColor}
        />
      </Canvas>
    </>
  );
};
