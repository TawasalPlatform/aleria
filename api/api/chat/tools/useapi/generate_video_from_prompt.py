import aiohttp
from api.chat.tools.useapi.token import useapiToken


import asyncio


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
            headers = {"Authorization": f"Bearer {useapiToken}"}
            while True:
                # Wait a bit before each check to not overwhelm the server
                await asyncio.sleep(2)
                async with session.get(apiUrl, headers=headers) as response:
                    if response.status == 200:
                        result = await response.json()
                        print(result)
                        if result["status"] == "completed":
                            yield (
                                {"videoURL": result["attachments"][0]["url"]}
                                if result.get("attachments")
                                else {"error": "VideoChunk URL not found"}
                            )
                            break  # Exit the loop after yielding completion
                        elif result["status"] in ["created", "started", "progress"]:
                            try:
                                yield {
                                    "status": result["status"],
                                    "content": result["content"],
                                }
                            except Exception as e:
                                print(e)
                                yield result
                        else:
                            yield {"error": "Unknown status or error occurred"}
                            break  # Exit the loop on error
                    else:
                        yield {
                            "error": f"Failed to check job status, HTTP status: {response.status}"
                        }
                        break  # Exit the loop on HTTP error

        async with aiohttp.ClientSession() as session:
            apiUrl = "https://api.useapi.net/v1/pika/create"
            data = aiohttp.FormData()
            # Ensure correct content type for the field
            data.add_field("prompt", prompt, content_type="text/plain")

            headers = {"Authorization": f"Bearer {useapiToken}"}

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
                        yield {
                            "error": f"Failed to start video generation task. Response: {response_text}"
                        }
            except Exception as e:
                yield {"error": str(e)}

    return generate_video_from_prompt_generator(prompt)
