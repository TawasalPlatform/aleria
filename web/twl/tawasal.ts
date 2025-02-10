"use client";

import { callSuperApp, withCallback } from "@tawasal/web";
import { Callback, Method, ValueOrError } from "@tawasal/web/dist/types";

interface Settings {
  discoverAsStartScreen: boolean;
}

export function updateSettings(
  settings: Settings,
  reason: string,
  callback: Callback<ValueOrError<string>>,
) {
  withCallback(<Method>"updateSettings", callback, { reason, ...settings });
}

export function track(event: string, parameters: object) {
  callSuperApp(<Method>"track", { event, parameters });
}
