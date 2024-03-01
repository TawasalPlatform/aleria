import logging
from datetime import datetime
import sys
import time
from types import TracebackType
from typing import Mapping, Optional

import supabase

logging.getLogger("httpx").setLevel(logging.WARNING)


class SupabaseLoggingHandler(logging.Handler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.client = supabase.create_client(
            "https://acdqyzkmxtenyoamguom.supabase.co",
            "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFjZHF5emtteHRlbnlvYW1ndW9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDU5MTQ2OTcsImV4cCI6MjAyMTQ5MDY5N30.i7msIsu-JGOouLWz_v9MJVLWtbfi_gXZEWWjR5xGMhc",
        )

    def emit(self, record):
        log_data = {
            "timestamp": datetime.utcnow().isoformat(),
            "message": record.message,
            "domain": record.name,
            "user_id": record.extra["user_id"] if "user_id" in record.extra else None,
            "extra": record.extra,
        }
        try:
            self.client.table("logs").insert(log_data).execute()
        except Exception as e:
            print(f"Error logging to Supabase: {e}")


handlers = [logging.StreamHandler(sys.stdout), SupabaseLoggingHandler()]


class ContextLogger(logging.Logger):
    def __init__(self, name):
        super().__init__(name)
        self.extra = {}
        # print(f"Created logger for {name}")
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
            extra = {"extra": self.extra}
        else:
            extra = {**self.extra, "extra": extra}

        return super().makeRecord(
            name, level, fn, lno, msg, args, exc_info, func, extra, sinfo
        )


def create_logger(name: str):
    return ContextLogger(name)
