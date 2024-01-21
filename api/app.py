# Adapted from
# https://github.com/lm-sys/FastChat/blob/168ccc29d3f7edc50823016105c024fe2282732a/fastchat/serve/openai_api_server.py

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

from vllm.engine.arg_utils import AsyncEngineArgs
from vllm.engine.async_llm_engine import AsyncLLMEngine
from vllm.engine.metrics import add_global_metrics_labels
from vllm.entrypoints.openai.protocol import (
    CompletionRequest, CompletionResponse, CompletionResponseChoice,
    CompletionResponseStreamChoice, CompletionStreamResponse,
    ChatCompletionRequest, ChatCompletionResponse,
    ChatCompletionResponseChoice, ChatCompletionResponseStreamChoice,
    ChatCompletionStreamResponse, ChatMessage, DeltaMessage, ErrorResponse,
    LogProbs, ModelCard, ModelList, ModelPermission, UsageInfo)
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

from playwright.async_api import async_playwright
from serpapi import GoogleSearch
import ast

from pydantic import BaseModel, HttpUrl
from typing import List, Dict, Optional
import aiofiles
import inspect
from typing import get_type_hints
import json
import re
import xml.etree.ElementTree as ET
from copy import deepcopy


TIMEOUT_KEEP_ALIVE = 5  # seconds

logger = init_logger(__name__)
served_model = None
app = FastAPI(debug=True)

chroma_client = chromadb.PersistentClient(path="./data")

from chromadb.utils import embedding_functions
sentence_transformer_ef = embedding_functions.SentenceTransformerEmbeddingFunction(model_name="intfloat/multilingual-e5-large")
collection = chroma_client.get_or_create_collection("retrievals", metadata={ "hnsw:space": "cosine" }, embedding_function=sentence_transformer_ef)

engine = None
response_role = None

def parse_args():
    parser = argparse.ArgumentParser(
        description="vLLM OpenAI-Compatible RESTful API server.")
    parser.add_argument("--host", type=str, default=None, help="host name")
    parser.add_argument("--port", type=int, default=8000, help="port number")
    parser.add_argument("--allow-credentials",
                        action="store_true",
                        help="allow credentials")
    parser.add_argument("--allowed-origins",
                        type=json.loads,
                        default=["*"],
                        help="allowed origins")
    parser.add_argument("--allowed-methods",
                        type=json.loads,
                        default=["*"],
                        help="allowed methods")
    parser.add_argument("--allowed-headers",
                        type=json.loads,
                        default=["*"],
                        help="allowed headers")
    parser.add_argument("--served-model-name",
                        type=str,
                        default=None,
                        help="The model name used in the API. If not "
                        "specified, the model name will be the same as "
                        "the huggingface name.")
    parser.add_argument("--chat-template",
                        type=str,
                        default=None,
                        help="The file path to the chat template, "
                        "or the template in single-line form "
                        "for the specified model")
    parser.add_argument("--response-role",
                        type=str,
                        default="assistant",
                        help="The role name to return if "
                        "`request.add_generation_prompt=true`.")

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
        mode = 'wb'
    elif isinstance(content, str):
        mode = 'w'
    else:
        raise ValueError("Content must be either a string or bytes")

    with open(filepath, mode, encoding=None if mode == 'wb' else 'utf-8') as file:
        file.write(content)


async def save_to_disk_async(content, directory, filename):
    """Save content to a file in the specified directory asynchronously. Handles both text and binary content."""
    os.makedirs(directory, exist_ok=True)
    filepath = os.path.join(directory, filename)

    # Determine if content is binary or text
    if isinstance(content, bytes):
        mode = 'wb'
    elif isinstance(content, str):
        mode = 'w'
    else:
        raise ValueError("Content must be either a string or bytes")

    async with aiofiles.open(filepath, mode) as file:
        await file.write(content)


@app.post("/process_pdf")
async def process_pdf(file: UploadFile):
    documents, metadatas, ids = [], [], []
    file_content = file.file.read()
    await save_to_disk_async(file_content, './data/docs', file.filename)
    with fitz.open(stream=file_content, filetype="pdf") as doc:
        for page_num in range(len(doc)):
            page = doc[page_num]
            page_text = page.get_text()
            # Генерация метаданных и идентификатора для каждой страницы
            page_id = str(uuid.uuid4())
            page_metadata = {'page': page_num + 1, 'file_name': file.filename, 'id': page_id }
            documents.append(page_text)
            metadatas.append(page_metadata)
            ids.append(page_id)
    return documents, metadatas, ids


@app.post("/v2/ingest")
async def ingest(file: UploadFile, request:Request):
    documents, metadatas, ids = await process_pdf(file)

    documents_with_keywords = []
    for page_text in documents:
        chat_history = [
            {'role':'user','content':f'{page_text} ### Analyze the provided text, which is a chunk of pdf document. Your task is to meticulously identify and extract the 10 most pivotal words that encapsulate the essence of the document. Focus particularly on keywords that are central to the main themes or topics discussed. These could be nouns, verbs, or adjectives, and their significance should be assessed based on criteria such as frequency of occurrence, contextual importance, or their ability to succinctly summarize key concepts. This analysis aims to provide a concise overview of the document’s content, aiding in understanding its primary focus and thematic elements.'}
        ]
        res = await call_chat_completions(chat_history, request, max_tokens=256)
        keywords = str(res[0])
        documents_with_keywords.append(page_text + ' [KEYWORDS SEPARATOR] ' + keywords)

    collection.add(documents=documents_with_keywords, metadatas=metadatas, ids=ids)
    document_data = [
        {"object": {} , "doc_id": doc_id, "doc_metadata": meta}
        for doc, doc_id, meta in zip(documents_with_keywords, ids, metadatas)
    ]
    return JSONResponse(content={"data": document_data})


