---
name: comfy-image
description: Generate or edit images on the home ComfyUI server (comfyui.zannotti.io, Qwen-Image 2.1) with one local script, no API keys and no paid service. Use whenever a task needs an image made from text or an existing image changed - concept art, mockups, reference pictures, product shots, concept galleries, and flat orthographic views (front, side, top, rear) of one design. Use it instead of any hosted image generator or image MCP.
---

# comfy-image

One script, `comfy_image.py` next to this file, sends a Qwen-Image 2.1 workflow to the home ComfyUI server and writes the PNG. Standard library only. The workflows in `workflows/` are the ones Open WebUI uses (`hosts/vezax/open-webui/compose.yaml` in `~/code/zannotti.io`).

`S` is the script in this skill's own folder (`~/.claude/skills/comfy-image/` or `~/.config/opencode/skills/comfy-image/`):

```sh
S="<this skill's folder>/comfy_image.py"
python3 -I "$S" generate "PROMPT" --out path/name.png [--size 1024x768] [--seed N] [--negative "..."] [--steps 30]
python3 -I "$S" edit "WHAT TO CHANGE" --image source.png --out path/new.png [--seed N]
```

On success it prints `OK <file> seed=<n> <seconds>s`. Anything else starts with `FAILED:` or is a usage error: report it, do not retry blindly.

## Facts

- Server: `https://comfyui.zannotti.io` (LAN only, no auth). Set `COMFYUI_URL` to use another ComfyUI with the same nodes.
- Measured: about 30 s for a 1024x768 generate, about 80 s for an edit, when the queue is empty. The server is shared with Open WebUI and runs one job at a time, so a busy queue adds wait. Run images one after another, never in parallel: parallel calls only queue up.
- `--size` is generate only: multiples of 16, 256 to 2048 a side. An edit keeps roughly the source's aspect ratio.
- The seed is random unless given, and always printed. Reuse it to rerun an image with a changed prompt.
- `--out` is never overwritten. Pick a new name per version.
- Uploaded edit sources and server outputs are deleted from the server after 7 days. The local `--out` file is the copy that counts.
- Write prompts in full sentences: subject, material, setting, camera, light. Say "No text, no logos." when text would hurt: the model renders text readily.

## Edit is how you get consistent views

To keep one design across pictures, generate once, then `edit` that image: "Turn this into a flat orthographic side elevation of the same object: no perspective, whole object in frame, plain light grey background, even light, same design and proportions. No text." Repeat per view (front, side, top, rear, close-ups), always editing the picked original, not an earlier edit, so errors do not stack up.

Look at every image with Read before you use or show it. A generated view can still wobble or add parts.
