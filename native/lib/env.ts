import * as SecureStore from "expo-secure-store";
import DeviceInfo from "react-native-device-info";
import { MMKV } from "react-native-mmkv";

type Env = "prod" | "stage";

export const storage = new MMKV({
  id: "env",
});

export const getEnvironment = (): Env => {
  return (
    (SecureStore.getItem("env", {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
    }) as Env) || "prod"
  );
};

export const toggleEnvironment = () => {
  const target = getEnvironment() === "prod" ? "stage" : "prod";
  SecureStore.setItem("env", target, {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
  });
  console.log(`Changing environment to ${target}`);
  return target;
};

export const urls = () => {
  const prod = getEnvironment() === "prod";
  const stored = JSON.parse(storage.getString("urls") ?? "{}");

  return {
    www: prod
      ? process.env.EXPO_PUBLIC_URL!
      : process.env.EXPO_PUBLIC_STAGE_URL!,
    ws:
      stored.ws ||
      (prod
        ? process.env.EXPO_PUBLIC_WS_URL!
        : process.env.EXPO_PUBLIC_STAGE_WS_URL!),
    api:
      stored.api ||
      (prod
        ? process.env.EXPO_PUBLIC_API_URL!
        : process.env.EXPO_PUBLIC_STAGE_API_URL!),
    upload:
      stored.upload ||
      (prod
        ? process.env.EXPO_PUBLIC_UPLOAD_URL!
        : process.env.EXPO_PUBLIC_STAGE_UPLOAD_URL!),
    jobs:
      stored.jobs ||
      (prod
        ? process.env.EXPO_PUBLIC_JOBS_URL!
        : process.env.EXPO_PUBLIC_STAGE_JOBS_URL!),
    tts: prod
      ? process.env.EXPO_PUBLIC_TTS_URL!
      : process.env.EXPO_PUBLIC_STAGE_TTS_URL!,
    stt: prod
      ? process.env.EXPO_PUBLIC_STT_URL!
      : process.env.EXPO_PUBLIC_STAGE_STT_URL!,
    orb:
      stored.orb ||
      (prod
        ? process.env.EXPO_PUBLIC_ORB_URL!
        : process.env.EXPO_PUBLIC_STAGE_ORB_URL!),
    setup: (urls: {
      ws: string;
      api: string;
      upload: string;
      jobs: string;
      orb: string;
    }) => {
      storage.set("urls", JSON.stringify(urls));
    },
    reset: () => {
      storage.delete("urls");
    },
  };
};

export const isEmulator = () => DeviceInfo.isEmulatorSync();

export const isDev = () => {
  return __DEV__;
};

export const isTestFlight = () =>
  DeviceInfo.getInstallerPackageNameSync() === "TestFlight";

export const isFirebaseDistribution = () =>
  DeviceInfo.getInstallerPackageNameSync() ===
  "com.google.android.packageinstaller";

export const isTestBuild = () => {
  return isTestFlight() || isFirebaseDistribution();
};

export const isAppStore = () => {
  try {
    return DeviceInfo.getInstallerPackageNameSync() === "AppStore";
  } catch (e) {
    return false;
  }
};

export const isGooglePlay = () => {
  try {
    return DeviceInfo.getInstallerPackageNameSync() === "com.android.vending";
  } catch (e) {
    return false;
  }
};

export const isReleaseBuild = () => {
  return isAppStore() || isGooglePlay() || (!isTestBuild() && !isDev());
};
