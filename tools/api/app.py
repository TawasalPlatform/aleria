import logging
import sys
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from importlib.resources import files
import numpy as np

# from api.logger.ContextLogger import create_logger
from api.utils.config import get_config
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware

# from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
import uvicorn
from io import BytesIO
# from melo.api import TTS

from f5_tts.api import F5TTS
import soundfile as sf
from api.voice import router as voice_router


from nanoid import generate as nanoid

logger = logging.getLogger("api.embedding")
logger.setLevel(logging.DEBUG) 
logger.addHandler(logging.StreamHandler(sys.stdout))

app = FastAPI()

if get_config().cors_enabled:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )


class EmbeddingRequest(BaseModel):
    content: str | list


class SynthesizePayload(BaseModel):
    text: str = "Ahoy there matey! There she blows!"
    language: str = "EN"
    speaker: str = "EN-US"
    speed: float = 1.0


embedding_model = SentenceTransformer("intfloat/multilingual-e5-large")

pool = embedding_model.start_multi_process_pool(["cuda:0", "cuda:1", "cuda:2", "cuda:3", "cuda:4","cuda:5","cuda:6","cuda:7"])
# tts_model = TTS(language="EN", device="auto")


@app.post("/api/v1/generate-embedding")
def generate_embedding(request: EmbeddingRequest):
    try:
        logger.info(request)
        data = embedding_model.encode_multi_process(request.content, pool, batch_size=32).tolist()

        return {"data": data}
    except Exception as e:
        logger.error(f"generate-embedding error: {str(e)}")

f5tts = F5TTS()

@app.get("/api/v1/audio/stream")
async def synthesize_stream(prompt = "Hello world", speed = 1):
    id = nanoid()

    current_dir = str(Path(__file__).resolve().parent) 
    print(current_dir)

    dist_dir = current_dir + "/../data/"
    dist = str(dist_dir + (f"api_out{id}.wav"))

    wav, sr, spect = f5tts.infer(
        ref_file=str(current_dir + ("/basic_ref_en.wav")),
        ref_text="some call me nature, others call me mother nature.",
        gen_text=prompt,
        file_wave=dist,
        file_spect=str(dist_dir + (f"api_out{id}.png")),
        seed=-1,  # random seed = -1
        speed=float(speed),
    )
    def audio_stream(file_path: str, chunk_size: int = 1024):
        with open(file_path, "rb") as audio_file:
            while chunk := audio_file.read(chunk_size):
                yield chunk

    return StreamingResponse(audio_stream(dist), media_type="audio/wav")


# serve public
app.mount("/public/", StaticFiles(directory="public", html=True), name="public")


app.include_router(voice_router)


def run():
    config = get_config()

    uvicorn.run(
        app,
        host=config.host,
        port=config.port,
        log_level="info",
        timeout_keep_alive=5,
        # loop="asyncio",
    )
