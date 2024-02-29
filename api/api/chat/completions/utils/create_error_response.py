from fastapi.responses import JSONResponse
from vllm.entrypoints.openai.protocol import ErrorResponse


from http import HTTPStatus


def create_error_response(status_code: HTTPStatus, message: str) -> JSONResponse:
    return JSONResponse(
        ErrorResponse(message=message, type="invalid_request_error").dict(),
        status_code=status_code.value,
    )
