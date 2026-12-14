#!/usr/bin/env python3
"""Run in an episode folder: public/alignment.json (ElevenLabs characters) -> src/captions.json."""
import difflib, json, pathlib, re

norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())

def main():
    data = json.loads(pathlib.Path("public/alignment.json").read_text())
    a = data.get("alignment", data)
    chars, st, en = a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]
    heard, cur, depth = [], None, 0
    for c, s, e in zip(chars, st, en):
        if c == "[": depth += 1
        if depth or c.isspace():
            if cur: heard.append(cur); cur = None
            if c == "]": depth -= 1
            continue
        if cur: cur[0] += c; cur[2] = e
        else: cur = [c, s, e]
    if cur: heard.append(cur)
    script = pathlib.Path("script.txt").read_text().split()
    say = pathlib.Path("pronunciation.json")
    say = json.loads(say.read_text()) if say.exists() else {}
    spoken = [norm(say.get(w.strip('.,?!"'), w)) for w in script]
    times = [None] * len(script)
    m = difflib.SequenceMatcher(a=spoken, b=[norm(h[0]) for h in heard], autojunk=False)
    for b in m.get_matching_blocks():
        for k in range(b.size): times[b.a + k] = heard[b.b + k][1:]
    matched = sum(t is not None for t in times) / len(script)
    if matched < 0.95:
        raise SystemExit(f"only {matched:.0%} of script words are in alignment.json; regenerate the voice")
    for i, t in enumerate(times):
        if t is None:
            prev = times[i - 1][1] if i else 0.0
            times[i] = [prev, prev + 0.2]
    words = [{"w": w.strip('.,?!"'), "s": round(s, 3), "e": round(e, 3)} for w, (s, e) in zip(script, times)]
    dur = round(max(en) + 0.6, 2)
    pathlib.Path("src/captions.json").write_text(json.dumps({"durationSec": dur, "words": words}))
    print(f"{len(words)} words, {dur}s")

if __name__ == "__main__":
    main()
