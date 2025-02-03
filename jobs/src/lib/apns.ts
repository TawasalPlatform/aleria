import apn from "apn";

let apnProvider: apn.Provider | undefined = undefined;

type Result = {
  sent: { device: string }[];
  failed: {
    device: string;
    status?: string;
    response?: {
      reason: string;
      timestamp?: string;
    };
  }[];
};
export function sendPush(
  deviceToken: string | string[],
  title: string | null | undefined,
  message: string,
  payload: any = undefined,
): Promise<Result> {
  if (apnProvider === undefined) {
    apnProvider = new apn.Provider({
      token: {
        key: "./AuthKey.p8",
        keyId: process.env.APNS_KEY_ID!,
        teamId: process.env.APNS_TEAM_ID!,
      },
      production: process.env.APNS_PRODUCTION === "true",
    });
  }

  const n = new apn.Notification();

  // n.expiry = Math.floor(Date.now() / 1000) + 3600;
  n.badge = 0;
  n.sound = "ping.aiff";
  n.alert = { title: title || undefined, body: message };
  n.payload = payload;
  n.topic = process.env.APNS_TOPIC!;
  n.mutableContent = true;
  n.contentAvailable = true;

  return apnProvider.send(n, deviceToken);
}
