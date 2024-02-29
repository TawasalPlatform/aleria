import aiohttp


async def get_with_params(url: str, **kwargs) -> dict:
    # kwargs will be used as query params directly
    async with aiohttp.ClientSession() as session:
        async with session.get(
            url, params=kwargs
        ) as response:  # Unpack kwargs into params
            try:
                return await response.json()
            except Exception:
                return await response.text()


async def post_with_params(url: str, **kwargs) -> dict:
    # kwargs will be sent as JSON body
    async with aiohttp.ClientSession() as session:
        async with session.post(
            url, json=kwargs
        ) as response:  # Unpack kwargs into json
            return await response.json()