@app.post("/v1/ingest")
async def upload_knowledge(file: UploadFile, request:Request):
    documents, metadatas, ids = await process_pdf(file)
    collection.add(documents=documents, metadatas=metadatas, ids=ids)

    # Создание списка документов для ответа
    document_data = [
        {"object": {} , "doc_id": doc_id, "doc_metadata": meta}
        for doc, doc_id, meta in zip(documents, ids, metadatas)
    ]

    # Возвращение списка документов в ответе
    return JSONResponse(content={"data": document_data})

@app.get('/v1/retrieval')
def get_retrieval(q: str = Query(..., description="Search query"),
                  limit: int = Query(10, description="Results limit"),
                  doc_ids: str = Query(None, description="Comma-separated document IDs")):
    print(q, limit)

    try:
        # Разделение строки doc_ids на список идентификаторов, если она предоставлена
        doc_ids_list = doc_ids.split(',') if doc_ids else None

        if doc_ids_list:
            # Выполнение запроса с фильтрацией по doc_ids
            result = collection.query(
                query_texts=[q],
                n_results=limit,
                include=["documents"],
                where={"id": {"$in": doc_ids_list}}
            )

            return result

        return HTTPException(status_code=400, detail="doc_ids doesn't specified")
    except Exception as e:
        # Возвращение ошибки, если что-то пошло не так
        raise HTTPException(status_code=400, detail=str(e))

def create_error_response(status_code: HTTPStatus,
                          message: str) -> JSONResponse:
    return JSONResponse(ErrorResponse(message=message,
                                      type="invalid_request_error").dict(),
                        status_code=status_code.value)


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
        logger.info(
            f"Using supplied chat template:\n{tokenizer.chat_template}")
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
    prompt_ids: Optional[List[int]] = None
) -> Tuple[List[int], Optional[JSONResponse]]:
    assert (not (prompt is None and prompt_ids is None)
            and not (prompt is not None and prompt_ids is not None)
            ), "Either prompt or prompt_ids should be provided."
    input_ids = prompt_ids if prompt_ids is not None else tokenizer(
        prompt).input_ids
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
        ModelCard(id=served_model,
                  root=served_model,
                  permission=[ModelPermission()])
    ]
    return ModelList(data=model_cards)

def get_type_name(t):
    name = str(t)
    if "list" in name or "dict" in name:
        return name
    else:
        return t.__name__

def serialize_function_to_json(func):
    signature = inspect.signature(func)
    type_hints = get_type_hints(func)
    function_info = {
        "name": func.__name__,
        "description": func.__doc__,
        "parameters": {
            "type": "object",
            "properties": {}
        },
        "returns": type_hints.get('return', 'void').__name__
    }
    for name, _ in signature.parameters.items():
        param_type = get_type_name(type_hints.get(name, type(None)))
        function_info["parameters"]["properties"][name] = {"type": param_type}
    return json.dumps(function_info, indent=2)

@app.get("/auto_function")
async def auto_function(input_seq:str):
    prompt = f"""<|im_start|>system
You can only answer with python code. You are smartest code AI. 
Try to help user by writing python code, which will be executed via exec().
Provide only code, without anything else. If there is no code needed to solve this problem print something funny.
The code you write will be executed and results will be given to the user.
You have access to this functions:
{serialize_function_to_json(retrieve)}
{serialize_function_to_json(easy_search)}
You can call them directly.
<|im_start|>user
{input_seq}
Please answer with python code only.<|im_end|>
<|im_start|>assistant\n"""
    gens = []
    async for gen in engine.generate(prompt, SamplingParams(max_tokens=2048, temperature=0.1), request_id=f"cmpl-{random_uuid()}"):
        gens.append(gen)
    out = gens[-1].outputs[0].text
    print(out)
    
    prompt = f"""<|im_start|>system
You can only answer with 0 or 1. 1 means script is safe to execute, 0 means it can potentially harm files or something.
Code will be executed directly, so consider any file operations, installations, deletions, harmful.
<|im_start|>user
is this code safe to execute via eval? answer with 0 or 1, where 1 is safe, 0 is harmful.
{out}<|im_end|>
<|im_start|>assistant\n""" 
    gens = []
    async for gen in engine.generate(prompt, SamplingParams(max_tokens=8, temperature=0.1), request_id=f"cmpl-{random_uuid()}"):
        gens.append(gen)
    out2 = gens[-1].outputs[0].text
    print(out2)
    
    try:
        if int(str(out2).split()[0]):
            return({'is_safe_to_run':True, 'code':out})
        else:
            return({'is_safe_to_run':False, 'code':out})
    except Exception as e:
        print(e)
        return(f'FAIL: {e}')
    
async def generate_hermes(input_seq):
    fn = """{"name": "function_name", "arguments": {"arg_1": "value_1", "arg_2": value_2, ...}}"""
    prompt = f"""<|im_start|>system
You are AI helper, you have access to this function:
{serialize_function_to_json(retrieve)}
{serialize_function_to_json(search_online)}
To use them respond with:
<multiplefunctions>
    <functioncall> {fn} </functioncall>
    ..
</multiplefunctions>
Do not search_online if you can answer by yourself. Say [NONEED] instead.
Do not retrieve if no keys (ids) provided.
If you can answer yourself, say [NONEED].
Answer with either function calls or [NONEED].<|im_end|>
<|im_start|>user
{input_seq}<|im_end|>
<|im_start|>assistant\n"""
    gens = []
    async for gen in engine.generate(prompt, SamplingParams(max_tokens=256, temperature=0.1), request_id=f"cmpl-{random_uuid()}"):
        gens.append(gen)
    print(gens[-1])
    if not gens:
        print('LIST OF GENERATIONS FOR FUNCTION CALLS EMPTY')
    return gens[-1]
    
