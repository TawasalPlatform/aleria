// "use client";

// import {
//   saveChunks,
//   summarizeAudio,
// } from "@/app/(main)/agents/[id]/stream/actions";
// import { chunks } from "@aleria/db";
// import { useEffect, useState } from "react";

// export interface WhisperChunk {
//   timestamp: Array<number | null>;
//   text: string;
// }

// export function useWhisper(
//   agentId: string,
//   initChunks: (typeof chunks.$inferSelect)[],
// ) {
//   const [serverAvailable, setServerAvailable] = useState(false);
//   const [micAvailable, setMicAvailable] = useState(false);
//   const [socket, setSocket] = useState<WebSocket | null>(null);
//   const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
//     null,
//   );

//   const [text, setText] = useState("");
//   const [chunks, setChunks] = useState<WhisperChunk[]>(
//     initChunks.map(({ content, end, start }) => ({
//       text: content,
//       timestamp: [parseFloat(start || "0"), parseFloat(end || "0")],
//     })),
//   );

//   useEffect(() => {
//     const socket = new WebSocket(
//       `wss://${process.env.NEXT_PUBLIC_WS_HOST}/voice-rec/ws`,
//     );

//     setSocket(socket);

//     socket.onopen = function () {
//       setServerAvailable(true);
//     };

//     socket.onmessage = async function (event) {
//       const data = JSON.parse(event.data) as {
//         text: string;
//         chunks: WhisperChunk[];
//       };

//       if (data.chunks && data.chunks.length > 0) {
//         setChunks([
//           ...initChunks.map(({ content, end, start }) => ({
//             text: content,
//             timestamp: [parseFloat(start || "0"), parseFloat(end || "0")],
//           })),
//           ...data.chunks,
//         ]);

//         await saveChunks(
//           [
//             ...initChunks,
//             ...data.chunks.map(({ text, timestamp }) => ({
//               agentId,
//               content: text,
//               start: (timestamp[0] || 0).toString(),
//               end: (timestamp[1] || 0).toString(),
//             })),
//           ],
//           agentId,
//         );
//         await summarizeAudio(agentId, data.chunks[data.chunks.length - 1].text);
//       }

//       if (data.text) {
//         setText(data.text);
//       }
//     };

//     socket.onclose = function () {
//       setServerAvailable(false);
//     };

//     return () => {
//       socket.close();
//     };
//   }, [agentId, initChunks]);

//   function startRecording() {
//     if (socket && serverAvailable) {
//       navigator.mediaDevices
//         .getUserMedia({ audio: true, video: true })
//         .then((stream) => {
//           setMicAvailable(true);

//           const mediaRecorder = new MediaRecorder(stream, {
//             audioBitsPerSecond: 16000,
//           });

//           setMediaRecorder(mediaRecorder);

//           mediaRecorder.ondataavailable = handleDataAvailable;
//           mediaRecorder.start(1000);

//           async function handleDataAvailable(event: BlobEvent) {
//             if (event.data && event.data.size > 0) {
//               const b64 = await blobToBase64(event.data);
//               socket?.send(b64);
//             }
//           }
//         })
//         .catch((e) => console.error(e));
//     }
//   }

//   const stopRecording = () => {
//     if (mediaRecorder) {
//       // const videoBlob = new Blob(videoChunks, { type: "video/webm" });
//       // console.log(videoBlob);
//       // const finalRecord = URL.createObjectURL(videoBlob);
//       // save video here mime type must suit safari (only video/mp4 as I found)
//       // setFinalRecord(finalRecord);
//       mediaRecorder.stop();
//       setMicAvailable(false);
//     }
//   };

//   function blobToBase64(blob: Blob): Promise<string> {
//     return new Promise((resolve, reject) => {
//       const reader = new FileReader();
//       reader.readAsDataURL(blob);
//       reader.onload = () => {
//         const base64String = (reader.result as string)?.split(",")[1];
//         resolve(base64String || "");
//       };
//       reader.onerror = (error) => reject(error);
//     });
//   }

//   return {
//     serverAvailable,
//     micAvailable,
//     text,
//     chunks,
//     startRecording,
//     stopRecording,
//   };
// }
