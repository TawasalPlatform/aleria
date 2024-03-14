import asyncio

from api.chat.tools.http.tools import get_with_params
from api.chat.tools.routes import retrieve


# asyncio.run(
#     get_with_params(
#         "https://api-david.aleria.cloud/retrieve",
#         query="research paper",
#         agent_id="lGJ5Ojh",
#     )
# )

r = asyncio.run(
    retrieve(
        query="research paper",
        agent_id="lGJ5Ojh",
    )
)

assert r["pages"][0] == 1
