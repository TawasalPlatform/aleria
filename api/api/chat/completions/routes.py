import json
from api.chat.completions.ChatCompletionRequest import (
    ChatCompletionRequest,
)
from api.chat.completions.utils.setup_sampling_params import setup_sampling_params
from api.chat.llm.engine import get_engine, get_engine_tokenizer
from typing import AsyncGenerator, Optional
from api.logger.ContextLogger import create_logger

from api.utils.config import get_config
from fastapi import APIRouter, Header
from fastapi.responses import StreamingResponse
from api.chat.completions.utils.handle_response_stream import handle_response_stream


logger = create_logger("completion")
logger.setLevel("INFO")

router = APIRouter()


@router.post("/v1/chat/completions")
async def create_chat_completion(
    request: ChatCompletionRequest, x_request_id=Optional[Header(...)]
):
    logger.info(f"completion request", {"request": request})

    request_id = x_request_id
    logger.extra["user_id"] = request.user_id

    engine = get_engine()
    tokenizer = get_engine_tokenizer()

    async def completion_stream_generator() -> AsyncGenerator[str, None]:

        # only taking role and content, ignoring other fields
        messages = [
            {"role": m["role"], "content": m["content"]} for m in request.messages
        ]

        prompt = tokenizer.apply_chat_template(
            messages, add_generation_prompt=True, tokenize=False
        )

        logger.debug("completion request prompt", {"prompt": prompt})

        tokens = tokenizer(prompt).input_ids

        logger.info(
            "comletion request with fcalls", {"prompt": tokenizer.decode(tokens)}
        )
        MAXLEN_CONTEXT = get_config().maxlen_context
        tokenlen = len(tokens)

        if tokenlen >= MAXLEN_CONTEXT:
            tokens = tokens[-MAXLEN_CONTEXT:]
            prompt = tokenizer.decode(tokens)

            logger.info(
                "completion request prompt overflow",
                {
                    "tokenlen": tokenlen,
                    "MAXLEN_CONTEXT": MAXLEN_CONTEXT,
                    "prompt": prompt,
                },
            )

        sampling_params = setup_sampling_params(request)
        result_generator = engine.generate(
            prompt=prompt,
            sampling_params=sampling_params,
            request_id=request_id,
            prompt_token_ids=tokens,
        )

        result = ""
        async for data in handle_response_stream(
            result_generator,
        ):
            result += data.delta.content
            yield f"{data.json()}\n"

        try:
            logger.info("completion request finalized", {"result": result})
        except Exception as e:
            logger.info("completion request finalization error", {"error": e})

    generator = completion_stream_generator()
    if request.stream:
        return StreamingResponse(generator, media_type="text/event-stream")

    result = ""
    async for res in generator:
        try:
            res = json.loads(res).get("delta").get("content")
            result += res
        except Exception as e:
            logger.info(f"completion request generator parse error", {"error": e})

    return {"message": result}
