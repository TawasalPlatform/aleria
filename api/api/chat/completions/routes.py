from api.chat.completions.models.ChatCompletionRequestWithDocs import (
    ChatCompletionRequestWithDocs,
)
from api.chat.llm.execute_fcalls import execute_fcalls
from api.chat.llm.extract_function_calls import extract_function_calls
from api.chat.llm.generate_hermes import generate_hermes
from api.chat.completions.utils.handle_echo import handle_echo
from api.chat.llm.get_prompt import get_prompt
from api.chat.completions.utils.setup_completions import setup_completions
from api.chat.completions.utils.setup_sampling_params import setup_sampling_params
from api.chat.llm.chroma import get_collection
from api.chat.llm.engine import get_engine, get_engine_tokenizer
import json
import logging
import time
from http import HTTPStatus
from typing import AsyncGenerator, Optional
from api.chat.completions.utils.check_length import check_length
from api.chat.completions.utils.create_error_response import create_error_response
from api.chat.completions.utils.create_logprobs import create_logprobs
from api.chat.tools.routes import process_docx, process_pdf
from api.chat.tools.tools import get_with_params, post_with_params
from api.utils.args import parse_args
from api.utils.logs import create_logger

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
    logger.info(f"req : {str(request)}")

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
                    logger.info(
                        f"CONTEXT OVERFLOW WITH LEN {tokenlen} len, cropping to {MAXLEN_CONTEXT}"
                    )
                    tokens = tokens[-MAXLEN_CONTEXT:]
                    results = tokenizer.decode(tokens)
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

        tokenlen = len(tokens)
        logger.info(f"PROMPT_ :{tokenizer.decode(tokens)}")
        logger.info(f"PROMPT LEN: {tokenlen}")
        MAXLEN_PROMPT = 30000
        if tokenlen >= MAXLEN_PROMPT:
            logger.info(
                f"PROMPT OVERFLOW WITH LEN {tokenlen} len, cropping to {MAXLEN_PROMPT}"
            )
            tokens = tokens[-MAXLEN_PROMPT:]
            prompt = tokenizer.decode(tokens)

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
            logger.info(f"FINAL_RESULT clean: {FINAL_RES}")
            await logger.info(str(FINAL_RES))
        except Exception as e:
            logger.info(f"FINAL_RESULT extraction error: {str(e)}")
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
            print(f"generator parse error {str(e)}")
            logger.info(f"generator parse error {str(e)}")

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


