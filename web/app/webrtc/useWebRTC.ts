import { useCallback, useMemo, useRef, useState } from "react";

// type Logs = {
//   dataChannelLog: string[];
//   iceConnectionLog: string[];
//   iceGatheringLog: string[];
//   signalingLog: string[];
// };

type RTCMessageChunk = {
  token: string;
  role: "assistant" | "user";
  message_id: string;
  status: "typing" | "stopped";
  type: "chunk";
};

const useWebRTC = (
  conversationType: "llm" | "fake",
  onMessage: (message: RTCMessageChunk) => void,
  // onData: () => void,
) => {
  const config: RTCConfiguration = useMemo(() => {
    return {
      iceServers: [
        {
          urls: "turn:212.102.34.21:4080",
          username: "imooZ6zohk8ooLahsheh3adu",
          credential: "iu2Augh3cheingae5oeleith",
        },
        {
          urls: "turn:212.102.34.21:4080?transport=tcp",
          username: "imooZ6zohk8ooLahsheh3adu",
          credential: "iu2Augh3cheingae5oeleith",
        },
      ],
    };
  }, []);
  const [, setState] = useState<string>();
  // State for logs and peer connection
  const [logs, setLog] = useState<string[]>([]);
  const pushLog = (event: string, value: string) => {
    console.log(event, value);
    setLog((log) => [...log, `${event} - ${value}`]);
  };

  const [sdp, setSdp] = useState<string>();
  const pcRef = useRef<RTCPeerConnection>();
  const dcRef = useRef<RTCDataChannel>();
  const [useDataChannel] = useState(true);

  const sendMessage = useCallback((messageContent: string) => {
    const dc = dcRef.current;
    if (dc) {
      const message = JSON.stringify({
        content: messageContent,
      });
      dc.send(message);
      pushLog("dc.message sent", "> " + message);
    } else {
      pushLog("dc.message not sent", "no data channel");
    }
  }, []);

  const createPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection(config);
    pcRef.current = pc;

    // register some listeners to help debugging
    pc.onicecandidate = (evt) => {
      if (evt.candidate) {
        pushLog("pc.onicecandidate", evt.candidate.candidate);
      }
    };
    pc.onicecandidateerror = (evt) => {
      pushLog("pc.onicecandidateerror", evt.errorText);
    };
    pc.addEventListener(
      "icegatheringstatechange",
      () => {
        pushLog("pc.iceGatheringState", pc.iceGatheringState);
      },
      false,
    );
    pushLog("pc.iceGatheringState", pc.iceGatheringState);

    pc.addEventListener(
      "iceconnectionstatechange",
      () => {
        pushLog("pc.iceConnectionState", pc.iceConnectionState);
      },
      false,
    );
    pushLog("pc.iceConnectionState", pc.iceConnectionState);

    pc.addEventListener(
      "signalingstatechange",
      () => {
        pushLog("pc.signalingState", pc.signalingState);
      },
      false,
    );
    pushLog("pc.signalingState", pc.signalingState);

    // // connect audio / video
    // pc.addEventListener('track', (evt) => {
    //     if (evt.track.kind == 'video')
    //         document.getElementById('video').srcObject = evt.streams[0];
    //     else
    //         document.getElementById('audio').srcObject = evt.streams[0];
    // });

    return pc;
  }, [config]);

  const negotiate = useCallback(() => {
    const pc = pcRef.current;
    pushLog("negotiate", "start");
    return pc
      ?.createOffer()
      .then((offer) => {
        pushLog("negotiate", "offer created");
        return pc.setLocalDescription(offer);
      })
      .then(() => {
        // wait for ICE gathering to complete
        return new Promise<void>((resolve) => {
          if (pc.iceGatheringState === "complete") {
            pushLog("negotiate", "ice gathering immediate complete");
            resolve();
          } else {
            let timer: NodeJS.Timeout | undefined = undefined;
            const checkState = () => {
              clearTimeout(timer);
              // if (pc?.iceGatheringState === 'complete') {
              pc?.removeEventListener("icegatheringstatechange", checkState);
              pushLog("negotiate", "ice gathering complete");
              setTimeout(() => {
                resolve();
              }, 1000);
              // }
            };
            pushLog("negotiate", "wait for ice gathering complete");
            pc.addEventListener("icegatheringstatechange", checkState);
            timer = setTimeout(() => {
              // pushLog("negotiate", "timeout");
              // checkState();
              // pc.removeEventListener("icegatheringstatechange", checkState);
            }, 1000);
          }
        });
      })
      .then(() => {
        const offer = pc.localDescription;
        // let codec;

        // codec = document.getElementById('audio-codec').value;
        // if (codec !== 'default') {
        //     offer.sdp = sdpFilterCodec('audio', codec, offer.sdp);
        // }

        // codec = document.getElementById('video-codec').value;
        // if (codec !== 'default') {
        //     offer.sdp = sdpFilterCodec('video', codec, offer.sdp);
        // }

        // document.getElementById('offer-sdp').textContent = offer.sdp;
        pushLog("negotiate", "offer created");
        const url = `${process.env.NEXT_PUBLIC_API_URL}/offer`;
        return fetch(url, {
          body: JSON.stringify({
            sdp: offer?.sdp,
            type: offer?.type,
            conversation_type: conversationType,
            // video_transform: document.getElementById('video-transform').value
          }),
          headers: {
            "Content-Type": "application/json",
          },
          method: "POST",
        });
      })
      .then((response) => {
        return response.json();
      })
      .then((answer) => {
        pushLog("negotiate", "answer received");
        setSdp(answer.sdp);
        return pc.setRemoteDescription(answer);
      })
      .catch((e) => {
        pushLog("negotiate", e.message);
      });
  }, [conversationType]);

  // Function to start the WebRTC process, e.g., creating data channels, negotiating, etc.
  const start = useCallback(() => {
    console.log("starting", new Date());
    setState("started");

    const pc = createPeerConnection();

    // let time_start: number | null = null;

    // const current_stamp = () => {
    //   if (time_start === null) {
    //     time_start = new Date().getTime();
    //     return 0;
    //   } else {
    //     return new Date().getTime() - time_start;
    //   }
    // };

    if (useDataChannel) {
      const parameters = { ordered: true };
      console.log("creating data channel");
      const dc = pc.createDataChannel("chat", parameters);
      dcRef.current = dc;
      pushLog("dc.state", dc.readyState);
      dc.addEventListener("close", () => {
        pushLog("dc.close", "!!!");
      });
      dc.addEventListener("open", () => {
        pushLog("dc.open", "!!!");
        const message = JSON.stringify({ status: "health" });
        dc.send(message);
        pushLog("dc.message sent    ", "> " + message);
      });
      dc.addEventListener("message", (evt) => {
        pushLog("dc.message received", "< " + evt.data);
        const message = JSON.parse(evt.data);
        if (message.type === "chunk") {
          onMessage(message);
        }
      });
    }

    // Build media constraints.

    // const constraints = {
    //     audio: false,
    //     video: false
    // };

    // if (document.getElementById('use-audio').checked) {
    //     const audioConstraints = {};

    //     const device = document.getElementById('audio-input').value;
    //     if (device) {
    //         audioConstraints.deviceId = { exact: device };
    //     }

    //     constraints.audio = Object.keys(audioConstraints).length ? audioConstraints : true;
    // }

    // if (document.getElementById('use-video').checked) {
    //     const videoConstraints = {};

    //     const device = document.getElementById('video-input').value;
    //     if (device) {
    //         videoConstraints.deviceId = { exact: device };
    //     }

    //     const resolution = document.getElementById('video-resolution').value;
    //     if (resolution) {
    //         const dimensions = resolution.split('x');
    //         videoConstraints.width = parseInt(dimensions[0], 0);
    //         videoConstraints.height = parseInt(dimensions[1], 0);
    //     }

    //     constraints.video = Object.keys(videoConstraints).length ? videoConstraints : true;
    // }

    // Acquire media and start negociation.

    // if (constraints.audio || constraints.video) {
    //     if (constraints.video) {
    //         document.getElementById('media').style.display = 'block';
    //     }
    //     navigator.mediaDevices.getUserMedia(constraints).then((stream) => {
    //         stream.getTracks().forEach((track) => {
    //             pc.addTrack(track, stream);
    //         });
    //         return negotiate();
    //     }, (err) => {
    //         alert('Could not acquire media: ' + err);
    //     });
    // } else {
    negotiate();
    // }

    // document.getElementById('stop').style.display = 'inline-block';
  }, [createPeerConnection, negotiate, onMessage, useDataChannel]);

  // Function to stop the WebRTC process
  const stop = useCallback(() => {
    // Close data channel and peer connection
    const dc = dcRef.current;
    if (dc) {
      dc.close();
      dcRef.current = undefined;
    }
    const pc = pcRef.current;
    if (pc) {
      pc.close();
      pcRef.current = undefined;
    }
    // Reset logs
    setLog([]);
  }, []);

  // Return whatever is necessary for the component using this hook
  return { start, stop, logs, sdp, sendMessage };
};

