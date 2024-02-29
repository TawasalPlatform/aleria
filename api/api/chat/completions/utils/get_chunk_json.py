from vllm.entrypoints.openai.protocol import (
    ChatCompletionResponseStreamChoice,
    ChatCompletionStreamResponse,
    DeltaMessage,
)


def get_chunk_json(content, request_id, created_time, model_name, chunk_object_type):
    choice_data = ChatCompletionResponseStreamChoice(
        index=0, delta=DeltaMessage(content=content), finish_reason=None
    )
    chunk = ChatCompletionStreamResponse(
        id=request_id,
        object=chunk_object_type,
        created=created_time,
        choices=[choice_data],
        model=model_name,
    )
    chunk = chunk.model_dump_json(exclude_unset=True)
    print(f"final_chunk = {chunk}")
    return chunk
