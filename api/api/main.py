from api.chat.completions.utils.create_error_response import create_error_response
from api.chat.llm.engine import run_engine
from http import HTTPStatus
from api.logger.ContextMiddleware import ContextMiddleware

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.responses import Response
from fastapi.staticfiles import StaticFiles

from vllm.logger import init_logger

import nest_asyncio
import os

from api.chat.tools.search_service import SearchService


from api.chat.completions.routes import router as completions_router
from api.chat.tools.routes import router as tools_router
from api.chat.webrtc.routes import router as webrts_router

os.environ["TOKENIZERS_PARALLELISM"] = "false"


logger = init_logger(__name__)
served_model = None
app = FastAPI(debug=True)


app.add_middleware(ContextMiddleware)

engine = None
response_role = None


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_, exc):
    return create_error_response(HTTPStatus.BAD_REQUEST, str(exc))


@app.get("/health")
async def health() -> Response:
    """Health check."""
    return Response(status_code=200)


search_service = SearchService()


app.mount("/data", StaticFiles(directory="data"), name="data")

app.include_router(completions_router)
app.include_router(webrts_router)
app.include_router(tools_router)


@app.on_event("startup")
async def startup_event():
    nest_asyncio.apply()
