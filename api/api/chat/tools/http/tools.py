import aiohttp
from api.logger.ContextLogger import create_logger

logger = create_logger("api.chat.tools.http")


def excluding(d: dict, key: str):
    return d


async def make_request(method: str, url: str, **kwargs) -> dict:
    logger.debug(f"http tool: {method} {url} ->  request: {kwargs}")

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
                logger.info(
                    f"http tool: {method} {url} {params} {body} ← response",
                    {"url": url, "params": params, "body": body, "response": content},
                )
                return content
            except Exception:
                content = await response.text()
                logger.info(
                    f"http tool: {method} {url} {params} {body} ← error",
                    {"url": url, "params": params, "body": body, "response": content},
                )
                return content


async def get_with_params(url: str, **kwargs) -> dict:
    return await make_request("GET", url, **kwargs)


async def post_with_params(url: str, **kwargs) -> dict:
    return await make_request("POST", url, **kwargs)
