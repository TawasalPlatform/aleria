import asyncio
import json
import logging
from nanoid import generate as nanoid
from api.chat.webrtc.conversations.converstaion import Conversation


class FakeConversation(Conversation):
    def __init__(self):
        super().__init__()
        self.faking = True
        self.interval = 0.1

    def start(self):
        self.send_message_chunk(
            "Greetings, how can I assist you today?", "assistant", nanoid(), "stopped"
        )
        # start looping and send token every 5 seconds
        loop = asyncio.get_event_loop()
        message = "Looks like its a good day today!"
        iteration = 0
        message_id = nanoid()

        def send_token():
            nonlocal iteration, message_id, loop
            tokens = message
            token = tokens[iteration]

            iteration += 1

            if iteration == len(tokens):
                state = "stopped"
            else:
                state = "typing"

            self.send_message_chunk(token, "assistant", message_id, state)

            if state == "stopped":
                iteration = 0
                message_id = nanoid()
                self.handle = loop.call_later(self.interval, send_fcall)
            else:
                self.handle = loop.call_later(self.interval, send_token)

            logging.info("Sending token %s", token)

        def send_fcall():
            nonlocal loop

            fcall = json.dumps({"id": nanoid(), "name": "fake-fcall"})
            self.send_message_chunk(f"{fcall}\n", "assistant", message_id, "typing")

            self.handle = loop.call_later(self.interval, send_token)

        if self.faking:
            self.handle = loop.call_later(self.interval, send_fcall)

    def stop(self):
        if self.handle:
            self.handle.cancel
            self.handle = None
