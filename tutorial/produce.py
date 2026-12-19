"""Assemble a finished tutorial: picture, narration, music, captions.

Narration is placed at the offsets the recorder measured, so a line lands
on the action it describes. The music is ducked by the narration itself
rather than set to a fixed low level — a constant bed either drowns a
quiet line or disappears under a loud one.
"""
import json, subprocess, sys, os

name, work, raw, music, out_dir = sys.argv[1:6]
marks = json.load(open(f"{work}/marks.json"))
cues, chapters = marks["marks"], marks["chapters"]

dur = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration",
    "-of","default=nw=1:nk=1", raw], capture_output=True, text=True).stdout.strip())

# ---- narration: one delayed stream per line, summed -------------------
inputs, filters, labels = ["-i", raw], [], []
for i, c in enumerate(cues):
    inputs += ["-i", f"{work}/audio/{c['id']}.wav"]
    filters.append(f"[{i+1}:a]adelay={c['startMs']}|{c['startMs']},volume=1.9[n{i}]")
    labels.append(f"[n{i}]")
filters.append("".join(labels) + f"amix=inputs={len(cues)}:normalize=0:dropout_transition=0[vo]")

# ---- music: trimmed to length, faded, then ducked by the voice --------
inputs += ["-stream_loop", "-1", "-i", music]
m = len(cues) + 1
filters.append(
    f"[{m}:a]atrim=0:{dur:.2f},asetpts=N/SR/TB,volume=0.17,"
    f"afade=t=in:st=0:d=2.5,afade=t=out:st={max(0,dur-3):.2f}:d=3[bed]"
)
filters.append("[vo]asplit=2[vo1][key]")
filters.append(
    "[bed][key]sidechaincompress=threshold=0.015:ratio=14:attack=18:release=420[duck]"
)
filters.append("[vo1][duck]amix=inputs=2:normalize=0[mix]")

mp4 = f"{out_dir}/{name}.mp4"
subprocess.run([
    "ffmpeg","-y","-v","error", *inputs,
    "-filter_complex", ";".join(filters),
    "-map","0:v","-map","[mix]",
    "-c:v","libx264","-preset","medium","-crf","26","-pix_fmt","yuv420p",
    "-movflags","+faststart","-r","24",
    "-c:a","aac","-b:a","112k","-ac","2","-shortest", mp4,
], check=True)

# ---- captions ---------------------------------------------------------
def ts(ms):
    h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d}.{ms:03d}"

with open(f"{out_dir}/{name}.vtt", "w") as f:
    f.write("WEBVTT\n\n")
    for i, c in enumerate(cues, 1):
        # Captions sit above the player's own controls so they never cover
        # the button being demonstrated.
        f.write(f"{i}\n{ts(c['startMs'])} --> {ts(c['startMs'] + c['durMs'])} line:84%,end\n{c['text']}\n\n")

# ---- chapters ---------------------------------------------------------
seen, chlist = set(), []
for c in cues:
    if c["chapter"] not in seen:
        seen.add(c["chapter"])
        title = next((x["title"] for x in chapters if x["id"] == c["chapter"]), c["chapter"])
        chlist.append({"id": c["chapter"], "title": title, "startMs": c["startMs"]})
json.dump({"durationMs": int(dur*1000), "chapters": chlist},
          open(f"{out_dir}/{name}.chapters.json","w"), indent=1)

print(json.dumps({"mp4": mp4, "seconds": round(dur,1),
                  "chapters": [c["title"] for c in chlist]}))