export default useWebRTC;

/**
 {
  "messages": [],
  "logs": [
    "pc.iceGatheringState - new",
    "pc.iceConnectionState - new",
    "pc.signalingState - stable",
    "dc.state - connecting",
    "negotiate - start",
    "negotiate - offer created",
    "pc.signalingState - have-local-offer",
    "negotiate - wait for ice gathering complete",
    "pc.iceGatheringState - gathering",
    "negotiate - ice gathering complete",
    "negotiate - offer created",
    "negotiate - answer received",
    "pc.signalingState - stable",
    "pc.iceGatheringState - complete"
  ]
}
 */

/**
 
  "logs": [
    "pc.iceGatheringState - new",
    "pc.iceConnectionState - new",
    "pc.signalingState - stable",
    "dc.state - connecting",
    "negotiate - start",
    "negotiate - offer created",
    "pc.signalingState - have-local-offer",
    "negotiate - wait for ice gathering complete",
    "pc.iceGatheringState - gathering",
    "negotiate - ice gathering complete",
    "negotiate - offer created",
    "pc.iceGatheringState - complete",
    "negotiate - answer received",
    "pc.iceConnectionState - checking",
    "pc.signalingState - stable",
    "pc.iceConnectionState - connected",
    "dc.open - !!!",
 */
