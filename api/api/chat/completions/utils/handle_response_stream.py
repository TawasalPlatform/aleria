from api.logger.ContextLogger import create_logger
from pydantic import BaseModel
from vllm.outputs import RequestOutput


logger = create_logger("app")


async def handle_response_stream(result_generator):
    # Send response for each token for each request.n (index)
    previous_text = ""
    async for res in result_generator:
        res: RequestOutput
        for _, output in enumerate(res.outputs):
            if output.finish_reason is None:
                delta_text = output.text[len(previous_text) :]
                previous_text = output.text

                yield MessageChunk(**{"delta": {"content": delta_text}})


class MessageChunkDelta(BaseModel):
    content: str


class MessageChunk(BaseModel):
    delta: MessageChunkDelta

    def encode(self, charset="utf-8"):
        return self.model_dump_json().encode(charset)
