import logging
from api.logger.ContextLogger import create_logger
from vllm.utils import random_uuid
import time


logger = create_logger("completions")


def setup_completions(request):
    if not request.max_tokens:
        logger.info("REQUEST MAX TOKENS IS NOT SET SETTING TO 2048")
        request.max_tokens = 2048
    model_name = request.model
    request_id = f"cmpl-{random_uuid()}"
    created_time = int(time.monotonic())
    chunk_object_type = "chat.completion.chunk"
    return model_name, request_id, created_time, chunk_object_type
