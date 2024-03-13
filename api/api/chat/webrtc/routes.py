import asyncio
import json
import logging
import secrets
import time
import uuid

from aiortc import (
    RTCPeerConnection,
    RTCSessionDescription,
    RTCConfiguration,
    RTCIceServer,
    RTCIceCandidate,
)
from aiortc.contrib.media import MediaBlackhole, MediaPlayer, MediaRelay
from api.chat.llm.engine import Engine, get_engine
from api.chat.webrtc.conversations.llm import LLMConversation
from api.logger.ContextLogger import create_logger
from fastapi import Depends, FastAPI, Request
from fastapi.openapi.docs import HTMLResponse
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBasic
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from nanoid import generate as nanoid
from api.chat.webrtc.conversations.fake import FakeConversation

# from app import exception_handler
# from app.my_media_transform_check import AudioTransformTrack, VideoTransformTrack
# from app.settings import Settings
from fastapi import APIRouter

security = HTTPBasic()

logger = create_logger("webrtc")
logger.setLevel("INFO")

router = APIRouter()

pcs = set()
dcs = set()


@router.on_event("shutdown")
async def on_shutdown():
    logger.info("Shutting down webrtc router")
    # close peer connections
    coros = [await pc.close() for pc in pcs.copy()]
    if coros:
        await asyncio.gather(*coros)
    pcs.clear()


@router.on_event("startup")
async def on_startup():
    logger.info("Starting up webrtc router")


@router.get("/offer", include_in_schema=False)
@router.post("/offer", include_in_schema=False)
async def offer(request: Request):
    pc_id = "PeerConnection(%s)" % nanoid()

    def log_info(msg, *args):
        logger.info(pc_id + " " + msg, *args)

    log_info("Offer arrived")

    params = await request.json()
    offer = RTCSessionDescription(sdp=params["sdp"], type=params["type"])

    pc = RTCPeerConnection(
        RTCConfiguration(
            iceServers=[
                RTCIceServer(
                    urls="turn:10.100.1.46:4080",
                    username="imooZ6zohk8ooLahsheh3adu",
                    credential="iu2Augh3cheingae5oeleith",
                ),
            ]
        )
    )
    pcs.add(pc)

    # logging ip
    log_info("Created for %s", request.headers)

    # # prepare local media
    # player = MediaPlayer(os.path.join(ROOT, "demo-instruct.wav"))
    # if args.record_to:
    #     recorder = MediaRecorder(args.record_to)
    # else:
    #     recorder = MediaBlackhole()

    conversation = create_conversation(params["conversation_type"])

    @pc.on("datachannel")
    def on_datachannel(channel):
        log_info("Data channel %s arrived", channel.label)
        dcs.add(channel)

        @channel.on("message")
        def on_message(message):
            log_info("Data channel message %s", message)
            if isinstance(message, str):
                message = json.loads(message)
                if "status" in message and message["status"] == "health":
                    channel.send(json.dumps({"status": "ok"}))
                    conversation.attach_send_message_chunk(send_message_chunk)
                    conversation.start()
                else:
                    conversation.add(message)

        def send_message_chunk(token: str, role: str, message_id: str, status: str):
            channel.send(
                json.dumps(
                    {
                        "token": token,
                        "role": role,
                        "message_id": message_id,
                        "status": status,
                        "type": "chunk",
                    }
                )
            )

    @pc.on("connectionstatechange")
    async def on_connectionstatechange():
        log_info("Connection state is %s", pc.connectionState)
        # handle connection state change with switch
        match pc.connectionState:
            case "failed" | "closed":
                conversation.stop()
                await pc.close()
                pcs.discard(pc)

    @pc.on("iceconnectionstatechange")
    async def on_iceconnectionstatechange():
        log_info("ICE connection state is %s", pc.iceConnectionState)

    # @pc.on("track")
    # def on_track(track):
    #     log_info("Track %s received", track.kind)

    #     if track.kind == "audio":
    #         pc.addTrack(player.audio)
    #         recorder.addTrack(track)
    #     elif track.kind == "video":
    #         pc.addTrack(
    #             VideoTransformTrack(
    #                 relay.subscribe(track), transform=params["video_transform"]
    #             )
    #         )
    #         if args.record_to:
    #             recorder.addTrack(relay.subscribe(track))

    #     @track.on("ended")
    #     async def on_ended():
    #         log_info("Track %s ended", track.kind)
    #         await recorder.stop()

    # handle offer
    await pc.setRemoteDescription(offer)
    # await recorder.start()

    # send answer
    answer = await pc.createAnswer()
    await pc.setLocalDescription(answer)

    logger.info("Sending answer")

    return JSONResponse(
        {"sdp": pc.localDescription.sdp, "type": pc.localDescription.type},
    )


def create_conversation(type: str):
    match type:
        case "llm":
            return LLMConversation(engine=get_engine())
        case "fake":
            return FakeConversation()
        case _:
            raise NotImplementedError(f"Conversation type {type} not implemented yet")


def base64(hmac_result):
    import base64

    return base64.b64encode(hmac_result).decode()


def hmac(input_buffer, key):
    import hmac
    import hashlib

    key_bytes = key.encode()
    input_buffer_bytes = input_buffer.encode()
    hmac_result = hmac.new(key_bytes, input_buffer_bytes, hashlib.sha256).digest()
    return hmac_result
