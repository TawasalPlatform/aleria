import aiohttp


import base64
import json
import uuid
from pathlib import Path

SECRET = "Bearer 921d79222e99962240e185ebf42db6f06b68ed75df4c364fe9b5ba17200a095f"


async def generate_image_from_prompt(prompt: str):
    endpoint = "https://api.together.xyz/v1/completions"

    async with aiohttp.ClientSession() as session:
        async with session.post(
            endpoint,
            json={
                "model": "SG161222/Realistic_Vision_V3.0_VAE",
                "prompt": prompt,
                "negative_prompt": "",
                "width": 1024,
                "height": 1024,
                "steps": 20,
                "n": 1,
                "seed": 9618,
            },
            headers={
                "Authorization": SECRET,
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
        ) as res:
            if res.status == 200:
                # try:
                #     data = await res.json()
                # except:
                data = await res.text()
                data = json.loads(data)
                image_data = data["choices"][0]["image_base64"]

                file_name = f"{uuid.uuid4()}.jpg"
                file_path = Path("data") / "images" / file_name
                image_bytes = base64.b64decode(image_data)
                with open(file_path, "wb") as file:
                    file.write(image_bytes)

                image_url = str(Path("/data") / "images" / file_name)
                del data["choices"][0]["image_base64"]
                data["choices"][0]["image_url"] = image_url

                # Ensure the data is JSON serializable
                return data
            else:
                print("Failed to get response")
                return json.dumps(
                    {"error": "Failed to get response from the API"}, ensure_ascii=False
                )
