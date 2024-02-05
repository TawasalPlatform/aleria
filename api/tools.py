from typing import Optional, List
import requests
import aiohttp
import asyncio
from serpapi import GoogleSearch
from pydantic import BaseModel, HttpUrl
import json
from vllm.utils import random_uuid
from vllm.sampling_params import SamplingParams
import ast
from playwright.async_api import async_playwright

useapiToken = 'user:854-V7k7U7b6qOpZf00CR1VnP'
searchToken = '56f86065b4ef67d084b618aca83a19620aecf972550c100d96ff0b8445938fa0'


async def search_in_stocks(index_name: str) -> Optional[dict]:
    """
    Retrieves JSON data related to stock market indices, stocks, and exchanges based on the provided ticker.
    However, only has access to UAE stocks. If user asks about USA or EU stocks its better to search online.
    index_name (str): Ticker of stock to retrieve info.
    Returns:
        Optional[dict]: A dictionary containing the JSON data if the query is successful; otherwise, None if an error occurs or if the query does not match any data.
    """
    headers = {"authorization": "Fake 1234"}
    url = f"https://stocks.tawasal.ae/search?input={index_name}"
    try:
        response = requests.get(url, headers=headers)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException:
        return None
    except (KeyError, TypeError):
        return None


async def generate_image_from_prompt(prompt: str):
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

    async def generate_image_from_prompt_async(prompt: str):
        async def check_job_status(session, jobid):
            apiUrl = f"https://api.useapi.net/v2/jobs/?jobid={jobid}"
            headers = {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {useapiToken}"
            }
            while True:
                await asyncio.sleep(2)  # Async wait before checking the status
                async with session.get(apiUrl, headers=headers) as response:
                    if response.status == 200:
                        result = await response.json()
                        if result["status"] == "completed":
                            yield {"imageURL": result["attachments"][0]["url"]} if result.get("attachments") else {"error": "Image URL not found"}
                            break
                        elif result["status"] in ["created", "started", "progress"]:
                            yield {'status': result.get('status'), 'content': result.get('content')}
                            continue
                        else:
                            yield {"error": "Unknown status or error occurred"}
                            break
                    else:
                        yield {"error": "Failed to check job status"}
                        break

        async with aiohttp.ClientSession() as session:
            apiUrl = "https://api.useapi.net/v2/jobs/imagine"
            headers = {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {useapiToken}"
            }
            body = {
                "prompt": prompt,
            }

            try:
                async with session.post(apiUrl, headers=headers, json=body) as response:
                    print(response)
                    if response.status == 200:
                        response_json = await response.json()
                        jobid = response_json.get("jobid")
                        if not jobid:
                            yield {"error": "No job ID received"}
                            return
                        async for status in check_job_status(session, jobid):
                            yield status
                    else:
                        yield {"error": "Failed to start image generation task"}
            except Exception as e:
                print(e)
                yield {"error": str(e)}

    return generate_image_from_prompt_async(prompt)


async def generate_video_from_prompt(prompt: str):
    """
    Initiates an video generation task based on a provided text prompt and returns the result.

    This function interfaces with an video generation API, which accepts a text prompt to generate a corresponding video. The process involves sending the prompt to the API, initiating an video generation task, and then periodically checking the status of this task until completion.

    Args:
        prompt (str): A text string that describes or specifies what the generated video should depict. This prompt acts as an input for the video generation model. It's important to note that the prompt should be in English, as the underlying model is optimized for English language inputs. The prompt should be descriptive and can include details about the subject, style, color, and mood of the desired video. For example, "A futuristic cityscape at sunset, in a cyberpunk style" is a prompt that provides specific thematic and stylistic guidance to the video generation model.

    Returns:
        dict: A dictionary containing the result of the video generation task. The key 'videoURL' in the dictionary points to the URL of the generated video. If the task is not successful or an error occurs, the dictionary will contain an 'error' key with an error message.

    Raises:
        requests.RequestException: If an HTTP request to the video generation API fails.

    Example:
        To use this function, simply pass a descriptive text prompt as an argument. For instance:
        generate_video_from_prompt("A serene landscape with mountains in the background and a clear blue lake in the foreground")
        This will return a dictionary with the URL of the generated video, assuming the task completes successfully.

    Note:
        The function uses asynchronous HTTP requests to interact with the video generation API. It's designed to wait (asynchronously pause execution) for a couple of seconds between status checks to avoid overwhelming the server with requests. The function will continue to check the status of the video generation task until it's completed, ensuring that the final video URL is only returned once the video is fully generated.
    """
    async def generate_video_from_prompt_generator(prompt: str):
        async def check_job_status(session, jobid):
            apiUrl = f"https://api.useapi.net/v1/pika/jobs/?jobid={jobid}"
            headers = {
                "Authorization": f"Bearer {useapiToken}"
            }
            while True:
                # Wait a bit before each check to not overwhelm the server
                await asyncio.sleep(2)
                async with session.get(apiUrl, headers=headers) as response:
                    if response.status == 200:
                        result = await response.json()
                        print(result)
                        if result["status"] == "completed":
                            yield {"videoURL": result["attachments"][0]["url"]} if result.get("attachments") else {"error": "Video URL not found"}
                            break  # Exit the loop after yielding completion
                        elif result["status"] in ["created", "started", "progress"]:
                            try:
                                yield {'status': result['status'], 'content': result['content']}
                            except Exception as e:
                                print(e)
                                yield result
                        else:
                            yield {"error": "Unknown status or error occurred"}
                            break  # Exit the loop on error
                    else:
                        yield {"error": f"Failed to check job status, HTTP status: {response.status}"}
                        break  # Exit the loop on HTTP error

        async with aiohttp.ClientSession() as session:
            apiUrl = "https://api.useapi.net/v1/pika/create"
            data = aiohttp.FormData()
            # Ensure correct content type for the field
            data.add_field('prompt', prompt, content_type='text/plain')

            headers = {
                "Authorization": f"Bearer {useapiToken}"
            }

            try:
                async with session.post(apiUrl, data=data, headers=headers) as response:
                    if response.status == 200:
                        response_json = await response.json()
                        jobid = response_json.get("jobid")
                        if not jobid:
                            yield {"error": "No job ID received"}
                        else:
                            # Use async for to yield from the asynchronous generator
                            async for status_update in check_job_status(session, jobid):
                                yield status_update
                    else:
                        response_text = await response.text()
                        yield {"error": f"Failed to start video generation task. Response: {response_text}"}
            except Exception as e:
                yield {"error": str(e)}
    return generate_video_from_prompt_generator(prompt)


