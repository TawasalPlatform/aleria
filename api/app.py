# Adapted from
# https://github.com/lm-sys/FastChat/blob/168ccc29d3f7edc50823016105c024fe2282732a/fastchat/serve/openai_api_server.py

from pydantic import Field
from chromadb.utils import embedding_functions
import requests
import argparse
import asyncio
import codecs
import json
import time
from http import HTTPStatus
from typing import AsyncGenerator, Dict, List, Optional, Tuple, Union

import uvicorn
from fastapi import Request, FastAPI, File, UploadFile, HTTPException, Query
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse, StreamingResponse, Response
from fastapi.encoders import jsonable_encoder
from fastapi.staticfiles import StaticFiles

from vllm.engine.arg_utils import AsyncEngineArgs
from vllm.engine.async_llm_engine import AsyncLLMEngine
from vllm.engine.metrics import add_global_metrics_labels
from vllm.entrypoints.openai.protocol import (
    CompletionRequest,
    CompletionResponse,
    CompletionResponseChoice,
    CompletionResponseStreamChoice,
    CompletionStreamResponse,
    ChatCompletionRequest,
    ChatCompletionResponse,
    ChatCompletionResponseChoice,
    ChatCompletionResponseStreamChoice,
    ChatCompletionStreamResponse,
    ChatMessage,
    DeltaMessage,
    ErrorResponse,
    LogProbs,
    ModelCard,
    ModelList,
    ModelPermission,
    UsageInfo,
)
from vllm.logger import init_logger
from vllm.outputs import RequestOutput
from vllm.sampling_params import SamplingParams
from vllm.transformers_utils.tokenizer import get_tokenizer
from vllm.utils import random_uuid

import chromadb
import uuid
import fitz
import os
from concurrent.futures import ThreadPoolExecutor

from search.search_service import SearchService

from pydantic import BaseModel
from typing import List, Dict, Optional
import aiofiles
import json

from utils import generate_hermes, extract_function_calls
import asyncio

from tools import (
    search_in_stocks,
    generate_image_from_prompt,
    generate_video_from_prompt,
)
from tools import search_online, search_online_headlines


os.environ["TOKENIZERS_PARALLELISM"] = "false"

TIMEOUT_KEEP_ALIVE = 5  # seconds

logger = init_logger(__name__)
served_model = None
app = FastAPI(debug=True)

chroma_client = chromadb.PersistentClient(path="./data")


sentence_transformer_ef = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name="intfloat/multilingual-e5-large"
)
collection = chroma_client.get_or_create_collection(
    "retrievals",
    metadata={"hnsw:space": "cosine"},
    embedding_function=sentence_transformer_ef,
)

engine = None
response_role = None


def parse_args():
    parser = argparse.ArgumentParser(
        description="vLLM OpenAI-Compatible RESTful API server."
    )
    parser.add_argument("--host", type=str, default=None, help="host name")
    parser.add_argument("--port", type=int, default=8000, help="port number")
    parser.add_argument(
        "--allow-credentials", action="store_true", help="allow credentials"
    )
    parser.add_argument(
        "--allowed-origins", type=json.loads, default=["*"], help="allowed origins"
    )
    parser.add_argument(
        "--allowed-methods", type=json.loads, default=["*"], help="allowed methods"
    )
    parser.add_argument(
        "--allowed-headers", type=json.loads, default=["*"], help="allowed headers"
    )
    parser.add_argument(
        "--served-model-name",
        type=str,
        default=None,
        help="The model name used in the API. If not "
        "specified, the model name will be the same as "
        "the huggingface name.",
    )
    parser.add_argument(
        "--chat-template",
        type=str,
        default=None,
        help="The file path to the chat template, "
        "or the template in single-line form "
        "for the specified model",
    )
    parser.add_argument(
        "--response-role",
        type=str,
        default="assistant",
        help="The role name to return if " "`request.add_generation_prompt=true`.",
    )

    parser = AsyncEngineArgs.add_cli_args(parser)
    return parser.parse_args()


def get_page_text(page):
    return page.get_text()


