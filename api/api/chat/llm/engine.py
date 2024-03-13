import asyncio
import logging
from typing import Optional
from api.utils.args import parse_args
from api.logger.ContextLogger import create_logger
from vllm import AsyncEngineArgs, AsyncLLMEngine
from vllm.transformers_utils.tokenizer import get_tokenizer
from vllm.engine.metrics import add_global_metrics_labels

logger = create_logger("engine")

Engine = AsyncLLMEngine

engine = None


def get_engine() -> Optional[Engine]:
    global engine
    return engine


def get_engine_model_config():
    global engine
    engine_model_config = asyncio.run(engine.get_model_config())
    return engine_model_config


def get_engine_tokenizer():
    global engine
    engine_model_config = asyncio.run(engine.get_model_config())
    tokenizer = get_tokenizer(
        engine_model_config.tokenizer,
        tokenizer_mode=engine_model_config.tokenizer_mode,
        trust_remote_code=engine_model_config.trust_remote_code,
    )
    return tokenizer


def run_engine():
    global engine
    args = parse_args()
    engine_args = AsyncEngineArgs.from_cli_args(args)
    if args.model is not None:
        logger.info(f"Using model {args.model}. Starting engine")

        engine = AsyncLLMEngine.from_engine_args(engine_args)

        logger.info(f"Using model {args.model}. Engine started")

        add_global_metrics_labels(model_name=engine_args.model)
