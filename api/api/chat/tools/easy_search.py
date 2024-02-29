import ast
from typing import List
from api.chat.tools.search_online import search_online
from api.chat.tools.summarize_search_v2 import summarize_search_v2
from api.chat.tools.tools import SearchResult
from vllm.sampling_params import SamplingParams
from vllm.utils import random_uuid


async def rerank_search(search_result: List[SearchResult], query, engine):
    """
    Reranks searchresults based on relevance to query
    """
    print("enter rerank search")
    prompt = f"{[a.get_prompt() for a in search_result]} ### EXTRACT 3 POSITIONS OF OBJECTS MOST RELEVANT TO {query} FORMAT YOUR ANSWER AS PYTHON LIST OF INTEGERS"
    gens = []
    async for gen in engine.generate(
        prompt,
        SamplingParams(max_tokens=32, temperature=0.1),
        request_id=f"cmpl-{random_uuid()}",
    ):
        gens.append(gen)
    out2 = gens[-1].outputs[0].text

    try:
        choice = ast.literal_eval(out2)
        choice = [int(a) for a in choice if a]
        linkslist = [a.link for a in search_result if a.position in choice]
        if not linkslist:
            print(
                "FAIL AT rerank_search: linkslist is empty, trying to return first three"
            )
            linkslist = [a.link for a in search_result if a.position in [1, 2, 3]]
        return {"choice": choice, "links": linkslist}
    except Exception as e:
        print(f"FAIL AT RERANK SEARCH: {e}")
        print("LIST EVAL FAIL, RETURN FIRST 3")
        linkslist = [a.link for a in search_result if a.position in [1, 2, 3]]
        if out2:
            return {"choice": out2, "links": linkslist}
        else:
            return {"choice": "fail", "links": linkslist}


async def easy_search(query: str, engine):
    """returns summary of internet searches about query
    query: any string"""
    search = await search_online(query)
    print(f"search: {search}")
    print(type(search))

    search_reranked = await rerank_search(search, query, engine)
    print(f"search_reranked: {search_reranked}")
    print(type(search_reranked))

    summary = await summarize_search_v2(query, search_reranked["links"])
    print(f"summary: {summary}")
    print(type(summary))

    return summary