def save_to_disk(content, directory, filename):
    """Save content to a file in the specified directory. Automatically handles both text and binary content."""
    os.makedirs(directory, exist_ok=True)
    filepath = os.path.join(directory, filename)

    # Determine if content is binary or text
    if isinstance(content, bytes):
        mode = "wb"
    elif isinstance(content, str):
        mode = "w"
    else:
        raise ValueError("Content must be either a string or bytes")

    with open(filepath, mode, encoding=None if mode == "wb" else "utf-8") as file:
        file.write(content)


async def save_to_disk_async(content, directory, filename):
    """Save content to a file in the specified directory asynchronously. Handles both text and binary content."""
    os.makedirs(directory, exist_ok=True)
    filepath = os.path.join(directory, filename)

    # Determine if content is binary or text
    if isinstance(content, bytes):
        mode = "wb"
    elif isinstance(content, str):
        mode = "w"
    else:
        raise ValueError("Content must be either a string or bytes")

    async with aiofiles.open(filepath, mode) as file:
        await file.write(content)


@app.post("/process_pdf")
async def process_pdf(file: UploadFile):
    documents, metadatas, ids = [], [], []
    file_content = file.file.read()
    await save_to_disk_async(file_content, "./data/docs", file.filename)
    with fitz.open(stream=file_content, filetype="pdf") as doc:
        for page_num in range(len(doc)):
            page = doc[page_num]
            page_text = page.get_text()
            # Генерация метаданных и идентификатора для каждой страницы
            page_id = str(uuid.uuid4())
            page_metadata = {
                "page": page_num + 1,
                "file_name": file.filename,
                "id": page_id,
            }
            documents.append(page_text)
            metadatas.append(page_metadata)
            ids.append(page_id)
    return documents, metadatas, ids


@app.post("/v1/ingest")
async def upload_knowledge(file: UploadFile, request: Request):

    # check xlsx csv -> plain text
    # check jpg png -> captions -> plain text (???)

    documents, metadatas, ids = await process_pdf(file)
    collection.add(documents=documents, metadatas=metadatas, ids=ids)

    # Создание списка документов для ответа
    document_data = [
        {"object": {}, "doc_id": doc_id, "doc_metadata": meta}
        for doc, doc_id, meta in zip(documents, ids, metadatas)
    ]

    # Возвращение списка документов в ответе
    return JSONResponse(content={"data": document_data})


@app.get("/v1/retrieval")
def get_retrieval(
    q: str = Query(..., description="Search query"),
    limit: int = Query(10, description="Results limit"),
    doc_ids: str = Query(None, description="Comma-separated document IDs"),
):
    logger.info(q, limit)

    try:
        # Разделение строки doc_ids на список идентификаторов, если она предоставлена
        doc_ids_list = doc_ids.split(",") if doc_ids else None

        if doc_ids_list:
            # Выполнение запроса с фильтрацией по doc_ids
            result = collection.query(
                query_texts=[q],
                n_results=limit,
                include=["documents"],
                where={"id": {"$in": doc_ids_list}},
            )

            return result

        return HTTPException(status_code=400, detail="doc_ids doesn't specified")
    except Exception as e:
        # Возвращение ошибки, если что-то пошло не так
        raise HTTPException(status_code=400, detail=str(e))


def create_error_response(status_code: HTTPStatus, message: str) -> JSONResponse:
    return JSONResponse(
        ErrorResponse(message=message, type="invalid_request_error").dict(),
        status_code=status_code.value,
    )


def load_chat_template(args, tokenizer):
    if args.chat_template is not None:
        try:
            with open(args.chat_template, "r") as f:
                chat_template = f.read()
        except OSError:
            # If opening a file fails, set chat template to be args to
            # ensure we decode so our escape are interpreted correctly
            chat_template = codecs.decode(args.chat_template, "unicode_escape")

        tokenizer.chat_template = chat_template
        logger.info(f"Using supplied chat template:\n{tokenizer.chat_template}")
    elif tokenizer.chat_template is not None:
        logger.info(f"Using default chat template:\n{tokenizer.chat_template}")
    else:
        logger.warning("No chat template provided. Chat API will not work.")


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_, exc):
    return create_error_response(HTTPStatus.BAD_REQUEST, str(exc))


