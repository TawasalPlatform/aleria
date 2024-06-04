import asyncio
import os
from typing import Optional, Union
from api.logger.ContextLogger import create_logger
from api.utils.config import Settings, get_config
from vllm import AsyncEngineArgs, AsyncLLMEngine
from vllm.transformers_utils.tokenizer import get_tokenizer
from transformers import PreTrainedTokenizer, PreTrainedTokenizerFast

logger = create_logger("engine")

Engine = AsyncLLMEngine
Tokenizer = Union[PreTrainedTokenizer, PreTrainedTokenizerFast]

engine: Optional[Engine] = None
tokenizer: Optional[Tokenizer] = None
engine_config = None


def get_engine():
    global engine
    return engine


def get_engine_model_config():
    global engine
    engine_model_config = asyncio.run(engine.get_model_config())
    return engine_model_config


def get_engine_tokenizer():
    global tokenizer
    return tokenizer


def run_engine():
    global engine, tokenizer, engine_config
    config = get_config()
    if config.model is not None:
        logger.info(f"Using model {config.model}. Starting engine")

        engine = AsyncLLMEngine.from_engine_args(create_engine_args(config))
        engine_config = asyncio.run(engine.get_model_config())
        tokenizer = get_tokenizer(
            engine_config.tokenizer,
            tokenizer_mode=engine_config.tokenizer_mode,
            trust_remote_code=engine_config.trust_remote_code,
        )

        logger.info(f"Using model {config.model}. Engine started")


def create_engine_args(config: Settings):
    os.environ["CUDA_VISIBLE_DEVICES"] = config.cuda_visible_devices
    args = AsyncEngineArgs(
        model=config.model,
        trust_remote_code=config.trust_remote_code,
        tensor_parallel_size=config.tensor_parallel_size,
        dtype=config.dtype,
        worker_use_ray=config.worker_use_ray,
        max_num_batched_tokens=config.max_num_batched_tokens,
        gpu_memory_utilization=config.gpu_memory_utilization,
    )

    return args
