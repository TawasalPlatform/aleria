from api.chat.llm.engine import run_engine
from api.main import app
from api.utils.args import parse_args

import uvicorn

TIMEOUT_KEEP_ALIVE = 5  # seconds


def run():
    args = parse_args()

    run_engine()

    uvicorn.run(
        app,
        host=args.host,
        port=args.port,
        log_level="info",
        timeout_keep_alive=TIMEOUT_KEEP_ALIVE,
        loop="asyncio",
    )
