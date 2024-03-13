import asyncio

from api.chat.tools.tools import get_with_params


asyncio.run(
    get_with_params(
        "https://api-david.aleria.cloud/retrieve",
        query="research paper",
        doc_ids=[
            "ynxgAWSY5D",
            "x32AdQ2rbd",
            "qpmuz2DfSQ",
            "iNtfgGdxs-",
            "L__-rbOo5s",
            "UGVXr7P1GY",
            "Um_QXOPpzh",
        ],
    )
)
