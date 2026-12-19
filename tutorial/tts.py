"""Render narration lines to wav and report their real durations.

Reads a JSON list of {"id", "text"} on argv[1], writes <out>/<id>.wav and
prints a JSON map of id -> duration in milliseconds. Durations are measured
from the rendered audio, never estimated from word counts, because the
recording holds each shot for exactly as long as its line takes to say.
"""
import json, sys, wave
from piper import PiperVoice

VOICE = "/tmp/voice-dl/vits-piper-en_GB-cori-high/en_GB-cori-high.onnx"

lines = json.load(open(sys.argv[1]))
out = sys.argv[2]
voice = PiperVoice.load(VOICE, config_path=VOICE + ".json")

durations = {}
for line in lines:
    path = f"{out}/{line['id']}.wav"
    with wave.open(path, "wb") as w:
        voice.synthesize_wav(line["text"], w)
    with wave.open(path, "rb") as w:
        durations[line["id"]] = round(w.getnframes() / w.getframerate() * 1000)

json.dump(durations, open(f"{out}/durations.json", "w"), indent=1)
print(json.dumps(durations))
