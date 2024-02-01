# Adapted from
# https://github.com/lm-sys/FastChat/blob/168ccc29d3f7edc50823016105c024fe2282732a/fastchat/serve/openai_api_server.py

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
import json

from copy import deepcopy
from utils import generate_hermes, extract_function_calls, serialize_function_to_json
import asyncio
import aiohttp

os.environ["TOKENIZERS_PARALLELISM"] = "false"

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


@app.get("/v1/function_calls")
async def function_calls(messages, engine, funcs, old_tokenizer):
    """Returns function calls corresponding to input string"""
    try:
        gens = []
        extractions = []
        res = await generate_hermes(messages, engine=engine, funcs=funcs, old_tokenizer=old_tokenizer)
        if not res:
            print('No fcalls needed')
            return None
        gen = res.outputs[-1].text
        gens.append(gen)
        print(f'FUNCTION CALL GENERATION: {str(gen)}')
        try:
            extraction = extract_function_calls(gen)
            if extraction:
                extractions.append(extraction)
            else: return None
        except Exception as e:
            return None
        if extractions[-1]: return extractions[-1]
        return None
    except Exception as e:
        print(f'AT FUNCTION CALLS:{e}')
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
            logprobs.text_offset.append(logprobs.text_offset[-1] +
                                        last_token_len)
        last_token_len = len(token)

        if num_output_top_logprobs:
            logprobs.top_logprobs.append({
                tokenizer.convert_ids_to_tokens(i): p
                for i, p in step_top_logprobs.items()
            } if step_top_logprobs else None)
    return logprobs

from pydantic import Field
class ChatCompletionRequestWithDocs(BaseModel):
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

async def execute_fcalls(fcalls, request_id, chunk_object_type, created_time, model_name, request, fdict):
        if fcalls and (len(fcalls) < 6):
            for fcall in fcalls:
                try:
                    fname = fcall['name']
                    print(f'ENTERED FUNC : {fname}')
                    fargs = fcall['arguments']
                    print(f'WITH FARGS {str(fargs)}')
                    deltamsg = json.dumps(fcall)
                    if deltamsg:
                        choice_data = ChatCompletionResponseStreamChoice(
                            index=0,
                            delta=DeltaMessage(content=str(deltamsg)),
                            finish_reason=None)
                        chunk = ChatCompletionStreamResponse(
                            id=request_id,
                            object=chunk_object_type,
                            created=created_time,
                            choices=[choice_data],
                            model=model_name)

                        data = chunk.json(exclude_unset=True, ensure_ascii=False)
                        yield f"data: {data}\n\n"

                    if fname == 'retrieve':
                        if getattr(request, 'doc_ids', None):
                            print('injecting doc id')
                            fargs['doc_ids'] = request.doc_ids
                    
                    try:
                        result = await fdict[fname](**fargs)
                    except Exception as e:
                        print(f'SUPER CRITICAL: {str(e)}')
                    print(f'COMPLETED FUNC : {fname}, RESULT: {str(result)}')
                    
                    if fname == 'retrieve':
                        try:
                            doc_ids = result['doc_ids']
                            pages = result['pages']
                            resp = {'name':'retrieve_result','doc_ids':doc_ids,'pages':pages}
                            resp_json = json.dumps(resp)

                            choice_data = ChatCompletionResponseStreamChoice(
                                index=0,
                                delta=DeltaMessage(content='\n\n' + str(resp_json) + '\n\n'),
                                finish_reason=None)
                            chunk = ChatCompletionStreamResponse(
                                id=request_id,
                                object=chunk_object_type,
                                created=created_time,
                                choices=[choice_data],
                                model=model_name)

                            data = chunk.json(exclude_unset=True, ensure_ascii=False)
                            yield f"data: {data}\n\n"
                        except Exception as e:
                            print('DOC IDS AND PAGES FAILED ON')
                            print(e)
                            
                    if fname == 'generate_image_from_prompt':
                        print('ENTER GENERATE IMAGE FROM PROMPT STREAM')
                        try:
                            async for status_message in result:
                                if status_message:
                                    delta_text = json.dumps(status_message)
                                    choice_data = ChatCompletionResponseStreamChoice(
                                        index=0,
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
                                    print('NO MESSAGE IN IMAGE GEN CRITICAL')
                        except Exception as e:
                            print(f'YIELD ERROR CRITICAL: {e}')
                    else:
                        if fname == 'retrieve':
                            yield str({'context':result.get('context'),'pages':result.get('pages')})
                        if fname == 'generate_image_from_prompt':
                            yield 'Image is shown to user'
                        else:
                            yield result
                except Exception as e:
                    print(e)
                    yield f'{fname} failed'

def setup_completions(request):
        if not request.max_tokens:
            print('REQUEST MAX TOKENS IS NOT SET SETTING TO 2048')
            request.max_tokens = 2048
        model_name = request.model
        request_id = f"cmpl-{random_uuid()}"
        created_time = int(time.monotonic())
        chunk_object_type = "chat.completion.chunk"
        return model_name, request_id, created_time, chunk_object_type

def setup_sampling_params(request) -> SamplingParams:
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
            spaces_between_special_tokens=request.spaces_between_special_tokens
        )