@router.post("/v1/completions")
async def create_completion(request: CompletionRequest, raw_request: Request):
    """Completion API similar to OpenAI's API.

    See https://platform.openai.com/docs/api-reference/completions/create
    for the API specification. This API mimics the OpenAI Completion API.

    NOTE: Currently we do not support the following features:
        - suffix (the language models we currently support do not support
          suffix)
        - logit_bias (to be supported by vLLM engine)
    """

    # error_check_ret = await check_model(request)
    # if error_check_ret is not None:
    #     return error_check_ret

    # OpenAI API supports echoing the prompt when max_tokens is 0.
    echo_without_generation = request.echo and request.max_tokens == 0

    if request.suffix is not None:
        # The language models we currently support do not support suffix.
        return create_error_response(
            HTTPStatus.BAD_REQUEST, "suffix is not currently supported"
        )

    if request.logit_bias is not None and len(request.logit_bias) > 0:
        # TODO: support logit_bias in vLLM engine.
        return create_error_response(
            HTTPStatus.BAD_REQUEST, "logit_bias is not currently supported"
        )

    model_name = request.model
    request_id = f"cmpl-{random_uuid()}"

    use_token_ids = False
    if isinstance(request.prompt, list):
        if len(request.prompt) == 0:
            return create_error_response(
                HTTPStatus.BAD_REQUEST, "please provide at least one prompt"
            )
        first_element = request.prompt[0]
        if isinstance(first_element, int):
            use_token_ids = True
            prompt = request.prompt
        elif isinstance(first_element, (str, list)):
            # TODO: handles multiple prompt case in list[list[int]]
            if len(request.prompt) > 1:
                return create_error_response(
                    HTTPStatus.BAD_REQUEST,
                    "multiple prompts in a batch is not currently supported",
                )
            use_token_ids = not isinstance(first_element, str)
            prompt = request.prompt[0]
    else:
        prompt = request.prompt

    if use_token_ids:
        _, error_check_ret = await check_length(request, prompt_ids=prompt)
    else:
        token_ids, error_check_ret = await check_length(request, prompt=prompt)
    if error_check_ret is not None:
        return error_check_ret

    created_time = int(time.monotonic())
    try:
        spaces_between_special_tokens = request.spaces_between_special_tokens
        sampling_params = SamplingParams(
            n=request.n,
            best_of=request.best_of,
            presence_penalty=request.presence_penalty,
            frequency_penalty=request.frequency_penalty,
            repetition_penalty=request.repetition_penalty,
            temperature=request.temperature,
            top_p=request.top_p,
            top_k=request.top_k,
            min_p=request.min_p,
            stop=request.stop,
            stop_token_ids=request.stop_token_ids,
            ignore_eos=request.ignore_eos,
            max_tokens=request.max_tokens if not echo_without_generation else 1,
            logprobs=request.logprobs,
            use_beam_search=request.use_beam_search,
            prompt_logprobs=request.logprobs if request.echo else None,
            skip_special_tokens=request.skip_special_tokens,
            spaces_between_special_tokens=spaces_between_special_tokens,
        )
    except ValueError as e:
        return create_error_response(HTTPStatus.BAD_REQUEST, str(e))

    engine = get_engine()

    if use_token_ids:
        result_generator = engine.generate(
            None, sampling_params, request_id, prompt_token_ids=prompt
        )
    else:
        result_generator = engine.generate(
            prompt, sampling_params, request_id, token_ids
        )

    # Similar to the OpenAI API, when n != best_of, we do not stream the
    # results. In addition, we do not stream the results when use beam search.
    stream = (
        request.stream
        and (request.best_of is None or request.n == request.best_of)
        and not request.use_beam_search
    )

    def create_stream_response_json(
        index: int,
        text: str,
        logprobs: Optional[LogProbs] = None,
        finish_reason: Optional[str] = None,
        usage: Optional[UsageInfo] = None,
    ) -> str:
        choice_data = CompletionResponseStreamChoice(
            index=index,
            text=text,
            logprobs=logprobs,
            finish_reason=finish_reason,
        )
        response = CompletionStreamResponse(
            id=request_id,
            created=created_time,
            model=model_name,
            choices=[choice_data],
        )
        if usage is not None:
            response.usage = usage
        response_json = response.model_dump_json(exclude_unset=True)

        return response_json

    async def completion_stream_generator() -> AsyncGenerator[str, None]:
        previous_texts = [""] * request.n
        previous_num_tokens = [0] * request.n
        has_echoed = [False] * request.n
        async for res in result_generator:
            res: RequestOutput
            for output in res.outputs:
                i = output.index
                delta_text = output.text[len(previous_texts[i]) :]
                token_ids = output.token_ids[previous_num_tokens[i] :]
                if request.logprobs is not None:
                    top_logprobs = output.logprobs[previous_num_tokens[i] :]
                else:
                    top_logprobs = None
                offsets = len(previous_texts[i])
                if request.echo and not has_echoed[i]:
                    if not echo_without_generation:
                        delta_text = res.prompt + delta_text
                        token_ids = res.prompt_token_ids + token_ids
                        if top_logprobs:
                            top_logprobs = res.prompt_logprobs + top_logprobs
                    else:  # only just return the prompt
                        delta_text = res.prompt
                        token_ids = res.prompt_token_ids
                        if top_logprobs:
                            top_logprobs = res.prompt_logprobs
                    has_echoed[i] = True
                if request.logprobs is not None:
                    logprobs = create_logprobs(
                        token_ids=token_ids,
                        top_logprobs=top_logprobs,
                        num_output_top_logprobs=request.logprobs,
                        initial_text_offset=offsets,
                    )
                else:
                    logprobs = None
                previous_texts[i] = output.text
                previous_num_tokens[i] = len(output.token_ids)
                finish_reason = output.finish_reason
                response_json = create_stream_response_json(
                    index=i,
                    text=delta_text,
                    logprobs=logprobs,
                    finish_reason=finish_reason,
                )
                yield f"data: {response_json}\n\n"
                if output.finish_reason is not None:
                    logprobs = LogProbs() if request.logprobs is not None else None
                    prompt_tokens = len(res.prompt_token_ids)
                    completion_tokens = len(output.token_ids)
                    final_usage = UsageInfo(
                        prompt_tokens=prompt_tokens,
                        completion_tokens=completion_tokens,
                        total_tokens=prompt_tokens + completion_tokens,
                    )
                    response_json = create_stream_response_json(
                        index=i,
                        text="",
                        logprobs=logprobs,
                        finish_reason=output.finish_reason,
                        usage=final_usage,
                    )
                    yield f"data: {response_json}\n\n"
        yield "data: [DONE]\n\n"

    # Streaming response
    if stream:
        return StreamingResponse(
            completion_stream_generator(), media_type="text/event-stream"
        )

    # Non-streaming response
    final_res: RequestOutput = None
    async for res in result_generator:
        if await raw_request.is_disconnected():
            # Abort the request if the client disconnects.
            await engine.abort(request_id)
            return create_error_response(HTTPStatus.BAD_REQUEST, "Client disconnected")
        final_res = res
    assert final_res is not None
    choices = []
    prompt_token_ids = final_res.prompt_token_ids
    prompt_logprobs = final_res.prompt_logprobs
    prompt_text = final_res.prompt
    for output in final_res.outputs:
        if request.logprobs is not None:
            if not echo_without_generation:
                token_ids = output.token_ids
                top_logprobs = output.logprobs
                if request.echo:
                    token_ids = prompt_token_ids + token_ids
                    top_logprobs = prompt_logprobs + top_logprobs
            else:
                token_ids = prompt_token_ids
                top_logprobs = prompt_logprobs
            logprobs = create_logprobs(
                token_ids=token_ids,
                top_logprobs=top_logprobs,
                num_output_top_logprobs=request.logprobs,
            )
        else:
            logprobs = None
        if not echo_without_generation:
            output_text = output.text
            if request.echo:
                output_text = prompt_text + output_text
        else:
            output_text = prompt_text
        choice_data = CompletionResponseChoice(
            index=output.index,
            text=output_text,
            logprobs=logprobs,
            finish_reason=output.finish_reason,
        )
        choices.append(choice_data)

    num_prompt_tokens = len(final_res.prompt_token_ids)
    num_generated_tokens = sum(len(output.token_ids) for output in final_res.outputs)
    usage = UsageInfo(
        prompt_tokens=num_prompt_tokens,
        completion_tokens=num_generated_tokens,
        total_tokens=num_prompt_tokens + num_generated_tokens,
    )
    response = CompletionResponse(
        id=request_id,
        created=created_time,
        model=model_name,
        choices=choices,
        usage=usage,
    )

    if request.stream:
        # When user requests streaming but we don't stream, we still need to
        # return a streaming response with a single event.
        response_json = response.json(ensure_ascii=False)

        async def fake_stream_generator() -> AsyncGenerator[str, None]:
            yield f"data: {response_json}\n\n"
            yield "data: [DONE]\n\n"

        return StreamingResponse(
            fake_stream_generator(), media_type="text/event-stream"
        )

    return response