def extract_function_calls(completion):
    completion = completion.strip()
    pattern = r"(<multiplefunctions>(.*?)</multiplefunctions>)"
    match = re.search(pattern, completion, re.DOTALL)
    if not match:
        return None
    multiplefn = match.group(1)
    root = ET.fromstring(multiplefn)
    functions = root.findall("functioncall")
    return [json.loads(fn.text) for fn in functions]

get_token_len = lambda x: len(tokenizer(x)['input_ids'])

@app.get("/v1/function_calls")
async def function_calls(input_string:str):
    """Returns function calls corresponding to input string"""
    gens = []
    extractions = []
    # context = ''
    MAXLEN = 2000
    TRIES = 1
    for i in range(TRIES):
        # if gens:
        #     context = f'[gen {i}]'.join(gens)
        #     if get_token_len(context) > MAXLEN:
        #         print('ALERT MAX TOKEN LEN REACHED CROPPING CONTEXT')
        #         context = tokenizer.decode(tokenizer(context)['input_ids'][:MAXLEN-2])
        # if 'NONEED' in context:
        #     return extractions[-1]
        # if context != '':
        #     input_string = context + ' [CONTEXT SEP] ' + input_string
        res = await generate_hermes(input_string)
        gen = res.outputs[0].text
        gens.append(gen)
        print(gen)
        try:
            extraction = extract_function_calls(gen)
            print(extraction)
            if extraction:
                logger.info(str(extraction))
                extractions.append(extraction)
            else: return ['NONEED']
        except Exception as e:
            print(e)
            return ['NONEED']
    print(extractions[-1])
    if extractions[-1]: return extractions[-1]
    return ['NONEED']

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
            logprobs.text_offset.append(logprobs.text_offset[-1] +
                                        last_token_len)
        last_token_len = len(token)

        if num_output_top_logprobs:
            logprobs.top_logprobs.append({
                tokenizer.convert_ids_to_tokens(i): p
                for i, p in step_top_logprobs.items()
            } if step_top_logprobs else None)
    return logprobs