def setup_tokenizer(tokenizer, fcalls, results, user_system_prompt=None):

    fcall_report = 'You called no functions yet.\n'
    if fcalls:
        fcall_report = str([a.get('name') for a in fcalls])
        fcall_report = f'You called functions: {fcall_report}\n'

    completion_results = ''
    if results:
        completion_results = f'The result of completion is {str(results)}\nUse this info to help user.\n'

    if not user_system_prompt:
        user_system_prompt = 'You are smart assistant'
        
    user_system_prompt = user_system_prompt.replace('<|im_start|>','').replace('<|im_end|>','')

    tokenizer.chat_template = """<|im_start|>system
Either use ![Your Link Text](URL) if you see image or [Your Link Text](URL) if you see link.
Always use markdown, especially if you encounter links or images. Never use tabulations to build tables.
""" + user_system_prompt + """ with access to internet, user and company database, able to generate images.
""" + fcall_report + """
""" + completion_results + """
If the information is insufficient, inform the user and provide them with the most relevant data.<|im_end|>
{% for message in messages %}
{{'<|im_start|>' + message['role'] + '\n' + message['content'] + '<|im_end|>'}}
{% endfor %}
<|im_start|>assistant"""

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

async def handle_echo(request, request_id, chunk_object_type, created_time, model_name, role):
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
                    finish_reason=None)
                chunk = ChatCompletionStreamResponse(
                    id=request_id,
                    object=chunk_object_type,
                    created=created_time,
                    choices=[choice_data],
                    model=model_name)
                data = chunk.json(exclude_unset=True, ensure_ascii=False)
                yield f"data: {data}\n\n"


async def handle_response_stream(result_generator, request, request_id, chunk_object_type, created_time, model_name):
    # Send response for each token for each request.n (index)
    previous_texts = [""] * request.n
    previous_num_tokens = [0] * request.n
    finish_reason_sent = [False] * request.n
    FINAL_RESPONSE = []
    async for res in result_generator:
        res: RequestOutput
        for output in res.outputs:
            i = output.index

            if finish_reason_sent[i]:
                continue
            if output.finish_reason is None:
                # Send token-by-token response for each request.n
                delta_text = output.text[len(previous_texts[i]):]
                FINAL_RESPONSE.append(delta_text)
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
                # print(data)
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
                # print(data)
                yield f"data: {data}\n\n"
                finish_reason_sent[i] = True
    # Send the final done message after all response.n are finished
    print(f'FINAL RESPONSE: {FINAL_RESPONSE}')

