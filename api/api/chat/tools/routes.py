import io
import logging
from typing import List, Optional
from api.chat.llm.engine import get_engine
from api.chat.tools.docs import chunk_by_heuristic, extract_elements, save_to_disk_async
from api.chat.tools.generate_image_from_prompt import generate_image_from_prompt
from api.chat.tools.search_online import search_online_headlines
from api.chat.tools.http.tools import get_with_params
from api.chat.tools.useapi.generate_image_from_prompt_long import (
    generate_image_from_prompt_long,
)
from api.chat.tools.useapi.generate_video_from_prompt import generate_video_from_prompt
from api.logger.ContextLogger import create_logger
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