async def check_model(request) -> Optional[JSONResponse]:
    if request.model == served_model:
        return
    ret = create_error_response(
        HTTPStatus.NOT_FOUND,
        f"The model `{request.model}` does not exist.",
    )
    return ret


async def check_length(
    request: Union[ChatCompletionRequest, CompletionRequest],
    prompt: Optional[str] = None,
    prompt_ids: Optional[List[int]] = None,
) -> Tuple[List[int], Optional[JSONResponse]]:
    assert not (prompt is None and prompt_ids is None) and not (
        prompt is not None and prompt_ids is not None
    ), "Either prompt or prompt_ids should be provided."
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


@app.get("/health")
async def health() -> Response:
    """Health check."""
    return Response(status_code=200)


@app.get("/v1/models")
async def show_available_models():
    """Show available models. Right now we only have one model."""
    model_cards = [
        ModelCard(id=served_model, root=served_model, permission=[ModelPermission()])
    ]
    return ModelList(data=model_cards)


@app.get("/v1/function_calls")
async def function_calls(messages, engine, funcs, old_tokenizer):
    """Returns function calls corresponding to input string"""
    try:
        extractions = []
        res = await generate_hermes(
            messages, engine=engine, funcs=funcs, old_tokenizer=old_tokenizer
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
            return None
        if extractions[-1]:
            logger.info(f"FCALL RETURN: {extractions[-1]}")
            return extractions[-1]
        return None
    except Exception as e:
        logger.info(f"AT FUNCTION CALLS:{e}")
        return None


def create_logprobs(
    token_ids: List[int],
    top_logprobs: Optional[List[Optional[Dict[int, float]]]] = None,
    num_output_top_logprobs: Optional[int] = None,
    initial_text_offset: int = 0,
) -> LogProbs:
    """Create OpenAI-style logprobs."""
    logprobs = LogProbs()
    last_token_len = 0
    if num_output_top_logprobs:
        logprobs.top_logprobs = []
    for i, token_id in enumerate(token_ids):
        step_top_logprobs = top_logprobs[i]
        if step_top_logprobs is not None:
            token_logprob = step_top_logprobs[token_id]
        else:
            token_logprob = None
        token = tokenizer.convert_ids_to_tokens(token_id)
        logprobs.tokens.append(token)
        logprobs.token_logprobs.append(token_logprob)
        if len(logprobs.text_offset) == 0:
            logprobs.text_offset.append(initial_text_offset)
        else:
            logprobs.text_offset.append(logprobs.text_offset[-1] + last_token_len)
        last_token_len = len(token)

        if num_output_top_logprobs:
            logprobs.top_logprobs.append(
                {
                    tokenizer.convert_ids_to_tokens(i): p
                    for i, p in step_top_logprobs.items()
                }
                if step_top_logprobs
                else None
            )
    return logprobs




def get_chunk_json(content, request_id, created_time, model_name, chunk_object_type):
    choice_data = ChatCompletionResponseStreamChoice(
        index=0, delta=DeltaMessage(content=str(content)), finish_reason=None
    )
    chunk = ChatCompletionStreamResponse(
        id=request_id,
        object=chunk_object_type,
        created=created_time,
        choices=[choice_data],
        model=model_name,
    )
    return chunk.json(exclude_unset=True, ensure_ascii=False)


async def execute_fcalls(
    fcalls, request_id, chunk_object_type, created_time, model_name, request, fdict
):
    if fcalls and (len(fcalls) < 6):
        for fcall in fcalls:
            try:
                fname = fcall["name"]
                fargs = fcall["arguments"]

                fcalls_yield = json.dumps(fcall)
                if fcalls_yield:
                    data = get_chunk_json(
                        fcalls_yield,
                        request_id,
                        created_time,
                        model_name,
                        chunk_object_type,
                    )
                    yield f"data: {data}\n\n"

                if fname == "retrieve" and getattr(request, "doc_ids", None):
                    fargs["doc_ids"] = request.doc_ids

                result = await fdict[fname](**fargs)

                if fname == "retrieve":
                    doc_ids = result["doc_ids"]
                    pages = result["pages"]
                    resp = {
                        "name": "retrieve_result",
                        "doc_ids": doc_ids,
                        "pages": pages,
                    }
                    pages_yield = json.dumps(resp)
                    pages_yield = "\n\n" + str(pages_yield) + "\n\n"
                    data = get_chunk_json(
                        pages_yield,
                        request_id,
                        created_time,
                        model_name,
                        chunk_object_type,
                    )
                    yield f"data: {data}\n\n"
                    yield str(
                        {
                            "context": result.get("context"),
                            "pages": result.get("pages"),
                            "file_names": result.get("file_names"),
                        }
                    )
                elif fname in [
                    "generate_image_from_prompt",
                    "generate_video_from_prompt",
                ]:
                    all_status_messages = []
                    async for status_message in result:
                        all_status_messages.append(status_message)
                        resp_json = json.dumps(status_message)
                        status_message = str(resp_json) + "\n"
                        data = get_chunk_json(
                            status_message,
                            request_id,
                            created_time,
                            model_name,
                            chunk_object_type,
                        )
                        yield f"data: {data}\n\n"
                    if all_status_messages:
                        yield str(all_status_messages[-1])
                else:
                    yield result
            except Exception as e:
                logger.info(f"{str(fcall)} FCALL FAILED WITH {e}")


def setup_completions(request):
    if not request.max_tokens:
        logger.info("REQUEST MAX TOKENS IS NOT SET SETTING TO 2048")
        request.max_tokens = 2048
    model_name = request.model
    request_id = f"cmpl-{random_uuid()}"
    created_time = int(time.monotonic())
    chunk_object_type = "chat.completion.chunk"
    return model_name, request_id, created_time, chunk_object_type


def setup_sampling_params(request) -> SamplingParams:
    # name, value = "presence_penalty", 0.2
    # if not getattr(request, name, None):
    #     setattr(request, name, value)
    #     logger.info(f"set {name} to {str(value)}")
    # else:
    #     logger.info(f"{name} is set to {str(getattr(request, name, None))}")

    # name, value = "frequency_penalty", 0.3
    # if not getattr(request, name, None):
    #     setattr(request, name, value)
    #     logger.info(f"set {name} to {str(value)}")
    # else:
    #     logger.info(f"{name} is set to {str(getattr(request, name, None))}")

    return SamplingParams(
        n=request.n,
        presence_penalty=request.presence_penalty,
        frequency_penalty=request.frequency_penalty,
        repetition_penalty=request.repetition_penalty,
        temperature=request.temperature,
        top_p=request.top_p,
        min_p=request.min_p,
        stop=request.stop,
        stop_token_ids=request.stop_token_ids,
        max_tokens=request.max_tokens,
        best_of=request.best_of,
        top_k=request.top_k,
        ignore_eos=request.ignore_eos,
        use_beam_search=request.use_beam_search,
        skip_special_tokens=request.skip_special_tokens,
        spaces_between_special_tokens=request.spaces_between_special_tokens,
    )


def setup_tokenizer(tokenizer, fcalls, results, user_system_prompt=None):
    fcall_report = "I doesn't have called functions yet.\n"
    if fcalls:
        fcall_report = str([a.get("name") for a in fcalls])
        fcall_report = f"I called functions: {fcall_report}\n"

    completion_results = ""
    if results:
        completion_results = (
            f"I got this info from called functions: {str(results)}\n"
        )

    if not user_system_prompt:
        user_system_prompt = "You are smart assistant"

    user_system_prompt = user_system_prompt.replace("<|im_start|>", "").replace(
        "<|im_end|>", ""
    )

    tokenizer.chat_template = (
        """<|im_start|>system\n"""
        + user_system_prompt
        + """<|im_end|>
{% for message in messages %}
{{'<|im_start|>' + message['role'] + '\n' + message['content'] + '<|im_end|>'}}
{% endfor %}
<|im_start|>assistant
My internal chain of thought, which can't be accessed by user:\n"""
        + fcall_report
        + completion_results
        + """And I need to be in character on history with user.\n"""
        + """So, my answer will be:\n"""
    )


#     tokenizer.chat_template = """{{bos_token}}"""+user_system_prompt+""" with access to the internet, user, and company database.
# """+fcall_report+"""
# """+completion_results+"""
# If the information is insufficient, inform the user and provide them with the most relevant data.
# {% for message in messages %}
# {% if message['role'] == 'user' %}
# {{'[INST] ' + message['content'] + ' [/INST]'}}
# {% elif message['role'] == 'assistant' %}
# {{message['content']}}
# {% endif %}
# {% endfor %}"""


def get_role(request) -> str:
    if request.add_generation_prompt:
        return response_role
    else:
        return request.messages[-1]["role"]


async def handle_echo(
    request, request_id, chunk_object_type, created_time, model_name, role
):
    if request.echo:
        last_msg_content = ""
        if request.messages and isinstance(request.messages, list):
            last_message = request.messages[-1]
            if last_message.get("content") and last_message.get("role") == role:
                last_msg_content = last_message["content"]

        if last_msg_content:
            for i in range(request.n):
                choice_data = ChatCompletionResponseStreamChoice(
                    index=i,
                    delta=DeltaMessage(content=last_msg_content),
                    finish_reason=None,
                )
                chunk = ChatCompletionStreamResponse(
                    id=request_id,
                    object=chunk_object_type,
                    created=created_time,
                    choices=[choice_data],
                    model=model_name,
                )
                data = chunk.json(exclude_unset=True, ensure_ascii=False)
                yield f"data: {data}\n\n"


async def handle_response_stream(
    result_generator, request, request_id, chunk_object_type, created_time, model_name
):
    # Send response for each token for each request.n (index)
    previous_texts = [""] * request.n
    previous_num_tokens = [0] * request.n
    finish_reason_sent = [False] * request.n
    # FINAL_RESPONSE = []
    async for res in result_generator:
        res: RequestOutput
        for output_index, output in enumerate(res.outputs):
            # i = output.index
            i = output_index
            if finish_reason_sent[i]:
                continue
            if output.finish_reason is None:
                delta_text = output.text[len(previous_texts[i]) :]
                previous_texts[i] = output.text
                previous_num_tokens[i] = len(output.token_ids)
                choice_data = ChatCompletionResponseStreamChoice(
                    index=i, delta=DeltaMessage(content=delta_text), finish_reason=None
                )
                chunk = ChatCompletionStreamResponse(
                    id=request_id,
                    object=chunk_object_type,
                    created=created_time,
                    choices=[choice_data],
                    model=model_name,
                )
                data = chunk.json(exclude_unset=True, ensure_ascii=False)
                yield f"data: {data}\n\n"
            else:
                logger.info("enter last token")
                prompt_tokens = len(res.prompt_token_ids)
                final_usage = UsageInfo(
                    prompt_tokens=prompt_tokens,
                    completion_tokens=previous_num_tokens[i],
                    total_tokens=prompt_tokens + previous_num_tokens[i],
                )
                choice_data = ChatCompletionResponseStreamChoice(
                    index=i, delta=[], finish_reason=output.finish_reason
                )
                chunk = ChatCompletionStreamResponse(
                    id=request_id,
                    object=chunk_object_type,
                    created=created_time,
                    choices=[choice_data],
                    model=model_name,
                )
                if final_usage is not None:
                    chunk.usage = final_usage
                data = chunk.json(
                    exclude_unset=True, exclude_none=True, ensure_ascii=False
                )
                yield f"data: {data}\n\n"
                finish_reason_sent[i] = True

@app.post("/justgen")
async def just_generate(prompt, samplingparams = None):
    if not samplingparams:
        samplingparams = SamplingParams(max_tokens=512, temperature=0.9)
    else:
        SamplingParams(**samplingparams)

    gens = []
    async for gen in engine.generate(
            prompt,
            samplingparams,
            request_id=f"cmpl-{random_uuid()}",
        ):
        gens.append(gen)
    return gens[-1].outputs[0].text

class ChatCompletionRequestWithDocs(BaseModel):
    actions: Optional[bool] = True
    doc_ids: Optional[List[str]] = None
    model: str
    messages: Union[str, List[Dict[str, str]]]
    temperature: Optional[float] = 0.7
    top_p: Optional[float] = 1.0
    n: Optional[int] = 1
    max_tokens: Optional[int] = None
    stop: Optional[Union[str, List[str]]] = Field(default_factory=list)
    stream: Optional[bool] = False
    presence_penalty: Optional[float] = 0.0
    frequency_penalty: Optional[float] = 0.0
    logit_bias: Optional[Dict[str, float]] = None
    user: Optional[str] = None
    # Additional parameters supported by vLLM
    best_of: Optional[int] = None
    top_k: Optional[int] = -1
    ignore_eos: Optional[bool] = False
    use_beam_search: Optional[bool] = False
    stop_token_ids: Optional[List[int]] = Field(default_factory=list)
    skip_special_tokens: Optional[bool] = True
    spaces_between_special_tokens: Optional[bool] = True
    add_generation_prompt: Optional[bool] = True
    echo: Optional[bool] = False
    repetition_penalty: Optional[float] = 1.0
    min_p: Optional[float] = 0.0
    
@app.post("/v1/chat/completions")
async def create_chat_completion(request: ChatCompletionRequestWithDocs):
    logger.info(f"req : {str(request)}")

    async def completion_stream_generator() -> AsyncGenerator[str, None]:
        if await check_model(request):
            logger.info("WRONG MODEL NAME")

        system_messages = [a for a in request.messages if a.get("role") == "system"]
        if system_messages:
            system_prompt = system_messages[-1].get("content")
        else:
            system_prompt = None
        logger.info(f"user system prompt: {system_prompt}")
        request.messages = [a for a in request.messages if a.get("role") != "system"]

        CONTEXT_MESSAGES = -5
        request.messages = request.messages[CONTEXT_MESSAGES:]

        for a in request.messages:
            try:
                a["content"] = a["content"].strip()
            except:
                pass

        logger.info(f"req without system messages: {request.messages}")
        model_name, request_id, created_time, chunk_object_type = setup_completions(
            request
        )

        if request.actions:
            FUNCTION_SIGNATURES = [
                search_online,
                retrieve,
                search_in_stocks,
                generate_image_from_prompt,
                generate_video_from_prompt,
            ]
            FUNCTION_MAP = {
                "search_online": search_online_headlines,
                "retrieve": retrieve,
                "search_in_stocks": search_in_stocks,
                "generate_image_from_prompt": generate_image_from_prompt,
                "generate_video_from_prompt": generate_video_from_prompt,
            }

            FCALLS_CONTEXT_MESSAGES = -3
            fcalls = await function_calls(
                request.messages[FCALLS_CONTEXT_MESSAGES:],
                engine=engine,
                funcs=FUNCTION_SIGNATURES,
                old_tokenizer=tokenizer,
            )

            results = []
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

        setup_tokenizer(tokenizer, fcalls, results, user_system_prompt=system_prompt)
        prompt = tokenizer.apply_chat_template(
            conversation=request.messages,
            tokenize=False,
        )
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
        logger.info(f"FINAL_RESULT: {FINAL_RES}")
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
        except Exception as e:
            logger.info(f"FINAL_RESULT extraction error: {str(e)}")
        yield "data: [DONE]\n\n"
    
    generator = completion_stream_generator()
    if request.stream:
        return StreamingResponse(
            generator, media_type="text/event-stream"
        )
    
    total = []
    async for res in generator:
        try:
            res = json.loads(res.split("data: ")[-1])["choices"][0]["delta"].get("content")
            total.append(res)
        except Exception as e:
            print(f'generator parse error {str(e)}')
    
    
    model_name, request_id, created_time, _ = setup_completions(request)
    total = [a for a in total if a]
    print(f'total: {total}')
    fullstr = ''.join(total)   
    choice = ChatCompletionResponseChoice(
        index=0, 
        message=ChatMessage(role='assistant',content=fullstr),
        finish_reason="stop"
    )
    chunk = ChatCompletionResponse(
        id=request_id,
        object="chat.completion",
        created=created_time,
        choices=[choice],
        model=model_name,
        usage={"prompt_tokens":0,"completion_tokens":len(total), "total_tokens":len(total)}
    )
    data = chunk.json(exclude_unset=True, ensure_ascii=False)
    return data


async def retrieve(query: str, doc_ids: List[str]) -> Optional[dict]:
    """
    Retrieves data from user database based on the given query.
    If user refers to our database or some pdf, he probably wants this.
    Can also be used with random queries to forward info on user questions like what is in my db.

    query (str): The query string for data retrieval.
    Returns:
        Optional[dict]: A dictionary containing the retrieved data.
    """
    logger.info(f"doc_ids_type: type(doc_ids)")
    if not doc_ids:
        return {"error": "You have no uploaded docs"}
    # doc_ids_list = doc_ids.split(',') if doc_ids else None
    if type(doc_ids) == str:
        logger.info("WRONG DOC_IDS TYPE STR, converting")
        doc_ids = doc_ids.split(",")
    data = collection.query(
        query_texts=[query], n_results=5, where={"id": {"$in": doc_ids}}
    )
    logger.info(data)
    THRESH = 1
    try:
        distances = list(data["distances"][0])
        documents = list(data["documents"][0])
        metas = list(data["metadatas"][0])
        pages = [a["page"] for a in metas]
        file_names = [a["file_name"] for a in metas]
        doc_ids = [a["id"] for a in metas]
        logger.info(distances, documents)
        if min(distances) < THRESH:
            doc_ids_chosen = doc_ids
            return {
                "context": str(" [DOCUMENT SEPARATOR] ".join(documents)),
                "source": "knowledge",
                "doc_ids": doc_ids_chosen,
                "distances": distances,
                "documents": documents,
                "file_names": file_names,
                "pages": pages,
            }
    except Exception as e:
        return {"error": "No relevant docs found"}


@app.post("/v1/completions")
async def create_completion(request: CompletionRequest, raw_request: Request):
    """Completion API similar to OpenAI's API.

    See https://platform.openai.com/docs/api-reference/completions/create
    for the API specification. This API mimics the OpenAI Completion API.

    NOTE: Currently we do not support the following features:
        - suffix (the language models we currently support do not support
          suffix)
        - logit_bias (to be supported by vLLM engine)
    """

    error_check_ret = await check_model(request)
    if error_check_ret is not None:
        return error_check_ret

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
        response_json = response.json(exclude_unset=True, ensure_ascii=False)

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


search_service = SearchService()


@app.get("/v1/search")
def search(request: Request, query: str, limit: int):
    content = jsonable_encoder(search_service.search(query, limit))
    return JSONResponse(content=content)


app.mount("/data", StaticFiles(directory="data"), name="data")

if __name__ == "__main__":
    args = parse_args()

    # app.add_middleware(
    #     CORSMiddleware,
    #     allow_origins=args.allowed_origins,
    #     allow_credentials=args.allow_credentials,
    #     allow_methods=args.allowed_methods,
    #     allow_headers=args.allowed_headers,
    # )

    logger.info(f"args: {args}")

    if args.served_model_name is not None:
        served_model = args.served_model_name
    else:
        served_model = args.model

    response_role = args.response_role

    engine_args = AsyncEngineArgs.from_cli_args(args)
    engine = AsyncLLMEngine.from_engine_args(engine_args)
    engine_model_config = asyncio.run(engine.get_model_config())
    max_model_len = engine_model_config.max_model_len

    # A separate tokenizer to map token IDs to strings.
    tokenizer = get_tokenizer(
        engine_model_config.tokenizer,
        tokenizer_mode=engine_model_config.tokenizer_mode,
        trust_remote_code=engine_model_config.trust_remote_code,
    )
    load_chat_template(args, tokenizer)

    # Register labels for metrics
    add_global_metrics_labels(model_name=engine_args.model)

    chroma_client.heartbeat()

    uvicorn.run(
        app,
        host=args.host,
        port=args.port,
        log_level="info",
        timeout_keep_alive=TIMEOUT_KEEP_ALIVE,
    )