@app.post("/v1/chat/completions")
async def create_chat_completion(request: ChatCompletionRequestWithDocs):
    print(f'req : {str(request)}')    
    async def completion_stream_generator() -> AsyncGenerator[str, None]:
        if await check_model(request):
            print('WRONG MODEL NAME')

        system_messages = [a for a in request.messages if a.get('role') == 'system']
        if system_messages:
            system_prompt = system_messages[-1].get('content')
        else:
            system_prompt = None

        CONTEXT_MESSAGES = -5
        request.messages = request.messages[CONTEXT_MESSAGES:]

        print(f'user system prompt: {system_prompt}')
        request.messages = [a for a in request.messages if a.get('role') != 'system']
        for a in request.messages:
            try:
                a['content'] = a['content'].strip()
            except:
                pass

        print(f'req without system messages: {request.messages}')
        model_name, request_id, created_time, chunk_object_type = setup_completions(request)

        FUNCTION_SIGNATURES = [search_online, retrieve, search_in_stocks, generate_image_from_prompt]
        FUNCTION_MAP = {'search_online': search_online_headlines, 'retrieve': retrieve, 'search_in_stocks': search_in_stocks, 'generate_image_from_prompt': generate_image_from_prompt_async_gen}

        FCALLS_CONTEXT_MESSAGES = -3
        fcalls = await function_calls(request.messages[FCALLS_CONTEXT_MESSAGES:], engine=engine, funcs=FUNCTION_SIGNATURES, old_tokenizer=tokenizer)

        results = []
        async for data in execute_fcalls(fcalls, request_id, chunk_object_type, created_time, model_name, request, FUNCTION_MAP):
            if str(data).startswith('data: '):
                yield data
            else: results.append(str(data))

        if results: results = '\n\n'.join(results)
        print(f'RESULTS_: {results}')
        setup_tokenizer(tokenizer, fcalls, results, user_system_prompt=system_prompt)


        prompt = tokenizer.apply_chat_template(
            conversation=request.messages,
            tokenize=False,
        )
        tokens = tokenizer(prompt).input_ids
        print(f'PROMPT_ :{tokenizer.decode(tokens)}')
        print(f'PROMPT LEN: {len(tokens)}')
        sampling_params = setup_sampling_params(request)
        result_generator = engine.generate(prompt=prompt, sampling_params=sampling_params, request_id=request_id, prompt_token_ids=tokens)
        # result_generator = engine.generate(prompt, sampling_params=sampling_params, request_id=request_id, tokens=tokens)

        role = get_role(request)

        async for data in handle_echo(request, request_id, chunk_object_type, created_time, model_name, role):
            yield data

        async for data in handle_response_stream(result_generator, request, request_id, chunk_object_type, created_time, model_name):
            yield data

        yield "data: [DONE]\n\n"
    return StreamingResponse(completion_stream_generator(),
                                media_type="text/event-stream")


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

async def search_online(query: str) -> List:
    """
    Searches data online based on user query. Costs money.
    Only use if you dont know answer or user asks for something online, lately (2024 year) or nieche thing you dont know.
    query (str): The query string for online search.
    Returns:
        str: search result
    """
    search = GoogleSearch({
        "api_key": "56f86065b4ef67d084b618aca83a19620aecf972550c100d96ff0b8445938fa0",
        "q": query,
    }).get_dict()
    sr = [SearchResult(**a) for a in search['organic_results']]
    return sr

async def search_online_headlines(query: str) -> str:
    """
    Searches data online via serpapi.
    query (str): The query to search online.
    Returns:
        str: dict containing organic_results, top_stories and knowledge graph.
    """
    search = GoogleSearch({
        "api_key": "56f86065b4ef67d084b618aca83a19620aecf972550c100d96ff0b8445938fa0",
        "q": query,
    }).get_dict()
    try:
        search_organic = search.get('organic_results')
        if search_organic:
            search_organic = [{'title':a.get('title'), 'snippet': a.get('snippet'), 'link':a.get('link')} for a in search_organic]

        search_top_stories = search.get('top_stories')
        if search_top_stories:
            search_top_stories = [{'title':a.get('title'), 'snippet': a.get('snippet'), 'link':a.get('link')} for a in search_top_stories]

        kg = search.get('knowledge_graph')
        if kg:
            knowledge = {
                        'type':kg.get('type', ''),
                        'stock_price': kg.get('stock_price', ''),
                        'description':kg.get('description', ''),
                        'founders':kg.get('founders', ''),
                        'headquarters':kg.get('headquarters', ''),
                        'born':kg.get('born', '')
            }
            if knowledge:
                knowledge = {k: v for k, v in knowledge.items() if v}
        else:
            knowledge = ''

        context = json.dumps({'organic':search_organic,
        'top_stories':search_top_stories,
        'knowledge':knowledge})
        print(context)
        return context
    except Exception as e:
        print('SEARCH FAILED')
        print(e)
        return('[SEARCH FAILED]')


