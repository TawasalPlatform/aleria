import logging
from api.logger.ContextLogger import create_logger
from vllm.entrypoints.openai.protocol import (
    ChatCompletionResponseStreamChoice,
    ChatCompletionStreamResponse,
    DeltaMessage,
    UsageInfo,
)
from vllm.outputs import RequestOutput


logger = create_logger("app")


async def handle_response_stream(
    result_generator, request, request_id, chunk_object_type, created_time, model_name
):
    # Send response for each token for each request.n (index)
    previous_texts = [""] * request.n
    previous_num_tokens = [0] * request.n
    finish_reason_sent = [False] * request.n
    # FINAL_RESPONSE = []
    async for res in result_generator:
        res: RequestOutput
        for output_index, output in enumerate(res.outputs):
            # i = output.index
            i = output_index
            if finish_reason_sent[i]:
                continue
            if output.finish_reason is None:
                delta_text = output.text[len(previous_texts[i]) :]
                previous_texts[i] = output.text
                previous_num_tokens[i] = len(output.token_ids)
                choice_data = ChatCompletionResponseStreamChoice(
                    index=i, delta=DeltaMessage(content=delta_text), finish_reason=None
                )
                chunk = ChatCompletionStreamResponse(
                    id=request_id,
                    object=chunk_object_type,
                    created=created_time,
                    choices=[choice_data],
                    model=model_name,
                )
                data = chunk.model_dump_json(exclude_unset=True)
                yield f"data: {data}\n\n"
            else:
                logger.info("enter last token")
                prompt_tokens = len(res.prompt_token_ids)
                final_usage = UsageInfo(
                    prompt_tokens=prompt_tokens,
                    completion_tokens=previous_num_tokens[i],
                    total_tokens=prompt_tokens + previous_num_tokens[i],
                )
                choice_data = ChatCompletionResponseStreamChoice(
                    index=i, delta={}, finish_reason=output.finish_reason
                )
                chunk = ChatCompletionStreamResponse(
                    id=request_id,
                    object=chunk_object_type,
                    created=created_time,
                    choices=[choice_data],
                    model=model_name,
                )
                if final_usage is not None:
                    chunk.usage = final_usage
                data = chunk.model_dump_json(exclude_unset=True, exclude_none=True)
                yield f"data: {data}\n\n"
                finish_reason_sent[i] = True
