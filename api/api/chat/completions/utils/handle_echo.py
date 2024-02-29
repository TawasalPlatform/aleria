from vllm.entrypoints.openai.protocol import (
    ChatCompletionResponseStreamChoice,
    ChatCompletionStreamResponse,
    DeltaMessage,
)


async def handle_echo(
    request, request_id, chunk_object_type, created_time, model_name, role
):
    if request.echo:
        last_msg_content = ""
        if request.messages and isinstance(request.messages, list):
            last_message = request.messages[-1]
            if last_message.get("content") and last_message.get("role") == role:
                last_msg_content = last_message["content"]

        if last_msg_content:
            for i in range(request.n):
                choice_data = ChatCompletionResponseStreamChoice(
                    index=i,
                    delta=DeltaMessage(content=last_msg_content),
                    finish_reason=None,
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
