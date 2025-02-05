import dotenv from "dotenv";
import fs from "fs";

dotenv.config({ path: "../.env" });

if (process.argv.length != 3) {
  console.error(
    "You probably forgot to add a token. Usage is: \n   npm run test:push {your_token}\nPlease try again",
  );
  process.exit();
}

const deviceToken = process.argv[process.argv.length - 1];

if (deviceToken.length != 160) {
  console.error(
    `Your token seems to be invalid, it should be 160 characters. Your token is ${deviceToken.length}`,
  );
  process.exit();
}

const envKeys = [
  "APNS_KEY_ID",
  "APNS_TEAM_ID",
  "APNS_TOPIC",
  "APNS_PRODUCTION",
];
if (
  envKeys
    .map((k) => {
      console.log(k + " " + process.env[k]);
      return k;
    })
    .filter((key) => !process.env[key])
    .map((k) => {
      console.error(
        `You didnt provide ${k} in .env file, add it and try again`,
      );
      return true;
    })
    .some((k) => k)
) {
  process.exit();
}

if (!fs.existsSync("./AuthKey.p8")) {
  console.error(
    `You didnt provide certificate, it should be at jobs/AuthKey.p8`,
  );
  process.exit();
}

console.log(`Sending test push to ${deviceToken}`);

const { sendPush } = require("../src/lib/apns");

sendPush(deviceToken, "aleria app title", "Wake up babe! It's me, Aleria!")
  .then((result: { sent: object; failed: object }) => {
    console.log(`Push sent`, result.sent, result.failed);
    return result;
  })
  .catch((e: any) => console.error(`push error ${e}`))
  .finally(() => process.exit());
