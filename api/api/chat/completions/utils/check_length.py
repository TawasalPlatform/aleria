from api.chat.completions.utils.create_error_response import create_error_response
from api.chat.llm.engine import get_engine_model_config, get_engine_tokenizer
from fastapi.responses import JSONResponse
from vllm.entrypoints.openai.protocol import ChatCompletionRequest, CompletionRequest


from http import HTTPStatus
from typing import List, Optional, Tuple, Union


async def check_length(
    request: Union[ChatCompletionRequest, CompletionRequest],
    prompt: Optional[str] = None,
    prompt_ids: Optional[List[int]] = None,
) -> Tuple[List[int], Optional[JSONResponse]]:
    assert not (prompt is None and prompt_ids is None) and not (
        prompt is not None and prompt_ids is not None
    ), "Either prompt or prompt_ids should be provided."
    tokenizer = get_engine_tokenizer()
    max_model_len = get_engine_model_config().max_model_len
    input_ids = prompt_ids if prompt_ids is not None else tokenizer(prompt).input_ids
    token_num = len(input_ids)

    if request.max_tokens is None:
        request.max_tokens = max_model_len - token_num
    if token_num + request.max_tokens > max_model_len:
        return input_ids, create_error_response(
            HTTPStatus.BAD_REQUEST,
            f"This model's maximum context length is {max_model_len} tokens. "
            f"However, you requested {request.max_tokens + token_num} tokens "
            f"({token_num} in the messages, "
            f"{request.max_tokens} in the completion). "
            f"Please reduce the length of the messages or completion.",
        )
    else:
        return input_ids, None
