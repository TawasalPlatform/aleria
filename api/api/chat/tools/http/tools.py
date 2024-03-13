import aiohttp
from api.utils.logs import create_logger
import requests


logger = create_logger("api.chat.tools.http")


def excluding(d: dict, key: str):
    return d


async def make_request(method: str, url: str, **kwargs) -> dict:
    logger.debug(f"{method} {url} ->  request: {kwargs}")

    headers = kwargs.pop("headers", {})
    params = kwargs.pop("params", kwargs if method == "GET" else {})
    body = kwargs.pop("body", kwargs if method == "POST" else {})

    async with aiohttp.ClientSession() as session:
        session.headers.update(headers)
        request_method = getattr(session, method.lower())

        async with request_method(
            url,
            params=params,
            json=body,
            ssl=False,
        ) as response:
            try:
                content = await response.json()
                logger.debug(f"{method} {url} <- response: {content}")
                return content
            except Exception:
                content = await response.text()
                logger.debug(f"{method} {url} <-   error: {content}")
                return content


async def get_with_params(url: str, **kwargs) -> dict:
    return await make_request("GET", url, **kwargs)


async def post_with_params(url: str, **kwargs) -> dict:
    return await make_request("POST", url, **kwargs)
