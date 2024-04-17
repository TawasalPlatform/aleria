from fastapi.responses import JSONResponse

from http import HTTPStatus


def create_error_response(status_code: HTTPStatus, message: str) -> JSONResponse:
    return JSONResponse(
        {"message": message, "type": "invalid_request_error"},
        status_code=status_code.value,
    )
