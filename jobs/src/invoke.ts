import {
  datalakeRefreshConnection,
  ingestCsv,
  ping,
  sendPushToChat,
  sendPushToUser,
  summarizeLoadUrl,
  transcriptAudio,
} from "@aleria/jobs/src/jobs";

const jobs = {
  transcriptAudio,
  summarizeLoadUrl,
  ping,
  datalakeRefreshConnection,
  sendPushToChat,
  sendPushToUser,
  ingestCsv,
};

type Jobs = typeof jobs;
export type JobInvokeMap = {
  [K in keyof Jobs]: Jobs[K] extends { invoke: infer F } ? F : never;
};
type JobName = keyof JobInvokeMap;

const callRoute = async (jobName: string, key1: any, key2: any) => {
  try {
    console.log(`Generic job ${jobName} requesting`);
    const apiURL =
      process.env.NEXT_PUBLIC_JOBS_API_URL ?? process.env.JOBS_API_URL;

    const cacheKey = typeof key1 === "string" ? key1 : undefined;
    const payload = typeof key1 === "string" ? key2 : key1;

    const response = await fetch(`${apiURL}/generic/${jobName}`, {
      method: "POST",
      body: JSON.stringify({ cacheKey, payload }),
      headers: {
        Accept: "application/json",
      },
    });

    const result = await response.json();

    console.log(`Generic job ${jobName} json`, { result });

    return result;
  } catch (err) {
    console.error(`Generic job ${jobName} failed`, err);
    throw err;
  }
};

const invoke: JobInvokeMap = Object.entries(jobs).reduce(
  (prev, [jobName, job]) => {
    prev[jobName as JobName] = async (key1, key2) => {
      return callRoute(jobName, key1, key2).then((r) => r.data);
    };
    return prev;
  },
  {} as JobInvokeMap,
);

export default invoke as JobInvokeMap;
export const invokableJobs = jobs;
