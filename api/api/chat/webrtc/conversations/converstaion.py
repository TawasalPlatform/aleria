class Conversation:
    def __init__(self):
        self.messages = []
        self.handle = None

    def add(self, message):
        self.messages.append(message)

    def get(self):
        return self.messages

    def attach_send_message_chunk(self, callback):
        self.send_message_chunk = callback

    def start():
        return

    def stop():
        return
