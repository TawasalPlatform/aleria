import { check } from "k6";
import http from "k6/http";

const rps = 9000;

export const options = {
  scenarios: {
    constant_request_rate: {
      executor: "constant-arrival-rate",
      rate: rps,
      timeUnit: "1s", //
      duration: "1s",
      preAllocatedVUs: 100, // how large the initial pool of VUs would be
      maxVUs: 1000, // if the preAllocatedVUs are not enough, we can initialize more
    },
  },
};

export default function test() {
  const url = `http://localhost:4442`;
  const res = http.get(url);

  console.log({ url });

  check(res, {
    "has status 200": (r) => r.status === 200,
    url: (r) => r.url === url,
  });
}