@app.post("/v1/chat/completions")
async def create_chat_completion(request: ChatCompletionRequest,
                                 raw_request: Request):
    """Completion API similar to OpenAI's API.

    See  https://platform.openai.com/docs/api-reference/chat/create
    for the API specification. This API mimics the OpenAI ChatCompletion API.

    NOTE: Currently we do not support the following features:
        - function_call (Users should implement this by themselves)
        - logit_bias (to be supported by vLLM engine)
    """
    if hasattr(request, 'tools'):
        retrieval_tool = next((tool for tool in request.tools if tool["type"] == "retrieval"), None)
        if retrieval_tool and "doc_ids" in retrieval_tool:
            doc_ids = retrieval_tool["doc_ids"]
            try:
                lastMessage = request.messages[-1]["content"]

                retrieval_result = collection.query(
                    query_texts=[lastMessage],
                    n_results=3,
                    include=["documents"],
                    where={"id": {"$in": doc_ids}}
                )

                # Вставка текста документов в запрос
                retrieval_content = "\n".join(retrieval_result['documents'])

                # Модификация последнего сообщения пользователя, добавляя контекст извлеченных документов
                if isinstance(request.messages, list) and request.messages:
                    request.messages[-1]["content"] = 'Context:\n' + retrieval_content + "\n" + request.messages[-1]["content"]

            except Exception as e:
                raise HTTPException(status_code=400, detail=str(e))

    error_check_ret = await check_model(request)
    if error_check_ret is not None:
        return error_check_ret

    if request.logit_bias is not None and len(request.logit_bias) > 0:
        # TODO: support logit_bias in vLLM engine.
        return create_error_response(HTTPStatus.BAD_REQUEST,
                                     "logit_bias is not currently supported")

    try:
        prompt = tokenizer.apply_chat_template(
            conversation=request.messages,
            tokenize=False,
            add_generation_prompt=request.add_generation_prompt)
    except Exception as e:
        logger.error(f"Error in applying chat template from request: {str(e)}")
        return create_error_response(HTTPStatus.BAD_REQUEST, str(e))

    token_ids, error_check_ret = await check_length(request, prompt=prompt)
    if error_check_ret is not None:
        return error_check_ret

    model_name = request.model
    request_id = f"cmpl-{random_uuid()}"
    created_time = int(time.monotonic())
    chunk_object_type = "chat.completion.chunk"
    try:
        spaces_between_special_tokens = request.spaces_between_special_tokens
        sampling_params = SamplingParams(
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
            spaces_between_special_tokens=spaces_between_special_tokens,
        )
    except ValueError as e:
        return create_error_response(HTTPStatus.BAD_REQUEST, str(e))

    result_generator = engine.generate(prompt, sampling_params, request_id,
                                       token_ids)

    def get_role() -> str:
        if request.add_generation_prompt:
            return response_role
        else:
            return request.messages[-1]["role"]

    async def completion_stream_generator() -> AsyncGenerator[str, None]:
        # Send first response for each request.n (index) with the role
        role = get_role()
        for i in range(request.n):
            choice_data = ChatCompletionResponseStreamChoice(
                index=i, delta=DeltaMessage(role=role), finish_reason=None)
            chunk = ChatCompletionStreamResponse(id=request_id,
                                                 object=chunk_object_type,
                                                 created=created_time,
                                                 choices=[choice_data],
                                                 model=model_name)
            data = chunk.json(exclude_unset=True, ensure_ascii=False)
            yield f"data: {data}\n\n"

        # Send response to echo the input portion of the last message
        if request.echo:
            last_msg_content = ""
            if request.messages and isinstance(
                    request.messages, list) and request.messages[-1].get(
                        "content") and request.messages[-1].get(
                            "role") == role:
                last_msg_content = request.messages[-1]["content"]
            if last_msg_content:
                for i in range(request.n):
                    choice_data = ChatCompletionResponseStreamChoice(
                        index=i,
                        delta=DeltaMessage(content=last_msg_content),
                        finish_reason=None)
                    chunk = ChatCompletionStreamResponse(
                        id=request_id,
                        object=chunk_object_type,
                        created=created_time,
                        choices=[choice_data],
                        model=model_name)
                    data = chunk.json(exclude_unset=True, ensure_ascii=False)
                    yield f"data: {data}\n\n"

        # Send response for each token for each request.n (index)
        previous_texts = [""] * request.n
        previous_num_tokens = [0] * request.n
        finish_reason_sent = [False] * request.n
        async for res in result_generator:
            res: RequestOutput
            for output in res.outputs:
                i = output.index

                if finish_reason_sent[i]:
                    continue

                if output.finish_reason is None:
                    # Send token-by-token response for each request.n
                    delta_text = output.text[len(previous_texts[i]):]
                    previous_texts[i] = output.text
                    previous_num_tokens[i] = len(output.token_ids)
                    choice_data = ChatCompletionResponseStreamChoice(
                        index=i,
                        delta=DeltaMessage(content=delta_text),
                        finish_reason=None)
                    chunk = ChatCompletionStreamResponse(
                        id=request_id,
                        object=chunk_object_type,
                        created=created_time,
                        choices=[choice_data],
                        model=model_name)
                    data = chunk.json(exclude_unset=True, ensure_ascii=False)
                    yield f"data: {data}\n\n"
                else:
                    # Send the finish response for each request.n only once
                    prompt_tokens = len(res.prompt_token_ids)
                    final_usage = UsageInfo(
                        prompt_tokens=prompt_tokens,
                        completion_tokens=previous_num_tokens[i],
                        total_tokens=prompt_tokens + previous_num_tokens[i],
                    )
                    choice_data = ChatCompletionResponseStreamChoice(
                        index=i, delta=[], finish_reason=output.finish_reason)
                    chunk = ChatCompletionStreamResponse(
                        id=request_id,
                        object=chunk_object_type,
                        created=created_time,
                        choices=[choice_data],
                        model=model_name)
                    if final_usage is not None:
                        chunk.usage = final_usage
                    data = chunk.json(exclude_unset=True,
                                      exclude_none=True,
                                      ensure_ascii=False)
                    yield f"data: {data}\n\n"
                    finish_reason_sent[i] = True
        # Send the final done message after all response.n are finished
        yield "data: [DONE]\n\n"

    async def completion_full_generator():
        final_res: RequestOutput = None
        async for res in result_generator:
            if await raw_request.is_disconnected():
                # Abort the request if the client disconnects.
                await engine.abort(request_id)
                return create_error_response(HTTPStatus.BAD_REQUEST,
                                             "Client disconnected")
            final_res = res
        assert final_res is not None

        choices = []
        role = get_role()
        for output in final_res.outputs:
            choice_data = ChatCompletionResponseChoice(
                index=output.index,
                message=ChatMessage(role=role, content=output.text),
                finish_reason=output.finish_reason,
            )
            choices.append(choice_data)

        if request.echo:
            last_msg_content = ""
            if request.messages and isinstance(
                    request.messages, list) and request.messages[-1].get(
                        "content") and request.messages[-1].get(
                            "role") == role:
                last_msg_content = request.messages[-1]["content"]

            for choice in choices:
                full_message = last_msg_content + choice.message.content
                choice.message.content = full_message

        num_prompt_tokens = len(final_res.prompt_token_ids)
        num_generated_tokens = sum(
            len(output.token_ids) for output in final_res.outputs)
        usage = UsageInfo(
            prompt_tokens=num_prompt_tokens,
            completion_tokens=num_generated_tokens,
            total_tokens=num_prompt_tokens + num_generated_tokens,
        )
        response = ChatCompletionResponse(
            id=request_id,
            created=created_time,
            model=model_name,
            choices=choices,
            usage=usage,
        )

        return response

    # Streaming response
    if request.stream:
        return StreamingResponse(completion_stream_generator(),
                                 media_type="text/event-stream")
    else:
        return await completion_full_generator()
    
    
# @app.post("/v3/chat/completions")
# async def create_chat_completion_v3(request: ChatCompletionRequest,
#                                  raw_request: Request, doc_ids: Optional[str] = None):

