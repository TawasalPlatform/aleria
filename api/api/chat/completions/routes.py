from api.chat.completions.models.ChatCompletionRequestWithDocs import (
    ChatCompletionRequestWithDocs,
)
from api.chat.llm.execute_fcalls import execute_fcalls
from api.chat.llm.extract_function_calls import extract_function_calls
from api.chat.llm.generate_fcalls import generate_fcalls
from api.chat.completions.utils.handle_echo import handle_echo
from api.chat.llm.get_prompt import get_prompt
from api.chat.completions.utils.setup_completions import setup_completions
from api.chat.completions.utils.setup_sampling_params import setup_sampling_params
from api.chat.llm.engine import Engine, get_engine, get_engine_tokenizer
import json
import logging
import time
from http import HTTPStatus
from typing import AsyncGenerator, Optional
from api.chat.completions.utils.check_length import check_length
from api.chat.completions.utils.create_error_response import create_error_response
from api.chat.completions.utils.create_logprobs import create_logprobs
from api.chat.tools.routes import process_docx, process_pdf
from api.chat.tools.http.tools import get_with_params, post_with_params
from api.logger.ContextLogger import create_logger

from api.utils.config import get_config
from fastapi import APIRouter, Request, UploadFile
from fastapi.responses import JSONResponse, StreamingResponse
from api.chat.completions.utils.handle_response_stream import handle_response_stream
from api.chat.completions.utils.get_role import get_role
from protocol import ModelCard, ModelList, ModelPermission

from vllm.entrypoints.openai.protocol import (
    CompletionRequest,
    CompletionResponse,
    CompletionResponseChoice,
    CompletionResponseStreamChoice,
    CompletionStreamResponse,
    ChatCompletionResponse,
    ChatCompletionResponseChoice,
    ChatMessage,
    LogProbs,
    UsageInfo,
)
from vllm.outputs import RequestOutput
from vllm.sampling_params import SamplingParams
from vllm.utils import random_uuid


from typing import Optional
import json

import time


logger = create_logger("completion")
logger.setLevel("INFO")

router = APIRouter()


