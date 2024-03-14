import io
import logging
from typing import List, Optional
from api.chat.llm.chroma import get_collection
from api.chat.llm.engine import get_engine
from api.chat.tools.docs import chunk_by_heuristic, extract_elements, save_to_disk_async
from api.chat.tools.generate_image_from_prompt import generate_image_from_prompt
from api.chat.tools.search_online import search_online_headlines
from api.chat.tools.http.tools import get_with_params
from api.chat.tools.useapi.generate_image_from_prompt_long import (
    generate_image_from_prompt_long,
)
from api.chat.tools.useapi.generate_video_from_prompt import generate_video_from_prompt
from api.chat.tools.search_service import SearchService
from api.logger.ContextLogger import create_logger
from api.supabase.agents import get_doc_ids
from bs4 import BeautifulSoup
from docx import Document
from fastapi import APIRouter, HTTPException, Query, Request, UploadFile
from fastapi.encoders import jsonable_encoder
from fastapi.responses import JSONResponse
from nanoid import generate
from pydantic import BaseModel
import fitz
import markdown2
import resend
from vllm import SamplingParams
from vllm.utils import random_uuid

logger = create_logger("tools")


router = APIRouter()


@router.post("/process_pdf")
async def process_pdf(file: UploadFile):
    documents, metadatas, ids = [], [], []
    file_content = file.file.read()
    await save_to_disk_async(file_content, "./data/docs", file.filename)
    with fitz.open(stream=file_content, filetype="pdf") as doc:
        for page_num in range(len(doc)):
            page = doc[page_num]
            page_text = page.get_text()
            # Генерация метаданных и идентификатора для каждой страницы
            page_id = str(generate(size=10))
            page_metadata = {
                "page": page_num + 1,
                "file_name": file.filename,
                "id": page_id,
            }
            documents.append(page_text)
            metadatas.append(page_metadata)
            ids.append(page_id)
    return documents, metadatas, ids


@router.post("/process_docx")
async def process_docx(file: UploadFile):
    try:
        # print('processing docx')
        file_content = await file.read()
        await save_to_disk_async(file_content, "./data/docs", file.filename)
        file_stream = io.BytesIO(file_content)
        document = Document(file_stream)
        documents, metadatas, ids = [], [], []
        for i, chunk in enumerate(chunk_by_heuristic(extract_elements(document))):
            try:
                page_text = " ".join(chunk)
                if page_text:
                    page_id = str(generate(size=10))
                    page_metadata = {
                        "page": i + 1,
                        "file_name": file.filename,
                        "id": page_id,
                    }
                    documents.append(page_text)
                    metadatas.append(page_metadata)
                    ids.append(page_id)
                # print(f'PARSED DOCX: page_text{page_text}, page_metadata{page_metadata}, page_id{page_id}')
            except Exception as e:
                logger.error(f"docx ingest error: {str(e)}")
        return documents, metadatas, ids
    except Exception as e:
        logger.error(f"Error processing docx: {str(e)}")


@router.get("/search")
async def search_headlines_endpoint(query: str):
    return await search_online_headlines(query)


@router.get("/generate_video")
async def generate_video(prompt: str, stream=False):
    total = []
    gen = await generate_video_from_prompt(prompt)
    async for a in gen:
        print(a)
        total.append(a)
    return total[-1]


@router.get("/ask_wolfram")
async def ask_wolfram(prompt: str):
    res = await get_with_params(
        "https://www.wolframalpha.com/api/v1/llm-api",
        {"appid": "22R4K9-5GEWPAY7AL", "input": prompt},
    )
    return res


class EmailSchema(BaseModel):
    to_email: str
    subject: str
    body_markdown: str


resend.api_key = "re_FYicP8ec_PEv72Jkbk61JYuJ2K5QYjZVV"


@router.post("/send_email")
async def send_email(request: EmailSchema):
    logger.info("START EMAIL")
    logger.info(request.body_markdown)
    markdown = markdown2.markdown(request.body_markdown)
    soup = BeautifulSoup(markdown, "html.parser")
    if not str(soup):
        logger.info("html parse failed")
        soup = BeautifulSoup(request.body_markdown, "html.parser")

    if not str(soup):
        logger.info("extracting text")
        soup = soup.get_text(separator=" ", strip=True)

    soup = str(soup)

    params = {
        "from": "Aleria <aleria@aleria.cloud>",
        "to": [request.to_email],
        "subject": request.subject,
        "html": soup,
    }
    email = resend.Emails.send(params)
    return {"message": "Email sent successfully.", "email_response": email}


