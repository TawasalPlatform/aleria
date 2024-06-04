// "use client";
// import React from "react";

// export function convertToWS(url: string, secured: boolean = true) {
//   // Create a new URL object from the input string
//   const urlObj = new URL(url);

//   // Change the protocol to 'wss:'
//   urlObj.protocol = secured ? "wss:" : "ws:";

//   // Return the modified URL as a string
//   return urlObj.toString();
// }

// const RecordVideo: React.FC = () => {
//   // const videoRef = useRef<HTMLVideoElement>(null);
//   // const mediaRecorderRef = useRef<MediaRecorder | null>(null);
//   // const wsRef = useRef<WebSocket | null>(null);

//   // useEffect(() => {
//   //   navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
//   //     if (videoRef.current) {
//   //       videoRef.current.srcObject = stream;
//   //     }
//   //     wsRef.current = new WebSocket(
//   //       convertToWSS(process.env.NEXT_PUBLIC_JOBS_API_URL!),
//   //     );
//   //     mediaRecorderRef.current = new MediaRecorder(stream);
//   //     mediaRecorderRef.current.ondataavailable = (e) => {
//   //       if (wsRef.current) {
//   //         wsRef.current.send(e.data);
//   //       }
//   //     };

//   //     mediaRecorderRef.current.start(1000); // Send data every second
//   //   });

//   //   return () => {
//   //     if (mediaRecorderRef.current) {
//   //       mediaRecorderRef.current.stop();
//   //     }
//   //   };
//   // }, []);

//   return <></>;
// };

// export default RecordVideo;
