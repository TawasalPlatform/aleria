from api.chat.llm.engine import run_engine
from api.main import app

from api.utils.config import get_config
import uvicorn

TIMEOUT_KEEP_ALIVE = 5  # seconds


def run():
    config = get_config()

    run_engine()

    uvicorn.run(
        app,
        host=config.host,
        port=config.port,
        log_level="info",
        timeout_keep_alive=TIMEOUT_KEEP_ALIVE,
        loop="asyncio",
    )
