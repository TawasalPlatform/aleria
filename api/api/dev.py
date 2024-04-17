import uvicorn

from api.main import app
from api.utils.config import get_config


def run():
    config = get_config()

    if config.model:
        from api.chat.llm.engine import run_engine

        run_engine(config)

    uvicorn.run(
        app,
        # "api.main:app",
        host=config.host,
        port=config.port,
        log_level="info",
        # reload=True,
        loop="asyncio",
    )
