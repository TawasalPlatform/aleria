import logging
import socket
import sys
import time
from types import TracebackType
from typing import Mapping, Optional
from api.logger.ContextMiddleware import request_context
from api.logger.RemoteLoggingHandler import RemoteLoggingHandler

stream = logging.StreamHandler(sys.stdout)
stream.setFormatter(
    logging.Formatter(
        "%(asctime)s - %(name)s - %(levelname)s - %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )
)
handlers = [stream, RemoteLoggingHandler()]


class ContextLogger(logging.Logger):
    def __init__(self, name):
        super().__init__(name)
        self.extra = {}
        self.handlers = handlers.copy()

    # Merging extras
    def makeRecord(
        self,
        name: str,
        level: int,
        fn: str,
        lno: int,
        msg: object,
        args: tuple[object, ...] | Mapping[str, object],
        exc_info: (
            tuple[type[BaseException], BaseException, TracebackType | None]
            | tuple[None, None, None]
            | None
        ),
        func: str | None = None,
        extra: Mapping[str, object] | None = None,
        sinfo: str | None = None,
    ) -> logging.LogRecord:
        if extra is None:
            extra = {}
        args_context = {"args": args[0]} if args else {}
        merged_extra = {
            **extra,
            "extra": {
                "level": logging.getLevelName(level).lower(),
                **request_context(),
                **env_context(),
                **args_context,
            },
        }

        return super().makeRecord(
            name, level, fn, lno, msg, args, exc_info, func, merged_extra, sinfo
        )


def env_context():
    return {"env": {"service": "api", "machine": socket.gethostname()}}


def create_logger(name: str):
    return ContextLogger(name)
