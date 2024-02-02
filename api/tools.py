from typing import Optional
import requests
import aiohttp
import asyncio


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


async def generate_image_from_prompt(prompt: str) -> Optional[dict]:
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
        async with aiohttp.ClientSession() as session:
            try:
                print("ENTER IMAGE GENERATION")
                headers = {
                    "Authorization": "3018c68e-3156-4b89-804c-02b853c4e935",
                    "Content-Type": "application/json",
                }
                async with session.post(
                    "https://api.slashimagine.pro/v3/imagine",
                    json={"prompt": prompt, "mode": "turbo"},
                    headers=headers,
                ) as response:
                    if response.status == 200:
                        response_json = await response.json()
                        task_id = response_json.get("taskId")
                        if not task_id:
                            yield {"error": "No task ID received"}
                            return
                        while True:
                            print("Trying after sleep")
                            await asyncio.sleep(
                                2
                            )  # Async wait before checking the status
                            async with session.post(
                                "https://api.slashimagine.pro/v3/result",
                                json={"taskId": task_id},
                                headers=headers,
                            ) as check_response:
                                if check_response.status == 200:
                                    result = await check_response.json()
                                    if result["status"] == "completed":
                                        yield result
                                        break
                                    elif result["status"] in ["pending", "processing"]:
                                        yield result
                                        continue
                                    else:
                                        yield {
                                            "error": "Unknown status or error occurred"
                                        }
                                        break
                                else:
                                    yield {"error": "Failed to check task status"}
                                    break
                    else:
                        yield {"error": "Failed to start image generation task"}
            except Exception as e:
                print(str(e))
                yield {"error": str(e)}

    return generate_image_from_prompt_async(prompt)
