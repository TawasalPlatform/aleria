import logging

# from api.logger.ContextLogger import create_logger
from api.utils.config import get_config
from fastapi import FastAPI
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
import uvicorn

logger = logging.getLogger("api.embedding")  # create_logger("api.embedding")

app = FastAPI()


class EmbeddingRequest(BaseModel):
    content: str


model = SentenceTransformer("intfloat/multilingual-e5-large")


@app.post("/api/v1/generate-embedding")
def generate_embedding(request: EmbeddingRequest):
    try:
        logger.info(request)
        data = model.encode(request.content).tolist()

        return {"data": data}
    except Exception as e:
        logger.error(f"generate-embedding error: {str(e)}")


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