@app.post("/v2/chat/completions")
async def create_chat_completion_v2(request: ChatCompletionRequest,
                                 raw_request: Request, doc_ids: Optional[str] = None):
    """Completion API similar to OpenAI's API.

    See  https://platform.openai.com/docs/api-reference/chat/create
    for the API specification. This API mimics the OpenAI ChatCompletion API.

    NOTE: Currently we do not support the following features:
        - function_call (Users should implement this by themselves)
        - logit_bias (to be supported by vLLM engine)
    """    
    async def completion_stream_generator() -> AsyncGenerator[str, None]:
        error_check_ret = await check_model(request)
        if error_check_ret: 
            print('WRONG MODEL NAME')
        
        model_name = request.model
        request_id = f"cmpl-{random_uuid()}"
        created_time = int(time.monotonic())
        chunk_object_type = "chat.completion.chunk"
        
        if not request.max_tokens:
            request.max_tokens = 256
        
        spaces_between_special_tokens = request.spaces_between_special_tokens
        sampling_params = SamplingParams(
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
            spaces_between_special_tokens=spaces_between_special_tokens,
        )

        try:
            choice_data = ChatCompletionResponseStreamChoice(
                        index=0,
                delta=DeltaMessage(content="Analysing request...\n\n"),
                finish_reason=None)
            chunk = ChatCompletionStreamResponse(
                id=request_id,
                object=chunk_object_type,
                created=created_time,
                choices=[choice_data],
                model=model_name)
            data = chunk.json(exclude_unset=True, ensure_ascii=False)
            print(data)
            yield f"data: {data}\n\n"
            fcalls = await function_calls(request.messages) #should be fcalls = await function_calls(request.messages[-1]['content'])
        except:
            fcalls = None      
        
        fdict = {
            'retrieve':retrieve_onlystr,
            'search_online':easy_search
        }
        
        beatiful_names = {
            'retrieve':'Searching in database...\n\n',
            'search_online':'Searching online...\n\n'
        }
        
        results = []
        if len(fcalls) < 3:
            for fcall in fcalls:
                try:
                    choice_data = ChatCompletionResponseStreamChoice(
                        index=0,
                        delta=DeltaMessage(content=str(beatiful_names[fcall['name']])),
                        finish_reason=None)
                    chunk = ChatCompletionStreamResponse(
                        id=request_id,
                        object=chunk_object_type,
                        created=created_time,
                        choices=[choice_data],
                        model=model_name)
                    
                    data = chunk.json(exclude_unset=True, ensure_ascii=False)
                    print(data)
                    yield f"data: {data}\n\n"
                    
                    print(f"CALLING {fcall}")
                    fname = fcall['name']
                    fargs = fcall['arguments']
                    if fname == 'search_online':
                        fargs['request'] = raw_request
                    if fname == 'retrieve':
                        if doc_ids:
                            fargs['doc_ids'] = doc_ids
                    result = await fdict[fname](**fargs)
                    print(result)
                    results.append(result)
                    
                    choice_data = ChatCompletionResponseStreamChoice(
                        index=0,
                        delta=DeltaMessage(content=str(result)),
                        finish_reason=None)
                    chunk = ChatCompletionStreamResponse(
                        id=request_id,
                        object=chunk_object_type,
                        created=created_time,
                        choices=[choice_data],
                        model=model_name)
                    data = chunk.json(exclude_unset=True, ensure_ascii=False)
                    print(data)
                    yield f"data: {data}\n\n"
                    
                    print(f"COMPLETE {fcall}")
                except Exception as e:
                    print(e)
        results = [a for a in results if a]
        print('results of funccalls')
        print(results)
        
        fcalls = None
        try:
            fcalls = '\n\n'.join(results)
            print('PREFIX PROMPT')
            print(fcalls)
        except:
            pass
        
        try:  
            if fcalls:
                # conversation = request.messages
                # conversation.append({'role':'fcalls','content':str(fcalls)})
                temp_tokenizer = deepcopy(tokenizer)
                temp_tokenizer.chat_template = "<|im_start|>system\nBe kind and neutral. Try to help users. Use info messages to build your answers if they are present.<|im_end|>\n" + "{% for message in messages %}{{'<|im_start|>' + message['role'] + '\n' + message['content'] + '<|im_end|>' + '\n'}}{% endfor %}" + f"<|im_start|>assistant\n based on {fcalls} i will summarize:\n"
                prompt = temp_tokenizer.apply_chat_template(
                    conversation=request.messages,
                    tokenize=False,
                    add_generation_prompt=False)
                del(temp_tokenizer)
            else:
                temp_tokenizer = deepcopy(tokenizer)
                temp_tokenizer.chat_template = "<|im_start|>system\nYou are the smatrest AI in the world. Try to help users.<|im_end|>\n" + "{% for message in messages %}{{'<|im_start|>' + message['role'] + '\n' + message['content'] + '<|im_end|>' + '\n'}}{% endfor %}<|im_start|>assistant\n"
                prompt = temp_tokenizer.apply_chat_template(
                    conversation=request.messages,
                    tokenize=False,
                    add_generation_prompt=False)
                del(temp_tokenizer)
            
        except Exception as e:
            logger.error(f"Error in applying chat template from request: {str(e)}")

        token_ids, error_check_ret = await check_length(request, prompt=prompt)
        result_generator = engine.generate(prompt, sampling_params, request_id,
                                        token_ids)

        def get_role() -> str:
            if request.add_generation_prompt:
                return response_role
            else:
                return request.messages[-1]["role"]

        role = get_role()
        
        # for i in range(10):
        #     choice_data = ChatCompletionResponseStreamChoice(
        #         index=0, delta=DeltaMessage(role=role, content=f'kek_{i}'), finish_reason=None)
        #     chunk = ChatCompletionStreamResponse(id=request_id,
        #                                          object=chunk_object_type,
        #                                          created=created_time,
        #                                          choices=[choice_data],
        #                                          model=model_name)
        #     data = chunk.json(exclude_unset=True, ensure_ascii=False)
        #     yield f"data: {data}\n\n"
        
        for i in range(request.n):
            choice_data = ChatCompletionResponseStreamChoice(
                index=i, delta=DeltaMessage(role=role), finish_reason=None)
            chunk = ChatCompletionStreamResponse(id=request_id,
                                                object=chunk_object_type,
                                                created=created_time,
                                                choices=[choice_data],
                                                model=model_name)
            data = chunk.json(exclude_unset=True, ensure_ascii=False)
            yield f"data: {data}\n\n"

        # Send response to echo the input portion of the last message
        if request.echo:
            last_msg_content = ""
            if request.messages and isinstance(
                    request.messages, list) and request.messages[-1].get(
                        "content") and request.messages[-1].get(
                            "role") == role:
                last_msg_content = request.messages[-1]["content"]
            if last_msg_content:
                for i in range(request.n):
                    choice_data = ChatCompletionResponseStreamChoice(
                        index=i,
                        delta=DeltaMessage(content=last_msg_content),
                        finish_reason=None)
                    chunk = ChatCompletionStreamResponse(
                        id=request_id,
                        object=chunk_object_type,
                        created=created_time,
                        choices=[choice_data],
                        model=model_name)
                    data = chunk.json(exclude_unset=True, ensure_ascii=False)
                    yield f"data: {data}\n\n"

        # Send response for each token for each request.n (index)
        previous_texts = [""] * request.n
        previous_num_tokens = [0] * request.n
        finish_reason_sent = [False] * request.n
        async for res in result_generator:
            res: RequestOutput
            for output in res.outputs:
                i = output.index

                if finish_reason_sent[i]:
                    continue
                # самый базовый случай
                if output.finish_reason is None:
                    # Send token-by-token response for each request.n
                    delta_text = output.text[len(previous_texts[i]):]
                    previous_texts[i] = output.text
                    previous_num_tokens[i] = len(output.token_ids)
                    choice_data = ChatCompletionResponseStreamChoice(
                        index=i,
                        delta=DeltaMessage(content=delta_text),
                        finish_reason=None)
                    chunk = ChatCompletionStreamResponse(
                        id=request_id,
                        object=chunk_object_type,
                        created=created_time,
                        choices=[choice_data],
                        model=model_name)
                    data = chunk.json(exclude_unset=True, ensure_ascii=False)
                    yield f"data: {data}\n\n"
                else:
                    # Send the finish response for each request.n only once
                    print('enter last token')
                    prompt_tokens = len(res.prompt_token_ids)
                    final_usage = UsageInfo(
                        prompt_tokens=prompt_tokens,
                        completion_tokens=previous_num_tokens[i],
                        total_tokens=prompt_tokens + previous_num_tokens[i],
                    )
                    choice_data = ChatCompletionResponseStreamChoice(
                        index=i, delta=[], finish_reason=output.finish_reason)
                    chunk = ChatCompletionStreamResponse(
                        id=request_id,
                        object=chunk_object_type,
                        created=created_time,
                        choices=[choice_data],
                        model=model_name)
                    if final_usage is not None:
                        chunk.usage = final_usage
                    data = chunk.json(exclude_unset=True,
                                    exclude_none=True,
                                    ensure_ascii=False)
                    print(data)
                    yield f"data: {data}\n\n"
                    finish_reason_sent[i] = True
        # Send the final done message after all response.n are finished
        yield "data: [DONE]\n\n"

    # async def completion_full_generator():
        # final_res: RequestOutput = None
        # result_generator = None
        # async for res in result_generator:
        #     if await raw_request.is_disconnected():
        #         # Abort the request if the client disconnects.
        #         await engine.abort(request_id)
        #         return create_error_response(HTTPStatus.BAD_REQUEST,
        #                                      "Client disconnected")
        #     final_res = res
        # assert final_res is not None

        # choices = []
        # role = get_role()
        # for output in final_res.outputs:
        #     choice_data = ChatCompletionResponseChoice(
        #         index=output.index,
        #         message=ChatMessage(role=role, content=output.text),
        #         finish_reason=output.finish_reason,
        #     )
        #     choices.append(choice_data)

        # if request.echo:
        #     last_msg_content = ""
        #     if request.messages and isinstance(
        #             request.messages, list) and request.messages[-1].get(
        #                 "content") and request.messages[-1].get(
        #                     "role") == role:
        #         last_msg_content = request.messages[-1]["content"]

        #     for choice in choices:
        #         full_message = last_msg_content + choice.message.content
        #         choice.message.content = full_message

        # num_prompt_tokens = len(final_res.prompt_token_ids)
        # num_generated_tokens = sum(
        #     len(output.token_ids) for output in final_res.outputs)
        # usage = UsageInfo(
        #     prompt_tokens=num_prompt_tokens,
        #     completion_tokens=num_generated_tokens,
        #     total_tokens=num_prompt_tokens + num_generated_tokens,
        # )
        # response = ChatCompletionResponse(
        #     id=request_id,
        #     created=created_time,
        #     model=model_name,
        #     choices=choices,
        #     usage=usage,
        # )

        # return response

    # Streaming response
    if request.stream:
        print('STREAM REQUESTED')
        return StreamingResponse(completion_stream_generator(),
                                 media_type="text/event-stream")
    else:
        print('NO STREAM')
        # return await completion_full_generator()