async def rerank_search(search_result:List[SearchResult], query):
    """
    Reranks searchresults based on relevance to query
    """
    print('enter rerank search')
    prompt = f'{[a.get_prompt() for a in search_result]} ### EXTRACT 3 POSITIONS OF OBJECTS MOST RELEVANT TO {query} FORMAT YOUR ANSWER AS PYTHON LIST OF INTEGERS'
    gens = []
    async for gen in engine.generate(prompt, SamplingParams(max_tokens=32, temperature=0.1), request_id=f"cmpl-{random_uuid()}"):
        gens.append(gen)
    out2 = gens[-1].outputs[0].text

    try:
        choice = ast.literal_eval(out2)
        choice = [int(a) for a in choice if a]
        linkslist = [a.link for a in search_result if a.position in choice]
        if not linkslist:
            print('FAIL AT rerank_search: linkslist is empty, trying to return first three')
            linkslist = [a.link for a in search_result if a.position in [1,2,3]]
        return {'choice': choice, 'links': linkslist}
    except Exception as e:
        print(f'FAIL AT RERANK SEARCH: {e}')
        print('LIST EVAL FAIL, RETURN FIRST 3')
        linkslist = [a.link for a in search_result if a.position in [1,2,3]]
        if out2:
            return {'choice': out2, 'links': linkslist}
        else:
            return {'choice': 'fail', 'links': linkslist}



async def easy_search(query: str):
    """returns summary of internet searches about query
    query: any string"""
    search = await search_online(query)
    print(f'search: {search}')
    print(type(search))

    search_reranked = await rerank_search(search, query)
    print(f'search_reranked: {search_reranked}')
    print(type(search_reranked))

    summary = await summarize_search_v2(query, search_reranked['links'])
    print(f'summary: {summary}')
    print(type(summary))

    return summary

async def get_webtext(link, browser, timeout=10):
    try:
        page = await browser.new_page()
        # Set a timeout for the page.goto operation
        await asyncio.wait_for(page.goto(link), timeout)
        content = await page.evaluate("() => document.body.innerText")
        await page.close()
        return content
    except asyncio.TimeoutError:
        print(f"Timeout exceeded while trying to access {link}")
        await page.close()
        return None
    except Exception as e:
        print(f"Failed to retrieve content from {link}: {e}")
        await page.close()
        return None

async def summarize_search_v2(query: str, links: list):
    try:
        if not links:
            return "No links provided."

        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            tasks = [get_webtext(link, browser) for link in links]
            webtexts = await asyncio.gather(*tasks)
            webtexts = [text for text in webtexts if text is not None]
            await browser.close()


        if not webtexts:
            return "No content retrieved from links."
        print(webtexts)
        CROP_LEN = 2000
        if webtexts:
            cropped_texts = ' [DOC SEP]'.join([tokenizer.decode(tokenizer(a).input_ids[:CROP_LEN], skip_special_tokens=True) for a in webtexts])
        print('SEARCH_')
        print(f'SEARCH pages used: {len(webtexts)}')
        print(f'SEARCH return: {cropped_texts}')
        return cropped_texts
        # print('TRYING TO RETURN ENGINE')
        # return engine.generate(f"{cropped_texts} summarize the key points relevant to '{query}'.",
        #                        SamplingParams(max_tokens=1024, temperature=0.1),
        #                        request_id=f"cmpl-{random_uuid()}")
    except Exception as e:
        print(f"{e} at SEARCH")
        return {'query':query, 'links':links}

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


