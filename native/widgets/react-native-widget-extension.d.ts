import { EventSubscription } from "expo-modules-core";

declare module "react-native-widget-extension" {
  export function areActivitiesEnabled(): boolean;
  export function startActivity(
    message: string,
    mic: boolean,
    speaker: boolean,
  ): void;
  export function updateActivity(mic: boolean, speaker: boolean): void;
  export function endActivity(): void;
  export function addListener(
    eventName: "ToggleMic" | "ToggleSpeaker",
    listener: () => void,
  ): EventSubscription;
  export function removeListener(subcription: EventSubscription): void;
}
