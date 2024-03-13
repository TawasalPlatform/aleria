import logging
from api.chat.completions.utils.get_chunk_json import get_chunk_json
from api.logger.ContextLogger import create_logger
from vllm.utils import random_uuid


import json
import time


logger = create_logger("tools")


async def execute_fcalls(
    fcalls, request_id, chunk_object_type, created_time, model_name, request, fdict
):
    if fcalls and (len(fcalls) < 6):
        fcalls = fcalls[:5]
    if fcalls and (len(fcalls) < 6):
        for fcall in fcalls:
            try:
                fname = fcall["name"]
                # fargs = fcall["arguments"]
                fargs = fcall["params"]
                fcall_id = random_uuid()
                fcalls_yield = (
                    json.dumps({"name": fname, "arguments": fargs, "id": fcall_id})
                    + "\n\n"
                )

                data = get_chunk_json(
                    fcalls_yield,
                    request_id,
                    created_time,
                    model_name,
                    chunk_object_type,
                )
                yield f"data: {data}\n\n"

                result = await fdict[fname](**fargs)

                try:
                    fargs["result"]["doc_ids"] = ""
                except:
                    pass

                try:
                    json.loads(result)
                    logger.info("FCALL RES IS STRING")
                except:
                    result = json.dumps(result)
                    logger.info("FCALL RES IS OBJECT, CASTING TO STRING")
                result = (
                    json.dumps(
                        {
                            "name": fname,
                            "arguments": fargs,
                            "result": result,
                            "id": fcall_id,
                            "timestamp": int(time.time()),
                        }
                    )
                    + "\n\n"
                )
                data = get_chunk_json(
                    result,
                    request_id,
                    created_time,
                    model_name,
                    chunk_object_type,
                )
                try:
                    yield f"data: {data}\n\n"
                except Exception as e:
                    logger.info(f"STREAM YIELD FAIL: {str(e)}")
                try:
                    yield result
                except Exception as e:
                    logger.info(f"CONTEXT YIELD FAIL: {str(e)}")
            except Exception as e:
                logger.info(e)