# @router.post("/send_email")
# async def send_email(request: EmailSchema):
#     try:
#         try:
#             html = markdown2.markdown(request.body_markdown)
#         except Exception as e:
#             print(str(e))
#             html = request.body_markdown
#         params = {
#             "from": "Aleria <aleria@aleria.cloud>",
#             "to": [request.to_email],
#             "subject": request.subject,
#             "html": html,
#         }

#         email = resend.Emails.send(params)
#         return {"message": "Email sent successfully.", "email_response": email}
#     except Exception as e:
#         print(str(e))
#         raise HTTPException(status_code=400, detail=str(e))


@router.get("/v1/retrieval")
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
            collection = get_collection()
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


@router.get("/v1/search")
def search(request: Request, query: str, limit: int):
    content = jsonable_encoder(SearchService.search(query, limit))
    return JSONResponse(content=content)


@router.get("/retrieve")
async def retrieve(query: str, agent_id: str = Query(None)):
    """
    Retrieves data from user database based on the given query.
    If user refers to our database or some pdf, he probably wants this.
    Can also be used with random queries to forward info on user questions like what is in my db.

    query (str): The query string for data retrieval.
    Returns:
        Optional[dict]: A dictionary containing the retrieved data.
    """

    if agent_id is None:
        return {"error": "No agent_id provided"}

    doc_ids = get_doc_ids(agent_id)

    logger.info(f"doc_ids: {doc_ids}")
    if type(doc_ids) == str:
        doc_ids = doc_ids.split(",")
    if len(doc_ids) == 1:
        doc_ids = doc_ids[0].split(",")
    if not doc_ids:
        return {"error": "You have no uploaded docs"}
    collection = get_collection()
    data = collection.query(
        query_texts=[query], n_results=10, where={"id": {"$in": doc_ids}}
    )
    logger.info(data)
    THRESH = 1
    try:
        distances = data["distances"][0]
        documents = data["documents"][0]
        metas = data["metadatas"][0]
        pages = [a["page"] for a in metas]
        file_names = [a["file_name"] for a in metas]
        doc_ids = [a["id"] for a in metas]

        if min(distances) < THRESH:
            ret = {
                "file_names": file_names,
                "pages": pages,
                "documents": documents,
                # "doc_ids": doc_ids,
            }
            logger.info(f"retrieve enpoint res: {ret}")
            return ret
    except Exception as e:
        logger.error(f"retrieve error: {str(e)}")
        return {"error": "No relevant docs found"}


@router.get("/generate_image")
async def generate_image(prompt: str):
    gen = await generate_image_from_prompt(prompt)
    return gen
    # try:
    #     res = gen.json()
    #     return res
    # except:
    #     async for a in gen:
    #         print(a)
    #         total.append(a)
    #     return total[-1]


@router.get("/generate_image_long")
async def generate_image(prompt: str):  # , stream: bool = False):
    gen = await generate_image_from_prompt_long(prompt)
    # print(f'enter image gen, generator is: {str(gen)} of type {type(gen)}')
    # if stream:
    #     async def event_stream():
    #         async for update in gen:
    #             if update.startswith('{') and update.endswith('}'):
    #                 yield f"data: {update}\n\n"
    #             else:
    #                 yield f"data: {json.dumps({'error': 'Invalid update format'})}\n\n"
    #     return StreamingResponse(event_stream(), media_type="text/event-stream")
    # else:
    total = []
    async for update in gen:
        logger.info(f"imagegen stream {str(update)}")
        total.append(update)
    if total:
        return JSONResponse(content=total[-1])
    else:
        return JSONResponse(
            content={"error": "ImageChunk generation failed"}, status_code=500
        )


@router.post("/justgen")
async def just_generate(prompt, samplingparams=None):
    if not samplingparams:
        samplingparams = SamplingParams(max_tokens=512, temperature=0.9)
    else:
        SamplingParams(**samplingparams)

    gens = []
    engine = get_engine()
    async for gen in engine.generate(
        prompt,
        samplingparams,
        request_id=f"cmpl-{random_uuid()}",
    ):
        gens.append(gen)
    return gens[-1].outputs[0].text