# @app.get("/v1/function_calls")
async def function_calls(messages, engine, sampling_params, old_tokenizer):
    """Returns function calls corresponding to input string"""
    try:
        extractions = []
        res = await generate_hermes(
            messages,
            engine=engine,
            sampling_params=sampling_params,
            old_tokenizer=old_tokenizer,
        )
        if not res:
            logger.info("NO RETURN FROM FCALL GENERATOR")
            return None
        gen = res.outputs[-1].text
        logger.info(f"FCALL FULL GENERATION: {str(gen)}")
        try:
            extraction = extract_function_calls(gen)
            if extraction:
                extractions.append(extraction)
            else:
                return None
        except Exception as e:
            print(f"EXCEPTION AT FCALLS {str(e)}")
            logger.info(f"EXCEPTION AT FCALLS {str(e)}")
            return None
        if extractions[-1]:
            print(f"FCALL RETURN: {extractions[-1]}")
            logger.info(f"FCALL RETURN: {extractions[-1]}")
            return extractions[-1]
        return None
    except Exception as e:
        print(f"AT FUNCTION CALLS:{e}")
        logger.info(f"AT FUNCTION CALLS:{e}")
        return None


@router.post("/v1/ingest")
async def upload_knowledge(file: UploadFile):
    try:
        filename = file.filename
        extension = filename.split(".")[-1].lower()

        if extension == "pdf":
            documents, metadatas, ids = await process_pdf(file)
        elif extension in ["docx"]:
            documents, metadatas, ids = await process_docx(file)

        collection = get_collection()
        collection.add(documents=documents, metadatas=metadatas, ids=ids)
        document_data = [
            {"object": {}, "doc_id": doc_id, "doc_metadata": meta}
            for doc, doc_id, meta in zip(documents, ids, metadatas)
        ]
        print(f"ingest: {document_data}")

        # Возвращение списка документов в ответе
        return JSONResponse(content={"data": document_data})
    except Exception as e:
        logger.info(str(e))


@router.get("/v1/models")
async def show_available_models():
    """Show available models. Right now we only have one model."""
    args = parse_args()
    served_model = args.model

    model_cards = [
        ModelCard(id=served_model, root=served_model, permission=[ModelPermission()])
    ]
    return ModelList(data=model_cards)
