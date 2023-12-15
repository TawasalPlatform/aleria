#!/usr/bin/env bash

while :;do poetry run python app.py --port 9001 --model TheBloke/Mistral-7B-Instruct-v0.2-AWQ -q awq --dtype half --trust-remote-code --host 0.0.0.0 --worker-use-ray;done
