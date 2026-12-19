# Tutorial production

Re-records the portal guides when the screens change.

    AUTH_SECRET="tutorial-recording-secret-not-used-in-production-0001" npm run start &
    node tutorial/run-treasurer.mjs
    python3 -I tutorial/produce.py treasurer /tmp/tut/treasurer \
      "$(ls -t /tmp/tut/treasurer/video/*.webm | head -1)" <music.mp4> public/tutorial

Everything filmed is demo data served into the real screens — a minted
local session gets past the route guard, and the API calls are answered
from `fixtures.mjs`. Nothing touches the live database and no real
couple appears on camera, which is both what was asked for and the only
safe way to point a recorder at a console holding payment records.

Narration is synthesised before recording so each line's true duration is
known and every shot is held at least that long. Recording first and
narrating after is how a voice ends up describing a click that happened
four seconds ago.

The voice model is piper `en_GB-cori-high`, fetched from the sherpa-onnx
GitHub release (huggingface.co is not reachable from the build sandbox).