@router.post("/v1/chat/completions")
async def create_chat_completion(request: ChatCompletionRequestWithDocs):
    engine = get_engine()
    tokenizer = get_engine_tokenizer()
    logger.extra["user_id"] = request.user_id
    logger.info(f"completion request", {"request": request})

    async def completion_stream_generator() -> AsyncGenerator[str, None]:
        # if await check_model(request):
        #     user_specific_logger.info("WRONG MODEL NAME")

        # system_messages = [a for a in request.messages if a.get("role") == "system"]
        # if system_messages:
        #     system_prompt = system_messages[-1].get("content")
        # else:
        #     system_prompt = None
        # user_specific_logger.info(f"user system prompt: {system_prompt}")
        # request.messages = [a for a in request.messages if a.get("role") != "system"]

        # CONTEXT_MESSAGES = -5
        # request.messages = request.messages[CONTEXT_MESSAGES:]

        for a in request.messages:
            try:
                a["content"] = a["content"].strip()
                a["role"] = a["role"].strip()
            except Exception as e:
                logger.info(str(e))
                pass

        model_name, request_id, created_time, chunk_object_type = setup_completions(
            request
        )

        if request.actions and request.actions.enabled:
            for a in request.actions.messages:
                try:
                    a["content"] = a["content"].strip()
                    a["role"] = a["role"].strip()
                except Exception as e:
                    logger.info(str(e))
                    pass

            fcalls = await function_calls(
                request.actions.messages,
                engine=engine,
                sampling_params=request.actions.sampling_params,
                old_tokenizer=tokenizer,
            )

            results = []
            FUNCTION_MAP = {
                "get_with_params": get_with_params,
                "post_with_params": post_with_params,
            }
            async for data in execute_fcalls(
                fcalls,
                request_id,
                chunk_object_type,
                created_time,
                model_name,
                request,
                FUNCTION_MAP,
            ):
                if str(data).startswith("data: "):
                    yield data
                else:
                    results.append(str(data))

            if results:
                results = "\n\n".join(results)
                tokens = tokenizer(results).input_ids
                tokenlen = len(tokens)
                MAXLEN_CONTEXT = 16000
                if tokenlen >= MAXLEN_CONTEXT:
                    tokens = tokens[-MAXLEN_CONTEXT:]
                    results = tokenizer.decode(tokens)

                    logger.info(
                        "results completion request context overflow",
                        {
                            "tokenlen": tokenlen,
                            "MAXLEN_CONTEXT": MAXLEN_CONTEXT,
                            "results": results
                        },
                    )
        else:
            results = None
            fcalls = None

        # setup_tokenizer(tokenizer, fcalls, results, user_system_prompt=system_prompt)
        # prompt = tokenizer.apply_chat_template(
        #     conversation=request.messages,
        #     tokenize=False,
        # )
        main_head_messages = [a for a in request.messages if "fcaller" not in a["role"]]
        prompt = get_prompt(fcalls, results, main_head_messages)
        tokens = tokenizer(prompt).input_ids

        logger.info(
            "comletion request with fcalls", {"prompt": tokenizer.decode(tokens)}
        )
        MAXLEN_CONTEXT = 30000
        tokenlen = len(tokens)

        if tokenlen >= MAXLEN_CONTEXT:
            tokens = tokens[-MAXLEN_CONTEXT:]
            prompt = tokenizer.decode(tokens)

            logger.info(
                "completion request prompt overflow",
                {
                    "tokenlen": tokenlen,
                    "MAXLEN_CONTEXT": MAXLEN_CONTEXT,
                    "prompt": prompt
                },
            )

        sampling_params = setup_sampling_params(request)
        result_generator = engine.generate(
            prompt=prompt,
            sampling_params=sampling_params,
            request_id=request_id,
            prompt_token_ids=tokens,
        )

        role = get_role(request)

        async for data in handle_echo(
            request, request_id, chunk_object_type, created_time, model_name, role
        ):
            yield data

        FINAL_RES = []
        async for data in handle_response_stream(
            result_generator,
            request,
            request_id,
            chunk_object_type,
            created_time,
            model_name,
        ):
            FINAL_RES.append(data)
            yield data
        # user_specific_logger.info(f"FINAL_RESULT: {FINAL_RES}")
        try:
            result = []
            for chunk in FINAL_RES:
                result.append(
                    json.loads(chunk.split("data: ")[-1])["choices"][0]["delta"].get(
                        "content", "FINISH"
                    )
                )
            FINAL_RES = "".join(result)
            logger.info("completion request finalized", {"result": FINAL_RES})
        except Exception as e:
            logger.info("completion request finalization error", {"error": e})
        yield "data: [DONE]\n\n"

    generator = completion_stream_generator()
    if request.stream:
        return StreamingResponse(generator, media_type="text/event-stream")

    total = []
    async for res in generator:
        try:
            res = json.loads(res.split("data: ")[-1])["choices"][0]["delta"].get(
                "content"
            )
            total.append(res)
        except Exception as e:
            logger.info(f"completion request generator parse error", {"error": e})

    model_name, request_id, created_time, _ = setup_completions(request)
    total = [a for a in total if a]
    print(f"total: {total}")
    fullstr = "".join(total)
    choice = ChatCompletionResponseChoice(
        index=0,
        message=ChatMessage(role="assistant", content=fullstr),
        finish_reason="stop",
    )
    chunk = ChatCompletionResponse(
        id=request_id,
        object="chat.completion",
        created=created_time,
        choices=[choice],
        model=model_name,
        usage={
            "prompt_tokens": 0,
            "completion_tokens": len(total),
            "total_tokens": len(total),
        },
    )
    data = chunk.model_dump_json(exclude_unset=True)
    return data


# @app.get("/v1/function_calls")
async def function_calls(messages, engine: Engine, sampling_params, old_tokenizer):
    """Returns function calls corresponding to input string"""
    try:
        extractions = []
        res = await generate_fcalls(
            messages,
            engine=engine,
            sampling_params=sampling_params,
            old_tokenizer=old_tokenizer,
        )
        if not res:
            logger.info("fcall generation returned no content")
            return None
        gen = res.outputs[-1].text
        logger.info(f"fcall generation full", {"result": gen})
        try:
            extraction = extract_function_calls(gen)
            if extraction:
                extractions.append(extraction)
            else:
                return None
        except Exception as e:
            logger.info(f"fcall generation error", {"error": e})
            return None
        if extractions[-1]:
            logger.info("fcall generation return", {"result": extractions[-1]})
            return extractions[-1]
        return None
    except Exception as e:
        logger.info(f"fcall generation error", {"error": e})
        return None


@router.get("/v1/models")
async def show_available_models():
    """Show available models. Right now we only have one model."""
    args = get_config()
    served_model = args.model

    model_cards = [
        ModelCard(id=served_model, root=served_model, permission=[ModelPermission()])
    ]
    return ModelList(data=model_cards)
