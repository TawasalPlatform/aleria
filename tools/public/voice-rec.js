let socket = new WebSocket("/voice-rec/ws");
let displayDiv = document.getElementById("textDisplay");
let server_available = false;
let mic_available = false;
let fullSentences = [];

const serverCheckInterval = 5000; // Check every 5 seconds

function connectToServer() {
  socket = new WebSocket("/voice-rec/ws");

  socket.onopen = function (event) {
    server_available = true;
    start_msg();
  };

  socket.onmessage = function (event) {
    let data = JSON.parse(event.data);

    if (data.type === "realtime") {
      displayRealtimeText(data.text, displayDiv);
    } else if (data.type === "fullSentence") {
      fullSentences.push(data.text);
      displayRealtimeText("", displayDiv); // Refresh display with new full sentence
    }
  };

  socket.onclose = function (event) {
    server_available = false;
  };
}

socket.onmessage = function (event) {
  console.log("onMessage", { event });
  let data = event.data;

  if (data.type === "realtime") {
    displayRealtimeText(data.text, displayDiv);
  } else if (data.type === "fullSentence") {
    fullSentences.push(data.text);
    displayRealtimeText("", displayDiv); // Refresh display with new full sentence
  } else {
    fullSentences = JSON.parse(data).chunks.map((chunk) => {
      return `${JSON.stringify(chunk)}`;
    });
    displayRealtimeText("", displayDiv);
  }
};

function displayRealtimeText(realtimeText, displayDiv) {
  let displayedText =
    fullSentences
      .map((sentence, index) => {
        let span = document.createElement("pre");
        span.textContent = sentence + " ";
        span.className = index % 2 === 0 ? "yellow" : "cyan";
        return span.outerHTML;
      })
      .join("") + realtimeText;

  displayDiv.innerHTML = displayedText;
}

function start_msg() {
  if (!mic_available)
    displayRealtimeText("🎤  please allow microphone access  🎤", displayDiv);
  else if (!server_available)
    displayRealtimeText("🖥️  please start server  🖥️", displayDiv);
  else displayRealtimeText("👄  start speaking  👄", displayDiv);
}

// Check server availability periodically
setInterval(() => {
  if (!server_available) {
    connectToServer();
  }
}, serverCheckInterval);

start_msg();

socket.onopen = function (event) {
  server_available = true;
  start_msg();
};

// Request access to the microphone
navigator.mediaDevices
  .getUserMedia({ audio: true })
  .then((stream) => {
    mic_available = true;
    start_msg();

    let mediaRecorder = new MediaRecorder(stream, {
      audioBitsPerSecond: 16000,
      mimeType: "audio/mp4",
    });
    mediaRecorder.ondataavailable = handleDataAvailable;
    mediaRecorder.start(1000);

    async function handleDataAvailable(event) {
      if (event.data && event.data.size > 0) {
        const b64 = await blobToBase64(event.data);
        socket.send(b64);
      }
    }
  })
  .catch((e) => console.error(e));

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onload = () => {
      const base64String = reader.result.split(",")[1];
      resolve(base64String);
    };
    reader.onerror = (error) => reject(error);
  });
}
