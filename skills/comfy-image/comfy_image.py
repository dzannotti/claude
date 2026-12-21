#!/usr/bin/env python3
import argparse
import json
import mimetypes
import os
import random
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

WORKFLOWS = Path(__file__).resolve().parent / "workflows"
BASE = os.environ.get("COMFYUI_URL", "https://comfyui.zannotti.io").rstrip("/")


def call(path, data=None, headers=None):
    request = urllib.request.Request(BASE + path, data=data, headers=headers or {})
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            return response.read()
    except urllib.error.HTTPError as error:
        sys.exit(f"FAILED: ComfyUI {path} answered HTTP {error.code}: {error.read().decode(errors='replace')[:2000]}")
    except urllib.error.URLError as error:
        sys.exit(f"FAILED: cannot reach ComfyUI at {BASE}: {error.reason}")


def upload(path):
    boundary = uuid.uuid4().hex
    name = f"agent-{uuid.uuid4().hex}{path.suffix.lower()}"
    kind = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    head = f'--{boundary}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: {kind}\r\n\r\n'
    body = head.encode() + path.read_bytes() + f"\r\n--{boundary}--\r\n".encode()
    stored = json.loads(call("/upload/image", body, {"Content-Type": f"multipart/form-data; boundary={boundary}"}))
    return f"{stored['subfolder']}/{stored['name']}" if stored.get("subfolder") else stored["name"]


def size(text):
    try:
        width, height = (int(part) for part in text.lower().split("x"))
    except ValueError:
        raise argparse.ArgumentTypeError("size is WIDTHxHEIGHT, for example 1024x1024")
    if width % 16 or height % 16 or not (256 <= width <= 2048 and 256 <= height <= 2048):
        raise argparse.ArgumentTypeError("width and height are multiples of 16, from 256 to 2048")
    return width, height


def build(args):
    workflow = json.loads((WORKFLOWS / f"{args.mode}.json").read_text())
    workflow["5"]["inputs"]["prompt"] = args.prompt
    workflow["5"]["inputs"]["negative_prompt"] = args.negative
    workflow["8"]["inputs"]["seed"] = args.seed
    workflow["8"]["inputs"]["steps"] = args.steps
    if args.mode == "generate":
        workflow["7"]["inputs"]["width"], workflow["7"]["inputs"]["height"] = args.size
    else:
        workflow["4"]["inputs"]["image"] = upload(args.image)
    return workflow


def wait(prompt_id, timeout):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        entry = json.loads(call(f"/history/{prompt_id}")).get(prompt_id)
        status = (entry or {}).get("status", {})
        if status.get("status_str") == "error":
            errors = [message[1] for message in status.get("messages", []) if message[0] == "execution_error"]
            sys.exit(f"FAILED: ComfyUI could not run the workflow: {json.dumps(errors)[:2000]}")
        if status.get("completed"):
            return entry["outputs"]
        time.sleep(2)
    call("/queue", json.dumps({"delete": [prompt_id]}).encode(), {"Content-Type": "application/json"})
    sys.exit(f"FAILED: no image after {timeout}s. Prompt {prompt_id} was taken off the queue if it had not started.")


def main():
    parser = argparse.ArgumentParser(description="Make or edit one image with the home ComfyUI server (Qwen-Image 2.1).")
    parser.add_argument("mode", choices=["generate", "edit"])
    parser.add_argument("prompt")
    parser.add_argument("--out", type=Path, required=True, help="PNG to write; never overwritten")
    parser.add_argument("--image", type=Path, help="source image, required for edit")
    parser.add_argument("--size", type=size, default=(1024, 1024), help="generate only, WIDTHxHEIGHT, default 1024x1024")
    parser.add_argument("--negative", default="")
    parser.add_argument("--seed", type=int, default=None)
    parser.add_argument("--steps", type=int, default=30)
    parser.add_argument("--timeout", type=int, default=900, help="seconds to wait, queue time included")
    args = parser.parse_args()

    if args.mode == "edit" and (args.image is None or not args.image.is_file()):
        parser.error("edit needs --image pointing at an existing file")
    if args.mode == "generate" and args.image is not None:
        parser.error("--image is for edit only")
    if args.out.exists():
        parser.error(f"{args.out} is already there; pick another name")
    args.out.parent.mkdir(parents=True, exist_ok=True)
    if args.seed is None:
        args.seed = random.randrange(2**32)

    started = time.monotonic()
    request = {"prompt": build(args), "client_id": uuid.uuid4().hex}
    queued = json.loads(call("/prompt", json.dumps(request).encode(), {"Content-Type": "application/json"}))
    outputs = wait(queued["prompt_id"], args.timeout)
    images = [image for node in outputs.values() for image in node.get("images", [])]
    if not images:
        sys.exit(f"FAILED: the workflow finished without an image: {json.dumps(outputs)[:2000]}")
    query = urllib.parse.urlencode({key: images[0][key] for key in ("filename", "subfolder", "type")})
    args.out.write_bytes(call(f"/view?{query}"))
    print(f"OK {args.out} seed={args.seed} {time.monotonic() - started:.0f}s")


if __name__ == "__main__":
    main()