class SearchResult(BaseModel):
    position: int
    link: HttpUrl
    title: str
    snippet: str

    def get_prompt(self):
        return (
            f"Snippet: {self.snippet}\nTitle: {self.title}\nPosition: {self.position}"
        )


async def search_online_headlines(query: str) -> str:
    """
    Searches data online via serpapi.
    query (str): The query to search online.
    Returns:
        str: dict containing organic_results, top_stories and knowledge graph.
    """
    search = GoogleSearch(
        {
            "api_key": searchToken,
            "q": query,
        }
    ).get_dict()
    try:
        search_organic = search.get("organic_results")
        if search_organic:
            search_organic = [
                {
                    "title": a.get("title"),
                    "snippet": a.get("snippet"),
                    "link": a.get("link"),
                }
                for a in search_organic
            ]

        search_top_stories = search.get("top_stories")
        if search_top_stories:
            search_top_stories = [
                {
                    "title": a.get("title"),
                    "snippet": a.get("snippet"),
                    "link": a.get("link"),
                }
                for a in search_top_stories
            ]

        kg = search.get("knowledge_graph")
        if kg:
            knowledge = {
                "type": kg.get("type", ""),
                "stock_price": kg.get("stock_price", ""),
                "description": kg.get("description", ""),
                "founders": kg.get("founders", ""),
                "headquarters": kg.get("headquarters", ""),
                "born": kg.get("born", ""),
            }
            if knowledge:
                knowledge = {k: v for k, v in knowledge.items() if v}
        else:
            knowledge = ""

        context = json.dumps(
            {
                "organic": search_organic,
                "top_stories": search_top_stories,
                "knowledge": knowledge,
            }
        )
        print(context)
        return context
    except Exception as e:
        print("SEARCH FAILED")
        print(e)
        return "[SEARCH FAILED]"


class SearchResult(BaseModel):
    position: int
    link: HttpUrl
    title: str
    snippet: str

    def get_prompt(self):
        return (
            f"Snippet: {self.snippet}\nTitle: {self.title}\nPosition: {self.position}"
        )


async def search_online(query: str) -> List:
    """
    Searches data online based on user query. Costs money.
    Only use if you dont know answer or user asks for something online, lately (2024 year) or nieche thing you dont know.
    query (str): The query string for online search.
    Returns:
        str: search result
    """
    search = GoogleSearch(
        {
            "api_key": searchToken,
            "q": query,
        }
    ).get_dict()
    sr = [SearchResult(**a) for a in search["organic_results"]]
    return sr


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
            linkslist = [
                a.link for a in search_result if a.position in [1, 2, 3]]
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


async def get_webtext(link, browser, timeout=10):
    try:
        page = await browser.new_page()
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
        return webtexts
        # print(webtexts)
        # CROP_LEN = 2000
        # if webtexts:
        #     cropped_texts = " [DOC SEP]".join(
        #         [
        #             tokenizer.decode(
        #                 tokenizer(
        #                     a).input_ids[:CROP_LEN], skip_special_tokens=True
        #             )
        #             for a in webtexts
        #         ]
        #     )
        # print("SEARCH_")
        # print(f"SEARCH pages used: {len(webtexts)}")
        # print(f"SEARCH return: {cropped_texts}")
        # return cropped_texts
        # print('TRYING TO RETURN ENGINE')
        # return engine.generate(f"{cropped_texts} summarize the key points relevant to '{query}'.",
        #                        SamplingParams(max_tokens=1024, temperature=0.1),
        #                        request_id=f"cmpl-{random_uuid()}")
    except Exception as e:
        print(f"{e} at SEARCH")
        return {"query": query, "links": links}
