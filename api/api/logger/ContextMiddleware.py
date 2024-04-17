import contextvars
import sys
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint

from starlette.requests import Request
from starlette.responses import Response, JSONResponse

http_request_context = contextvars.ContextVar("http_request_context", default=({}))


def request_context():
    return http_request_context.get()


class ContextMiddleware(BaseHTTPMiddleware):
    async def dispatch(
        self, request: Request, call_next: RequestResponseEndpoint
    ) -> Response:
        http_request = {
            "remote_ip": request.headers.get("x-real-ip") or request.client.host,
            "request_id": request.headers.get("X-Request-ID"),
            "agent_id": request.headers.get("X-Agent-ID"),
            "user": {
                "id": request.headers.get("X-User-ID"),
            },
        }

        http_request_context.set(http_request)
        try:
            return await call_next(request)
        finally:
            http_request_context.set({})
