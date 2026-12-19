/**
 * Records a tutorial from a script, and emits everything the finished
 * video needs: the picture, the narration offsets, and the caption cues.
 *
 * Order matters. Narration is synthesised BEFORE recording so each line's
 * true duration is known, and every shot is then held for at least that
 * long. Recording first and narrating afterwards is how a voice ends up
 * describing a click that happened four seconds ago.
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";

import { openStage, stub, mintCookie } from "./harness.mjs";

export async function record({ name, beats, chapters, setup, viewport, expectFail = [] }) {
  const work = `/tmp/tut/${name}`;
  rmSync(work, { recursive: true, force: true });
  mkdirSync(`${work}/audio`, { recursive: true });
  mkdirSync(`${work}/video`, { recursive: true });

  /* ---- 1. narration first, so durations are facts not guesses -------- */
  const lines = beats.map((b, i) => ({ id: `l${String(i).padStart(3, "0")}`, text: b.say }));
  writeFileSync(`${work}/lines.json`, JSON.stringify(lines, null, 1));
  execFileSync(
    "python3",
    ["-I", "/home/claude/rcz-couples-conference/tutorial/tts.py", `${work}/lines.json`, `${work}/audio`],
    { stdio: ["ignore", "pipe", "inherit"] },
  );
  const durations = JSON.parse(readFileSync(`${work}/audio/durations.json`, "utf8"));
  console.log(`[${name}] narration rendered: ${lines.length} lines`);

  /* ---- 2. record, holding each shot for its line --------------------- */
  const stage = await openStage({ viewport, video: `${work}/video` });

  // A stub that does not match leaves the real, database-less server to
  // answer, which 503s and renders nothing — narration then describes a
  // screen that never appeared. Collected here so it cannot pass unseen.
  const missed = [];
  stage.page.on("response", (res) => {
    const u = new URL(res.url());
    // Some failures are the correct answer: the console probes the couple
    // portal to decide whether to show the Attendee switch, and a
    // treasurer holding no couple session SHOULD be refused. Those are
    // listed by the caller rather than silently tolerated here.
    const expected = expectFail.some((pat) => u.pathname.startsWith(pat));
    if (u.pathname.startsWith("/api/") && res.status() >= 400 && !expected) {
      missed.push(`${res.status()} ${u.pathname}`);
    }
  });
  const ctx = await setup(stage);

  const marks = [];
  // A beat's audio starts a touch after its action begins, so the viewer
  // sees the cursor move before being told what it is doing.
  const LEAD_IN = 260;

  for (let i = 0; i < beats.length; i += 1) {
    const beat = beats[i];
    const id = lines[i].id;
    const spoken = durations[id];
    const started = stage.at();

    await beat.do(stage, ctx);

    // Hold until the line has had time to finish, plus a breath.
    const elapsed = stage.at() - started;
    const need = spoken + LEAD_IN + 420 - elapsed;
    if (need > 0) await stage.hold(need);

    marks.push({ id, chapter: beat.chapter, startMs: started + LEAD_IN, durMs: spoken, text: beat.caption ?? beat.say });
    console.log(`  ${id} ${beat.chapter} @${(started / 1000).toFixed(1)}s +${(spoken / 1000).toFixed(1)}s`);
  }

  const raw = await stage.finish();

  if (missed.length) {
    console.error(`\n[${name}] UNSTUBBED API CALLS — the picture will have gaps:`);
    for (const m of [...new Set(missed)]) console.error(`   ${m}`);
    throw new Error(`${new Set(missed).size} unstubbed API call(s); fix the stubs and re-record`);
  }
  writeFileSync(`${work}/marks.json`, JSON.stringify({ marks, chapters }, null, 1));
  console.log(`[${name}] recorded: ${raw}`);
  return { work, raw, marks, chapters };
}

export { stub, mintCookie };
