from api.chat.completions.utils.create_error_response import create_error_response
from http import HTTPStatus
from api.logger.ContextLogger import create_logger
from api.logger.ContextMiddleware import ContextMiddleware

from api.utils.config import get_config
from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse, Response
from fastapi.staticfiles import StaticFiles


import nest_asyncio
import os


logger = create_logger("api.main")

from api.chat.completions.routes import router as completions_router
from api.chat.tools.routes import router as tools_router
from api.chat.webrtc.routes import router as webrts_router

os.environ["TOKENIZERS_PARALLELISM"] = "false"


served_model = None
app = FastAPI(
    debug=get_config().api_debug,
    openapi_url="/openapi.json" if get_config().api_docs_enabled else None,
)


app.add_middleware(ContextMiddleware)

engine = None
response_role = None


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_, exc):
    return create_error_response(HTTPStatus.BAD_REQUEST, str(exc))


@app.get("/")
async def home() -> Response:
    """Home."""
    return JSONResponse({"message": "Say hello to Aleria!"})


@app.get("/health")
async def health() -> Response:
    """Health check."""
    logger.info("Health check")
    return Response(status_code=200)


app.mount("/data", StaticFiles(directory="data"), name="data")

if get_config().model:
    app.include_router(completions_router)
    app.include_router(webrts_router)

app.include_router(tools_router)


@app.on_event("startup")
async def startup_event():
    nest_asyncio.apply()