async def call_chat_completions(chat_history, request, max_tokens=256, temperature=0.1):
    data = {
        "model": served_model,
        "messages": chat_history,
        "temperature": temperature,
        "max_tokens": max_tokens,
        "n": 1,
    }
    r = await create_chat_completion(ChatCompletionRequest(**data), request)
    generated_texts = [choice.message.content for choice in r.choices]
    return generated_texts

class SearchResult(BaseModel):
    position: int
    link: HttpUrl
    title: str
    snippet: str
    def get_prompt(self):
        return f'Snippet: {self.snippet}\nTitle: {self.title}\nPosition: {self.position}'

@app.get("/v2/search")
async def search_online(query: str) -> List:
    """
    Searches data online via serpapi may take long time to complete.
    query (str): The query string for online search.
    Returns:
        List: A list of organic search result links.
    """
    search = GoogleSearch({
        "api_key": "56f86065b4ef67d084b618aca83a19620aecf972550c100d96ff0b8445938fa0",
        "q": query,
    }).get_dict()
    sr = [SearchResult(**a) for a in search['organic_results']]
    return sr

@app.post("/rerank_search")
async def rerank_search(search_result:List[SearchResult], query, request:Request):
    """
    Reranks searchresults based on relevance to query
    """
    res = await call_chat_completions([
        {'role':'user','content':f'{[a.get_prompt() for a in search_result]} ### EXTRACT 3 POSITIONS OF OBJECTS MOST RELEVANT TO {query} FORMAT YOUR ANSWER AS PYTHON LIST OF INTEGERS',}
    ], request, max_tokens = 32)
    try:
        choice = ast.literal_eval(res[0])
        linkslist = [a.link for a in search_result if a.position in choice]
        return {'choice': choice, 'links': linkslist}
    except:
        print('LIST EVAL FAIL, RETURN FIRST 3')
        linkslist = [a.link for a in search_result if a.position in [1,2,3]]
        return {'choice': res[0], 'links': linkslist}

