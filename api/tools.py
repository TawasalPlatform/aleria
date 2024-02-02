from typing import Optional
import requests
import aiohttp
import asyncio

useapiToken = 'user:854-V7k7U7b6qOpZf00CR1VnP'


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
