# Click on screen (macOS)

`gravity click` is on `main` and ships in the next release. 0.1.5 does not have it, so you need a build of `main` until then.

`gravity click "INSTRUCTION"` takes a screenshot of your main display and asks a running Granite Vision server where INSTRUCTION is. It then shows a red dot there. You press Return to click on the dot. It runs on macOS only.

## 1. Start a Granite Vision server

`gravity click` never starts a server. It sends the screenshot to one that is already running, at http://127.0.0.1:9931 unless you pass `--url`.

The model is [ibm-granite/granite-vision-5.0-4b](https://huggingface.co/ibm-granite/granite-vision-5.0-4b) (Apache-2.0). Convert it with `convert_hf_to_gguf.py` from the gravity source: once with `--outtype f16` for the text model, then again with `--mmproj` added for the vision projector. Serve the two files:

```bash
gravity serve -m MODEL.gguf --mmproj MMPROJ.gguf
```

Add `--lora ADAPTER.gguf` to load an adapter. We have not published a grounding adapter yet. How close the dot lands depends on the model and adapter you load.

## 2. Click

```bash
gravity click "the Save button"
```

A red dot appears with the label "Return: click   Esc: cancel". The terminal prints the point and waits; you do not type anything there.

- Return clicks on the dot.
- Esc, any other key, or 60 s without a key cancels. Nothing is clicked.
- Before the click, `gravity click` captures the screen under the dot again. If it changed since the screenshot, nothing is clicked.
- If the dot cannot take keyboard focus, nothing is clicked.
- Ctrl-C in the terminal removes the dot. Nothing is clicked.

To see where it would click without clicking:

```bash
gravity click --dry-run "the Save button"
gravity click --show 5 "the Save button"
```

`--dry-run` prints the model's reply, the box and the screen point as one JSON line, with no dot. `--show 5` shows the dot for 5 s, then exits.

## Permissions

`gravity click` runs as the app "Gravity Click" (`libexec/gravity/Gravity Click.app`, no Dock icon). macOS gives the permissions to "Gravity Click", not to your terminal. Both are in System Settings > Privacy & Security:

- Screen Recording, for the screenshot.
- System & App Protection Override on macOS 27.3 and later (Accessibility before 27.3), for the click. `--dry-run` and `--show` do not need it.

The first run asks macOS for what is missing, opens System Settings, prints which toggles to switch on, and exits with code 3. Switch them on for "Gravity Click", then run `gravity click` again. You do not need to restart the terminal.

Release builds sign "Gravity Click" with the project's self-signed certificate, the same one every release, so the toggles stay on across updates. If you used an ad-hoc build before the first signed release, switch the toggles on once more after updating: macOS sees a new signature. A build from source is ad-hoc signed, and macOS treats each new build as a new app; if `gravity click` asks again after a rebuild, switch the toggles off and on again.

## Options

| Option | What it does |
|---|---|
| `--url URL` | server to ask (default http://127.0.0.1:9931) |
| `--dry-run` | print the result as one JSON line; no dot, no click |
| `--show SECONDS` | show the dot that long, then exit; never clicks |
| `--image PNG` | use this image instead of a screenshot (tests) |
| `--scale S` | pixels per screen point (tests, with `--image`) |

`gravity click --help` prints the full list.

## Exit codes

| Code | Meaning |
|---|---|
| 0 | clicked, or `--dry-run` / `--show` finished |
| 1 | cancelled; nothing clicked |
| 2 | usage error, no server at the URL, or the request failed |
| 3 | permission missing |
| 4 | the model's reply holds no box |