# @app.get("/v2/retrieve")
async def retrieve(query: str, doc_ids: List[str]) -> Optional[dict]:
    """
    Retrieves data from user database based on the given query.
    If user refers to our database or some pdf, he probably wants this.
    Can also be used with random queries to forward info on user questions like what is in my db.

    query (str): The query string for data retrieval.
    Returns:
        Optional[dict]: A dictionary containing the retrieved data.
    """
    print(f'doc_ids_type: type(doc_ids)')
    if not doc_ids:
        return {"error":"You have no uploaded docs"}
    # doc_ids_list = doc_ids.split(',') if doc_ids else None
    if type(doc_ids) == str:
        print('WRONG DOC_IDS TYPE STR, converting')
        doc_ids = doc_ids.split(',')
    data = collection.query(
        query_texts=[query],
        n_results=5,
        where={"id": {"$in": doc_ids}}
    )
    print(data)
    THRESH = 1
    try:
        distances = list(data['distances'][0])
        documents = list(data['documents'][0])
        metas = list(data['metadatas'][0])
        pages = [a['page'] for a in metas]
        file_names = [a['file_name'] for a in metas]
        doc_ids = [a['id'] for a in metas]
        print(distances, documents)
        if (min(distances) < THRESH):
            doc_ids_chosen = doc_ids
            return {"context":str(' [DOCUMENT SEPARATOR] '.join(documents)), 'source': 'knowledge', 'doc_ids': doc_ids_chosen, 'distances':distances, 'file_names':file_names,'pages':pages}
    except Exception as e:
        return {"error":"No relevant docs found"}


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

async def search_in_stocks(index_name: str) -> Optional[dict]:
    """
    Retrieves JSON data related to stock market indices, stocks, and exchanges based on the provided ticker.
    However, only has access to UAE stocks. If user asks about USA or EU stocks its better to search online.
    index_name (str): Ticker of stock to retrieve info.
    Returns:
        Optional[dict]: A dictionary containing the JSON data if the query is successful; otherwise, None if an error occurs or if the query does not match any data.
    """
    headers = {'authorization': 'Fake 1234'}
    url = f'https://stocks.tawasal.ae/search?input={index_name}'
    try:
        response = requests.get(url, headers=headers)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException:
        return None
    except (KeyError, TypeError):
        return None

# async def generate_image_from_prompt_async_gen(prompt: str):
#     async def generate_image_from_prompt_async(prompt: str):
#         try:
#             print('ENTER IMAGE GENERATION')
#             headers = {'Authorization': '3018c68e-3156-4b89-804c-02b853c4e935', 'Content-Type': 'application/json'}
#             response = requests.post('https://api.slashimagine.pro/v3/imagine', json={'prompt': prompt, 'mode': 'turbo'}, headers=headers)
#             print(f'response: {response}')
#             if response.status_code == 200:
#                 task_id = response.json().get('taskId')
#                 if not task_id:
#                     yield {'error': 'No task ID received'}
#                     return
#                 while True:
#                     await asyncio.sleep(4)  # Async wait before checking the status
#                     check_response = requests.post('https://api.slashimagine.pro/v3/result', json={'taskId': task_id}, headers=headers)
#                     print('PASS CHECK RESPONSE')
#                     if check_response.status_code == 200:
#                         result = check_response.json()
#                         print(str(result))
#                         if result['status'] == 'completed':
#                             yield {'imageURL': result.get('imageURL')}
#                             break
#                         elif result['status'] in ['pending', 'processing']:
#                             yield {'generation_status':str(result)}
#                             continue
#                         else:
#                             yield {'error': 'Unknown status or error occurred'}
#                             print(str(result))
#                             break
#                     else:
#                         yield {'error': 'Failed to check task status'}
#                         break
#             else:
#                 yield {'error': 'Failed to start image generation task'}
#         except Exception as e:
#             print(str(e))
#             yield {'error': str(e)}
#     return generate_image_from_prompt_async(prompt)

import aiohttp
import asyncio
import json

