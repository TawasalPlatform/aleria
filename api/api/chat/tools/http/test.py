import asyncio
from api.chat.tools.http.tools import get_with_params, post_with_params


login = asyncio.run(
    post_with_params(
        "https://demo.lizandre.com:5675/login",
        headers={"Content-Type": "application/json"},
        body={"username": "aleria@lizandre.com", "password": "md9aQgk81ZqCOGczBJdq"},
    )
)
assert login["token"]

truck = asyncio.run(
    get_with_params(
        "https://demo.lizandre.com:5675/selectortrucks/751",
        headers={"x-access-tokens": login["token"]},
    )
)
assert truck["ManNo"] == 751


lookup: str = asyncio.run(
    get_with_params(
        "https://www.wolframalpha.com/api/v1/llm-api",
        input="What is the capital of France?",
        appid="22R4K9-5GEWPAY7AL",
    )
)
assert lookup.find('Assuming "France" is a country') > 0
