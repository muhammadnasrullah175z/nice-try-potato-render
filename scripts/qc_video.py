#!/usr/bin/env python3
"""Automated QC for a rendered video. Prints a Markdown table and exits 1 on any FAIL.

Usage: qc_video.py final.mp4 [--expect-fps 30] [--expect-size 1080x1920]
       [--min-dur 55] [--max-dur 68] [--expect-frames N] [--lufs -14] [--report qc-auto.md] [--reference]

--reference: measure only (REFERENSI / NILAI). Prints the same table, always exits 0, ignores size and duration limits.
Thresholds come from references/gap-analysis.md (5 reference shorts: dead air 0-0.2%, true peak -1.8..-2.2 dBTP,
LRA 2.2-3.2, mean frame difference 6.5-9.3, near-static frames 4-19%).
"""
import argparse, json, re, subprocess, sys

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("--expect-fps", type=float, default=30)
    ap.add_argument("--expect-size", default="1080x1920")
    ap.add_argument("--min-dur", type=float, default=0); ap.add_argument("--max-dur", type=float, default=68)
    ap.add_argument("--lufs", type=float, default=-14); ap.add_argument("--report"); ap.add_argument("--reference", action="store_true")
    ap.add_argument("--expect-frames", type=int, help="exact video frame count, taken from the storyboard (CHECK mode)")
    a = ap.parse_args(); rows = []
    def add(name, ok, detail=""): rows.append((name, "PASS" if ok else "FAIL", detail))

    j = json.loads(run(["ffprobe","-v","error","-count_frames","-show_entries",
        "stream=codec_type,width,height,r_frame_rate,pix_fmt,nb_read_frames,duration:format=duration",
        "-of","json",a.video]).stdout)
    vids = [s for s in j.get("streams", []) if s.get("codec_type")=="video"]
    if not vids or "format" not in j:
        print(f"| Check | Result | Detail |\n|---|---|---|\n| Readable video | FAIL | ffprobe found no video stream in {a.video} |")
        return 1
    v = vids[0]
    aud = [s for s in j.get("streams", []) if s["codec_type"]=="audio"]
    dur = float(j["format"]["duration"]); n, d = v["r_frame_rate"].split("/"); fps = float(n)/float(d)
    size = f'{v["width"]}x{v["height"]}'
    add("Resolution", a.reference or size == a.expect_size, size)
    add("Frame rate", abs(fps-a.expect_fps) < 0.01, f"{fps:.3f}")
    add("Duration", a.reference or a.min_dur <= dur <= a.max_dur, f"{dur:.2f}s (limits {a.min_dur:g}-{a.max_dur:g}s; references 59.5-66.8s)")
    add("Pixel format yuv420p", v.get("pix_fmt") == "yuv420p", v.get("pix_fmt",""))
    vdur = float(v.get("duration", dur)); frames = int(v.get("nb_read_frames", 0)); exp = round(vdur*fps)
    add("Frame count", abs(frames-exp) <= 2, f"{frames} vs expected {exp}")
    if a.expect_frames: add("Exact frame count", frames == a.expect_frames, f"{frames} vs required {a.expect_frames}")
    add("Audio stream", bool(aud), f"{len(aud)} stream(s)")
    if aud:
        adur = float(aud[0].get("duration", dur)); add("A/V length match", abs(adur-vdur) < 0.25, f"video {vdur:.2f}s / audio {adur:.2f}s")

    e = run(["ffmpeg","-hide_banner","-i",a.video,"-vf","blackdetect=d=0.1:pix_th=0.08,freezedetect=n=0.002:d=1.5",
             "-af" if aud else "-an", *(["silencedetect=n=-45dB:d=0.8"] if aud else []), "-f","null","-"]).stderr
    blacks = re.findall(r"black_start:([0-9.]+) black_end:([0-9.]+)", e)
    add("Black frames", not blacks, ", ".join(f"{float(s):.2f}-{float(t):.2f}s" for s,t in blacks))
    freezes = re.findall(r"freeze_start: ([0-9.]+)", e)
    add("Frozen video >1.5s", not freezes, ", ".join(f"{float(s):.2f}s" for s in freezes))
    if aud:
        sil = re.findall(r"silence_start: ([0-9.]+)", e)
        add("Audio gaps >0.8s", not sil, ", ".join(f"{float(s):.2f}s" for s in sil))
        l = run(["ffmpeg","-hide_banner","-nostats","-i",a.video,"-af","ebur128=peak=true","-f","null","-"]).stderr
        m = re.findall(r"I:\s+(-?[0-9.]+) LUFS", l)
        if m:
            lu = float(m[-1]); add("Integrated loudness", abs(lu-a.lufs) <= 2, f"{lu} LUFS (target {a.lufs})")
        lra = re.findall(r"LRA:\s+(-?[0-9.]+) LU", l)
        if lra: add("Loudness range (LRA <= 3.5)", float(lra[-1]) <= 3.5, f"{lra[-1]} LU (references 2.2-3.2)")
        tp = re.findall(r"Peak:\s+(-?[0-9.]+) dBFS", l)
        if tp: add("True peak <= -1.0 dBTP", float(tp[-1]) <= -1.0, f"{tp[-1]} dBTP (references -1.8 to -2.2)")
        mom = [float(x) for x in re.findall(r"M:\s*(-?[0-9.]+)\s+S:", l)]; mom = [x for x in mom if x > -70]
        if mom:
            dead = 100 * sum(x < -26 for x in mom) / len(mom)
            add("Dead air (momentary < -26 LUFS) <= 3%", dead <= 3, f"{dead:.1f}% of the time (references 0-0.2%)")
    ys = run(["ffmpeg","-hide_banner","-nostats","-i",a.video,"-vf","scale=90:160,signalstats,metadata=print:key=lavfi.signalstats.YDIF:file=-","-an","-f","null","-"]).stdout
    yd = [float(x) for x in re.findall(r"YDIF=([0-9.]+)", ys)]
    if yd:
        mean = sum(yd)/len(yd); still = 100*sum(x < 1.2 for x in yd)/len(yd)
        add("Motion: mean frame difference >= 5", mean >= 5, f"{mean:.2f} (references 6.5-9.3)")
        add("Near-static frames <= 20%", still <= 20, f"{still:.1f}% (references 4-19%)")
    md = "| Check | Result | Detail |\n|---|---|---|\n" + "\n".join(f"| {r[0]} | {r[1]} | {r[2]} |" for r in rows)
    md += "\n\nVisual checks (guides/13) still required: characters, continuity, density, grounding, captions.\n"
    print(md)
    if a.report: open(a.report,"w").write(md)
    return 0 if a.reference else (1 if any(r[1]=="FAIL" for r in rows) else 0)

if __name__ == "__main__":
    sys.exit(main())
