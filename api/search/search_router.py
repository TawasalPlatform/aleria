from fastapi import APIRouter, Depends, Request
from fastapi.encoders import jsonable_encoder
from fastapi.responses import JSONResponse

from search.search_service import SearchService

search_router = APIRouter(prefix="/v1")

@search_router.get("/search")
def search(request: Request, query: str, limit: int):
    service = request.state.injector.get(SearchService)
    content = jsonable_encoder(service.search(query, limit))
    return JSONResponse(content=content)
