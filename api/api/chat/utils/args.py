import argparse


def parse_args():
    parser = argparse.ArgumentParser(description="WebRTC chat", exit_on_error=False)

    parser.add_argument("--host", type=str, default="0.0.0.0", help="host name")
    parser.add_argument("--port", type=int, default=8888, help="port number")

    args, unknown = parser.parse_known_args()

    return args
