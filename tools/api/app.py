import logging
import numpy as np

# from api.logger.ContextLogger import create_logger
from api.utils.config import get_config
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
# from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
import uvicorn
from io import BytesIO
from melo.api import TTS
from nanoid import generate as nanoid
import soundfile as sf


logger = logging.getLogger("api.embedding")
# create_logger("api.embedding")

app = FastAPI()
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

class EmbeddingRequest(BaseModel):
    content: str


class SynthesizePayload(BaseModel):
    text: str = "Ahoy there matey! There she blows!"
    language: str = "EN"
    speaker: str = "EN-US"
    speed: float = 1.0


model = SentenceTransformer("intfloat/multilingual-e5-large")

tts_model = TTS(language="EN", device="auto")


@app.post("/api/v1/generate-embedding")
def generate_embedding(request: EmbeddingRequest):
    try:
        logger.info(request)
        data = model.encode(request.content).tolist()

        return {"data": data}
    except Exception as e:
        logger.error(f"generate-embedding error: {str(e)}")


@app.get("/api/v1/audio/stream")
async def synthesize_stream(prompt):
    def audio_stream():
        for audio in tts_model.tts_iter(
            prompt, tts_model.hps.data.spk2id["EN-US"], speed=1.2
        ):
            chunk = np.concatenate([audio])

            bio = BytesIO()
            sf.write(bio, chunk, tts_model.hps.data.sampling_rate, format="wav")

            audio_data = bio.getvalue()
            yield audio_data

    return StreamingResponse(audio_stream(), media_type="audio/wav")


def run():
    config = get_config()

    uvicorn.run(
        app,
        host=config.host,
        port=config.port,
        log_level="info",
        timeout_keep_alive=5,
        loop="asyncio",
    )
