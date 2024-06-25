import base64
from io import BytesIO
import json
import time
import traceback
from fastapi import APIRouter, UploadFile, WebSocket, WebSocketDisconnect
from nanoid import generate as nanoid
import numpy as np

import whisper
from pydub import AudioSegment
from scipy.signal import resample


from transformers import AutoModelForSpeechSeq2Seq, AutoProcessor, pipeline

import torch
import whisperx


device = "cuda:1" if torch.cuda.is_available() else "cpu"
torch_dtype = torch.float16 if torch.cuda.is_available() else torch.float32

model_id = "openai/whisper-large-v3"

model = AutoModelForSpeechSeq2Seq.from_pretrained(
    model_id, torch_dtype=torch_dtype, low_cpu_mem_usage=False, use_safetensors=True
)
model.to(device)

processor = AutoProcessor.from_pretrained(model_id)

pipe = pipeline(
    "automatic-speech-recognition",
    model=model,
    tokenizer=processor.tokenizer,
    feature_extractor=processor.feature_extractor,
    max_new_tokens=128,
    chunk_length_s=30,
    batch_size=16,
    return_timestamps=True,
    torch_dtype=torch_dtype,
    device=device,
)

router = APIRouter()


@router.websocket("/voice-rec/ws")
async def websocket_endpoint(websocket: WebSocket):
    print("Socket request")
    await websocket.accept()
    print("Socket connected")
    total_buffer = b""
    buffer = b""
    generating = False

    while True:
        message = await websocket.receive_text()
        if message:
            try:
                chunk = base64.b64decode(message)
                print("message received", len(message), type(message))

                buffer += chunk

                if len(buffer) < 16384 or generating:
                    continue

                generating = True
                total_buffer += buffer
                buffer = b""

                audio = AudioSegment.from_file(BytesIO(total_buffer))
                audio = audio.set_channels(1).set_frame_rate(16000)

                # Convert the audio to a raw data byte string
                raw_data = audio.raw_data

                # Convert the raw data into a NumPy array for processing
                audio_np = np.frombuffer(raw_data, dtype=np.int16).astype(np.float32)
                audio_np /= np.iinfo(np.int16).max  # Normalize to range [-1.0, 1.0]

                start = time.time()
                transcription = pipe(audio_np)  # model.transcribe(audio_np)
                print("finished in ", time.time() - start)
                await websocket.send_text(json.dumps(transcription))
            except Exception as e:
                traceback.print_exc()
            finally:
                generating = False


@router.post("/api/v1/audio/listen")
async def listen(file: UploadFile):
    start = time.time()

    audio_bytes = await file.read()

    path = f"data/{nanoid()}"
    # save file to path
    with open(path, "wb") as f:
        f.write(await file.read())

    # # Use pydub to handle different audio formats and convert audio
    # audio = AudioSegment.from_file(BytesIO(audio_bytes))
    # audio = audio.set_channels(1).set_frame_rate(16000)

    # # Convert the audio to a raw data byte string
    # raw_data = audio.raw_data

    # # Convert the raw data into a NumPy array for processing
    # audio_np = np.frombuffer(raw_data, dtype=np.int16).astype(np.float32)
    # audio_np /= np.iinfo(np.int16).max  # Normalize to range [-1.0, 1.0]

    # Transcribe the audio using the Whisper model
    result = pipe(audio_bytes)
    print("finished in ", time.time() - start)
    return result

compute_type = "float16"  # change to "int8" if low on GPU mem (may reduce accuracy)
device = "cuda"
model = whisperx.load_model(
    "large-v3",
    device,
    compute_type=compute_type,
)


@router.post("/api/v1/audio/whisperx")
async def listen_whisperx(file: UploadFile):

   
    batch_size = 16  # reduce if low on GPU mem

    # 1. Transcribe with original whisper (batched)

    path = f"data/{nanoid()}"
    # save file to path
    with open(path, "wb") as f:
        f.write(await file.read())

    audio_file = path

    # save model to local path (optional)
    # model_dir = "/path/"
    # model = whisperx.load_model("large-v2", device, compute_type=compute_type, download_root=model_dir)

    audio = whisperx.load_audio(audio_file)
    result = model.transcribe(audio, batch_size=batch_size)
    print(result["segments"])  # before alignment

    # delete model if low on GPU resources
    # import gc; gc.collect(); torch.cuda.empty_cache(); del model

    # 2. Align whisper output
    model_a, metadata = whisperx.load_align_model(
        language_code=result["language"], device=device
    )
    result = whisperx.align(
        result["segments"],
        model_a,
        metadata,
        audio,
        device,
        return_char_alignments=False,
    )

    print(result["segments"])  # after alignment

    # delete model if low on GPU resources
    # import gc; gc.collect(); torch.cuda.empty_cache(); del model_a

    # 3. Assign speaker labels
    diarize_model = whisperx.DiarizationPipeline(
        use_auth_token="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", device=device
    )

    # add min/max number of speakers if known
    diarize_segments = diarize_model(audio)
    # diarize_model(audio, min_speakers=min_speakers, max_speakers=max_speakers)

    result = whisperx.assign_word_speakers(diarize_segments, result)
    print(diarize_segments)
    print(result["segments"])

    return result