async def generate_image_from_prompt_async_gen(prompt: str):
    async def generate_image_from_prompt_async(prompt: str):
        async with aiohttp.ClientSession() as session:
            try:
                print('ENTER IMAGE GENERATION')
                headers = {'Authorization': '3018c68e-3156-4b89-804c-02b853c4e935', 'Content-Type': 'application/json'}
                async with session.post('https://api.slashimagine.pro/v3/imagine', json={'prompt': prompt, 'mode': 'turbo'}, headers=headers) as response:
                    if response.status == 200:
                        response_json = await response.json()
                        task_id = response_json.get('taskId')
                        if not task_id:
                            yield {'error': 'No task ID received'}
                            return
                        while True:
                            print('Trying after sleep')
                            await asyncio.sleep(2)  # Async wait before checking the status
                            async with session.post('https://api.slashimagine.pro/v3/result', json={'taskId': task_id}, headers=headers) as check_response:
                                if check_response.status == 200:
                                    result = await check_response.json()
                                    print(str(result))
                                    if result['status'] == 'completed':
                                        yield {'imageURL': result.get('imageURL')}
                                        break
                                    elif result['status'] in ['pending', 'processing']:
                                        yield {'generation_status': str(result)}
                                        continue
                                    else:
                                        yield {'error': 'Unknown status or error occurred'}
                                        break
                                else:
                                    yield {'error': 'Failed to check task status'}
                                    break
                    else:
                        yield {'error': 'Failed to start image generation task'}
            except Exception as e:
                print(str(e))
                yield {'error': str(e)}
    return generate_image_from_prompt_async(prompt)


async def generate_image_from_prompt(prompt: str) -> dict:
    """
    Initiates an image generation task based on a provided text prompt and returns the result.

    This function interfaces with an image generation API, which accepts a text prompt to generate a corresponding image. The process involves sending the prompt to the API, initiating an image generation task, and then periodically checking the status of this task until completion.

    Args:
        prompt (str): A text string that describes or specifies what the generated image should depict. This prompt acts as an input for the image generation model. It's important to note that the prompt should be in English, as the underlying model is optimized for English language inputs. The prompt should be descriptive and can include details about the subject, style, color, and mood of the desired image. For example, "A futuristic cityscape at sunset, in a cyberpunk style" is a prompt that provides specific thematic and stylistic guidance to the image generation model.

    Returns:
        dict: A dictionary containing the result of the image generation task. The key 'imageURL' in the dictionary points to the URL of the generated image. If the task is not successful or an error occurs, the dictionary will contain an 'error' key with an error message.

    Raises:
        requests.RequestException: If an HTTP request to the image generation API fails.

    Example:
        To use this function, simply pass a descriptive text prompt as an argument. For instance:
        generate_image_from_prompt("A serene landscape with mountains in the background and a clear blue lake in the foreground")
        This will return a dictionary with the URL of the generated image, assuming the task completes successfully.

    Note:
        The function uses asynchronous HTTP requests to interact with the image generation API. It's designed to wait (asynchronously pause execution) for a couple of seconds between status checks to avoid overwhelming the server with requests. The function will continue to check the status of the image generation task until it's completed, ensuring that the final image URL is only returned once the image is fully generated.
    """
    try:
        # Запуск задачи генерации изображения
        headers = {'Authorization': '3018c68e-3156-4b89-804c-02b853c4e935', 'Content-Type': 'application/json'}
        response = requests.post('https://api.slashimagine.pro/v3/imagine', json={'prompt': prompt, 'mode': 'turbo'}, headers=headers)
        response.raise_for_status()
        task_id = response.json().get('taskId')
        while True:
            check_response = requests.post('https://api.slashimagine.pro/v3/result', json={'taskId': task_id}, headers=headers)
            check_response.raise_for_status()
            result = check_response.json()
            if result['status'] == 'completed':
                return {'imageURL': result.get('imageURL')}
            elif result['status'] == 'pending':
                await asyncio.sleep(2)
            elif result['status'] == 'processing':
                await asyncio.sleep(2)
            else:
                return {'error': 'Unknown status or error occurred'}
    except requests.RequestException as e:
        return {'error': str(e)}    
    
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