@app.get("/v2/easy_search")
async def easy_search(query: str, request:Request)->str:
    """returns summary of internet searches about query
    query: any string"""
    
    
    search = await search_online(query)
    print(search)
    print(type(search))
    
    search_reranked = await rerank_search(search, query, request)
    print(search_reranked)
    print(type(search_reranked))
    
    summary = await summarize_search_v2(query, search_reranked['links'], request)
    print(summary)
    print(type(summary))
    
    # return 'NVIDIA MADE VIDEOCARD 9999GTX 3000 ITS SUPER VERY VERY VERY IMPORTANT FOR ANY TOPIC'
    
    return summary

@app.post("/v2/summarize_search")
async def summarize_search_v2(query:str, links:List[str], request:Request):
    try:
        print(links)
        if links:
            webtexts = []
            for link in links:
                try:
                    content = None
                    async with async_playwright() as playwright:
                        browser = await playwright.chromium.launch(headless=True)
                        page = await browser.new_page()
                        await page.goto(link)
                        content = await page.evaluate("() => document.body.innerText")
                    if content:
                        webtexts.append(content)
                        print(f'{link} parsed successfully')
                        print(content)
                except Exception as e:
                    print(f'FAILED {link}')
                    print(e)
            if webtexts:
                summaries = []
                for text in webtexts:
                    # if get_token_len(text) > 2048: #USE FOR SPEED BRO
                    #     print('TEXT CROPPED')
                    #     text = tokenizer.decode(tokenizer(text)['input_ids'][:2048], skip_special_tokens=True)
                    res = await call_chat_completions([ #REWRITE USING ENGINE
                        {'role':'user','content':f"{text} summarize the key points relevant to '{query}'."}
                    ], request, max_tokens=1024)
                    summaries.append(res[-1])
                context = '\n\n'.join(summaries)
                return context
    except Exception as e:
        print(e)
        return {'query':query,'links':links,'r':request}

@app.post("/summarize_search")
async def summarize_search(query:str, links:List[str], request:Request):
    try:
        print(links)
        if links:
            webtexts = []
            for link in links:
                try:
                    content = None
                    async with async_playwright() as playwright:
                        browser = await playwright.chromium.launch(headless=True)
                        page = await browser.new_page()
                        await page.goto(link)
                        content = await page.evaluate("() => document.body.innerText")
                    if content:
                        webtexts.append(content)
                        print(f'{link} parsed successfully')
                        print(content)
                except Exception as e:
                    print(f'FAILED {link}')
                    print(e)
            webtexts = ' [DOCEND] '.join(webtexts)

            MAX_TOKENS = 2048
            tokens = tokenizer(webtexts)['input_ids']
            if len(tokens) > MAX_TOKENS:
                webtexts = tokenizer.decode(tokens[:MAX_TOKENS], skip_special_tokens=True)
                print('webtexts CROPPED')
            print(f'webtexts: {webtexts}')

            res = await call_chat_completions([
                {'role':'user','content':f"Based on the information provided: '{webtexts}', summarize the key points relevant to: '{query}'. Generate as much relevant data as possible."}
            ], request, max_tokens=8192)
            return res[0]
    except:
        return {'query':query,'links':links,'r':request}


@app.get("/v2/retrieve")
async def retrieve(query: str, doc_ids: str) -> Optional[dict]:
    """
    Retrieves data based on the given query and doc_ids.
    If doc_ids are not provided result will be None.
    query (str): The query string for data retrieval.
    doc_ids (str): The comma separated document IDs to be considered in the retrieval process.
    Returns:
        Optional[dict]: A dictionary containing the retrieved data, or None if an error occurs.
    """
    if not doc_ids:
        return None
    doc_ids_list = doc_ids.split(',') if doc_ids else None
    data = collection.query(
        query_texts=[query],
        n_results=5,
        where={"id": {"$in": doc_ids_list}}
    )
    print(data)
    THRESH = 0.2
    try:
        distances = list(data['distances'][0])
        documents = list(data['documents'][0])
        print(distances, documents)
        if (min(distances) < THRESH):
            doc_ids_chosen = [a['id'] for a in data['metadatas'][0]]
            return {"context":str(' [DOCUMENT SEPARATOR] '.join(documents)), 'source': 'knowledge', 'doc_ids': doc_ids_chosen, 'distances':distances}
    except:
        return None
    
async def retrieve_onlystr(query: str, doc_ids: str) -> Optional[dict]:
    """
    Retrieves data based on the given query and doc_ids.
    If doc_ids are not provided result will be None.
    query (str): The query string for data retrieval.
    doc_ids (str): The comma separated document IDs to be considered in the retrieval process.
    Returns:
        Optional[dict]: A dictionary containing the retrieved data, or None if an error occurs.
    """
    if not doc_ids:
        return 'You have no accessable documents.'
    doc_ids_list = doc_ids.split(',') if doc_ids else None
    data = collection.query(
        query_texts=[query],
        n_results=5,
        where={"id": {"$in": doc_ids_list}}
    )
    try:
        documents = list(data['documents'][0])
        retstr = ' [DOCUMENT SEPARATOR] '.join(documents) 
        print(f"returninf {retstr}")
        return retstr
    except:
        return 'Nothing found.'

