import asyncio
import logging
from typing import AsyncGenerator
from api.chat.llm.engine import Engine
from api.logger.ContextLogger import create_logger
from nanoid import generate as nanoid
from api.chat.webrtc.conversations.converstaion import Conversation
from vllm import RequestOutput

from vllm.engine.arg_utils import AsyncEngineArgs
from vllm.engine.async_llm_engine import AsyncLLMEngine
from vllm.sampling_params import SamplingParams
from vllm.transformers_utils.tokenizer import get_tokenizer

logger = create_logger("webrtc.conversation.llm")


class LLMConversation(Conversation):
    def __init__(self, engine: Engine):
        super().__init__()
        self.engine = engine

    def add(self, message):
        self.messages.append(message)

        async def answer(engine: AsyncLLMEngine, message):
            message_id = nanoid()

            prev_value = ""

            def extract_delta(gen: RequestOutput):
                nonlocal prev_value
                new_text = gen.outputs[-1].text
                delta = new_text[len(prev_value) :]
                prev_value = new_text
                return delta

            samplingparams = SamplingParams(max_tokens=512, temperature=0.9)

            async for gen in engine.generate(
                message["content"],
                samplingparams,
                f"cmpl-{message_id}",
            ):
                gen: RequestOutput

                delta = extract_delta(gen)

                self.send_message_chunk(delta, "assistant", message_id, "typing")

            self.send_message_chunk("", "assistant", message_id, "stopped")

        asyncio.create_task(answer(self.engine, message))

    def start(self):
        self.send_message_chunk(
            "Greetings, I am ready. How can i assist you today?",
            "assistant",
            nanoid(),
            "stopped",
        )

    def stop(self):
        pass