@app.get("/needs_search")
async def needs_search(query, request:Request):
    fewshot = [
        {"role":"user","content":"Your knowledge cut-off is April 2024. If my request is fresher than your cut-off, reply with 'true', if you have answer, reply with 'false'. Do you need to search online to answer who is president of Russia? Answer with 'true' if yes or 'false' if no."},
        {"role":"assistant","content":"true"},
        {"role":"user","content":"Correct. Is my question 'what is space' fresher than your cut-off? Answer with 'true' if yes or 'false' if no."},
        {"role":"assistant","content":"false"},
        {"role":"user","content":"Correct. Is my question 'who is what is newest game releases' fresher than your cut-off? Answer with 'true' if yes or 'false' if no."},
        {"role":"assistant","content":"true"},
        {"role":"user","content":"Correct. Is my question 'mass of sun' fresher than your cut-off? Answer with 'true' if yes or 'false' if no."},
        {"role":"assistant","content":"false"},
        {"role":"user","content":"Correct. Is my question 'what do i need to do if my partner dont want to talk with me' fresher than your cut-off? Answer with 'true' if yes or 'false' if no."},
        {"role":"assistant","content":"false"},
        {"role":"user","content":"Correct. Is my question 'nvidia news 2024 january' fresher than your cut-off? Answer with 'true' if yes or 'false' if no."},
        {"role":"assistant","content":"true"},
        {"role":"user","content":f"Is my question '{query}' fresher than your cut-off? Answer with 'true' if yes or 'false' if no."}
    ]
    needsearch = await call_chat_completions(fewshot, request, max_tokens = 8)
    try:
        return int('true' in needsearch[0].lower())
    except:
        return 0

@app.get("/v1/context")
async def get_context(query: str, request: Request, doc_ids: str = Query(None, description="Comma-separated document IDs")):
    res = await retrieve(query, doc_ids)
    if res: return res
    needsearch = await needs_search(query, request)
    if needsearch:
        search = await search_online(query)
        rerank = await rerank_search(search, query, request)
        links = rerank['links']
        summary = await summarize_search(query, links, request)
        return {'context': summary, 'source': 'web'}
    return {'context': None, 'source': None}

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
        return create_error_response(HTTPStatus.BAD_REQUEST,
                                     "suffix is not currently supported")

    if request.logit_bias is not None and len(request.logit_bias) > 0:
        # TODO: support logit_bias in vLLM engine.
        return create_error_response(HTTPStatus.BAD_REQUEST,
                                     "logit_bias is not currently supported")

    model_name = request.model
    request_id = f"cmpl-{random_uuid()}"

    use_token_ids = False
    if isinstance(request.prompt, list):
        if len(request.prompt) == 0:
            return create_error_response(HTTPStatus.BAD_REQUEST,
                                         "please provide at least one prompt")
        first_element = request.prompt[0]
        if isinstance(first_element, int):
            use_token_ids = True
            prompt = request.prompt
        elif isinstance(first_element, (str, list)):
            # TODO: handles multiple prompt case in list[list[int]]
            if len(request.prompt) > 1:
                return create_error_response(
                    HTTPStatus.BAD_REQUEST,
                    "multiple prompts in a batch is not currently supported")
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
            max_tokens=request.max_tokens
            if not echo_without_generation else 1,
            logprobs=request.logprobs,
            use_beam_search=request.use_beam_search,
            prompt_logprobs=request.logprobs if request.echo else None,
            skip_special_tokens=request.skip_special_tokens,
            spaces_between_special_tokens=spaces_between_special_tokens,
        )
    except ValueError as e:
        return create_error_response(HTTPStatus.BAD_REQUEST, str(e))

    if use_token_ids:
        result_generator = engine.generate(None,
                                           sampling_params,
                                           request_id,
                                           prompt_token_ids=prompt)
    else:
        result_generator = engine.generate(prompt, sampling_params, request_id,
                                           token_ids)

    # Similar to the OpenAI API, when n != best_of, we do not stream the
    # results. In addition, we do not stream the results when use beam search.
    stream = (request.stream
              and (request.best_of is None or request.n == request.best_of)
              and not request.use_beam_search)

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
                delta_text = output.text[len(previous_texts[i]):]
                token_ids = output.token_ids[previous_num_tokens[i]:]
                if request.logprobs is not None:
                    top_logprobs = output.logprobs[previous_num_tokens[i]:]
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
                    logprobs = (LogProbs()
                                if request.logprobs is not None else None)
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
        return StreamingResponse(completion_stream_generator(),
                                 media_type="text/event-stream")

    # Non-streaming response
    final_res: RequestOutput = None
    async for res in result_generator:
        if await raw_request.is_disconnected():
            # Abort the request if the client disconnects.
            await engine.abort(request_id)
            return create_error_response(HTTPStatus.BAD_REQUEST,
                                         "Client disconnected")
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
    num_generated_tokens = sum(
        len(output.token_ids) for output in final_res.outputs)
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

        return StreamingResponse(fake_stream_generator(),
                                 media_type="text/event-stream")

    return response

search_service = SearchService()

@app.get("/v1/search")
def search(request: Request, query: str, limit: int):
    content = jsonable_encoder(search_service.search(query, limit))
    return JSONResponse(content=content)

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
        trust_remote_code=engine_model_config.trust_remote_code)
    load_chat_template(args, tokenizer)

    # Register labels for metrics
    add_global_metrics_labels(model_name=engine_args.model)

    chroma_client.heartbeat()

    uvicorn.run(app,
                host=args.host,
                port=args.port,
                log_level="info",
                timeout_keep_alive=TIMEOUT_KEEP_ALIVE)
