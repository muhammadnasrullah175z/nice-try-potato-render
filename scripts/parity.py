#!/usr/bin/env python3
"""parity.py: satu sumber angka untuk gaya short referensi (references/parity.json).

  parity.py video.mp4 [--json] [--episode DIR]   ukur lalu nilai PASS/FAIL (--episode menambah kata per detik narasi)
  parity.py --tambah NAMA video.mp4 [--buruk]    ukur, simpan ~12 frame, tulis parity.json, hitung ulang rentang,
                                                 tulis ulang tabel di references/style.md
  parity.py --hitung                             hitung ulang rentang dan tabel style.md dari parity.json
  parity.py --bandingkan video.mp4 [--keluar f]  lembar kontak: frame video di atas, frame tiap referensi di bawahnya
  parity.py --kalibrasi EPISODE_DIR              ukur kata per detik narasi Indonesia, simpan di parity.json

Angka hanya hidup di references/parity.json. Rentang dihitung dari referensi lewat `rules`; jangan diedit tangan.
Bagian lembar kontak butuh Pillow; selebihnya hanya numpy dan ffmpeg (jalan juga di GitHub Actions).
"""
import json, math, pathlib, re, subprocess, sys
import numpy as np

W, H = 90, 160            # frame abu-abu untuk gerak, porsi statis, dan cut
CW, CH = 270, 480         # frame warna untuk caption (9:16)
N_FRAMES, TW, TH = 12, 144, 256
ROOT = pathlib.Path(__file__).resolve().parent.parent
PJ, STYLE, FRAMES = ROOT / "references/parity.json", ROOT / "references/style.md", ROOT / "references/frames"
MARK = ("<!-- parity:mulai -->", "<!-- parity:selesai -->")

# Cara rentang dihitung dari referensi: min dan maks dilebarkan `pad` (mutlak) dan `pad_rel` (pecahan nilai),
# lalu dipotong ke `hard`. Kurang dari `min_refs` referensi berukuran metrik itu: pakai SEED dan tandai sementara.
RULES = {
    "duration":     {"pad": [4, 4], "hard": [60, 70], "min_refs": 3},
    "lufs":         {"pad": [1, 1], "hard": [-15, -13], "min_refs": 3},
    "motion":       {"pad_rel": [0, 0.2], "min_refs": 3},
    "static_share": {"pad": [0.04, 0.01], "hard": [0, 1], "min_refs": 3},
    "cuts":         {"pad": [2, 4], "hard": [1, None], "min_refs": 3},
    "median_shot":  {"pad_rel": [0.25, 0.25], "min_refs": 3},
    "caption_y":    {"pad": [0.04, 0.04], "min_refs": 3},
    "caption_h":    {"pad_rel": [0.25, 0.25], "min_refs": 3},
}
# Perkiraan awal sebelum ada ukuran referensi. median_shot: durasi/cuts dari 5 referensi lama jatuh di 4.1..11.1 dtk.
# caption_y dan caption_h: dari style.md ("~70% tinggi frame", "huruf ~5% lebar frame"), dengan toleransi.
SEED = {"median_shot": [3.0, 11.0], "caption_y": [0.62, 0.78], "caption_h": [0.03, 0.07]}
LABEL = {"duration": "Durasi (dtk)", "lufs": "Loudness (LUFS)", "motion": "Gerak (rata-rata perubahan antar frame)",
         "static_share": "Porsi statis (jendela 0.5 dtk hampir tanpa perubahan)", "cuts": "Hard cut",
         "median_shot": "Median shot antar hard cut (dtk)", "caption_y": "Caption: posisi tengah (pecahan tinggi frame)",
         "caption_h": "Caption: tinggi huruf (pecahan lebar frame)"}
NOTE = {"cuts": "sisanya dissolve, whip, dan gerak kamera menerus",
        "median_shot": "dissolve tidak dihitung sebagai cut dan whip sering muncul berpasangan; sebaran referensi lebar, jadi hanya pagar kasar",
        "caption_y": "satu kata, putih, outline hitam; merah hanya untuk catchphrase",
        "caption_h": "diukur dari blok teks putih tanpa outline"}
WPS_TOL = 0.15            # kata per detik narasi boleh menyimpang ±15% dari hasil kalibrasi


# ---------- pengukuran ----------
def frames(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-an", "-vf", f"fps=30,scale={W}:{H},format=gray",
                          "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)

def lufs(path):
    out = subprocess.run(["ffmpeg", "-i", path, "-af", "ebur128", "-vn", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", out)
    return float(m[-1]) if m else None

def _dilate(m, r):
    out = m.copy()
    for d in range(1, r + 1):
        out |= np.roll(m, d, 1) | np.roll(m, -d, 1)
    m2 = out.copy()
    for d in range(1, r + 1):
        out |= np.roll(m2, d, 0) | np.roll(m2, -d, 0)
    return out

def _caption_in(f):
    """Satu frame RGB (CH,CW,3) -> (tengah_y, tinggi) sebagai pecahan, atau None. Teks = piksel putih yang menempel outline hitam."""
    white, black = f.min(axis=2) > 225, f.max(axis=2) < 45
    text = white & _dilate(black, 3)
    y0, y1 = int(.35 * CH), int(.92 * CH)
    rows = text[y0:y1].sum(axis=1)
    on = rows >= 0.025 * CW
    best, i = None, 0
    while i < len(on):
        if not on[i]: i += 1; continue
        j = i
        while j < len(on) and (on[j] or (j + 1 < len(on) and on[j + 1])): j += 1
        h = j - i
        if 0.02 * CW <= h <= 0.14 * CW:
            cnt = int(rows[i:j].sum())
            if best is None or cnt > best[0]: best = (cnt, i, j)
        i = j + 1
    if not best: return None
    _, i, j = best
    xs = np.where(text[y0 + i:y0 + j].any(axis=0))[0]
    if not len(xs) or not 0.06 * CW <= xs.max() - xs.min() <= 0.92 * CW: return None
    dens = white[y0 + i:y0 + j, xs.min():xs.max() + 1].mean()
    if not 0.10 <= dens <= 0.70: return None
    return ((y0 + (i + j) / 2) / CH, (j - i) / CW)

def caption(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-an", "-vf", f"fps=3,scale={CW}:{CH}", "-pix_fmt", "rgb24",
                          "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, CH, CW, 3)
    hits = [x for x in (_caption_in(f) for f in fr) if x]
    if len(hits) < max(3, 0.15 * len(fr)): return {"caption_y": None, "caption_h": None}
    return {"caption_y": round(float(np.median([h[0] for h in hits])), 3),
            "caption_h": round(float(np.median([h[1] for h in hits])), 3)}

def measure(path):
    f = frames(path); d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))
    cuts, last = [0], 0
    for i, x in enumerate(d, 1):
        if x > 28 and i - last > 18: cuts.append(i); last = i
    lens = np.diff(cuts + [len(f)]) / 30
    win = 15; w = [d[i:i + win].mean() for i in range(0, len(d) - win, win)]
    m = {"duration": round(len(f) / 30, 1), "lufs": lufs(path), "motion": round(float(d.mean()), 1),
         "static_share": round(float(np.mean([x < 2.0 for x in w])), 2),
         "cuts": len(cuts), "median_shot": round(float(np.median(lens)), 2)}
    m.update(caption(path))
    return m

def narration(ep):
    """Kata per detik narasi dari script.txt dan public/alignment.json (tag [..] dan spasi tidak dihitung, sama seperti captions.py)."""
    ep = pathlib.Path(ep)
    words = len((ep / "script.txt").read_text().split())
    a = json.loads((ep / "public/alignment.json").read_text()); a = a.get("alignment", a)
    heard, depth = [], 0
    for c, s, e in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
        if c == "[": depth += 1
        if depth or c.isspace():
            if c == "]": depth -= 1
            continue
        heard.append((s, e))
    span, total = heard[-1][1] - heard[0][0], heard[-1][1] + 0.6      # +0.6 dtk: sama dengan durationSec di captions.py
    return {"words": words, "span": round(span, 2), "wps": round(words / span, 3), "wps_total": round(words / total, 3)}


# ---------- rentang, tabel, penilaian ----------
def load(): return json.loads(PJ.read_text())

def save(pj): PJ.write_text(json.dumps(pj, indent=1, ensure_ascii=False) + "\n")

def recompute(pj):
    refs, ranges, prov = pj["references"], {}, []
    for k, rule in RULES.items():
        vals = [r[k] for r in refs.values() if r.get(k) is not None]
        if len(vals) >= rule["min_refs"]:
            (pl, ph), (rl, rh) = rule.get("pad", [0, 0]), rule.get("pad_rel", [0, 0])
            lo, hi = min(vals) - pl - abs(min(vals)) * rl, max(vals) + ph + abs(max(vals)) * rh
            hl, hh = rule.get("hard", [None, None])
            if hl is not None: lo = max(lo, hl)
            if hh is not None: hi = min(hi, hh)
            ranges[k] = [round(lo, 3) + 0.0, round(hi, 3) + 0.0]
        else:
            ranges[k] = SEED[k]; prov.append(k)
    pj["ranges"], pj["provisional"] = ranges, prov
    return pj

def table(pj):
    fmt = lambda v: f"{v:g}"
    lines = ["| Ukuran | Referensi (min–maks, n) | Aturan (rentang lolos) |", "|---|---|---|"]
    for k in RULES:
        vals = [r[k] for r in pj["references"].values() if r.get(k) is not None]
        seen = f"{fmt(min(vals))}–{fmt(max(vals))} (n={len(vals)})" if vals else "belum diukur (n=0)"
        lo, hi = pj["ranges"][k]
        rule = f"{fmt(lo)}–{fmt(hi)}" + (" (sementara)" if k in pj["provisional"] else "")
        lines.append(f"| {LABEL[k]} | {seen} | {rule}{'; ' + NOTE[k] if k in NOTE else ''} |")
    return "\n".join(lines)

def write_style(pj):
    if not STYLE.exists(): return
    s = STYLE.read_text()
    if MARK[0] not in s or MARK[1] not in s: print("style.md tidak punya penanda parity, tabel tidak ditulis"); return
    a, b = s.index(MARK[0]) + len(MARK[0]), s.index(MARK[1])
    STYLE.write_text(s[:a] + "\n" + table(pj) + "\n" + s[b:])

def judge(m, ref, prov=()):
    rows = []
    for k, (lo, hi) in ref.items():
        v = m.get(k)
        rows.append((k, v, f"{lo:g}..{hi:g}" + (" sementara" if k in prov else ""), v is not None and lo <= v <= hi))
    return rows

def refresh(pj):
    recompute(pj); save(pj); write_style(pj)
    print("rentang:", json.dumps(pj["ranges"]))
    if pj["provisional"]: print("masih sementara (referensi berukuran < 3):", ", ".join(pj["provisional"]))


# ---------- frame dan lembar kontak ----------
def duration(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                                capture_output=True, text=True, check=True).stdout)

def save_frames(path, outdir):
    outdir = pathlib.Path(outdir); outdir.mkdir(parents=True, exist_ok=True)
    for old in outdir.glob("*.jpg"): old.unlink()
    for i, t in enumerate(np.linspace(0.3, max(duration(path) - 0.5, 0.4), N_FRAMES), 1):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", path, "-frames:v", "1",
                        "-vf", f"scale={TW}:{TH}", "-q:v", "5", str(outdir / f"{i:02d}.jpg")], check=True)

def sheet(video, out):
    import tempfile
    from PIL import Image, ImageDraw, ImageFont
    pj = load()
    try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
    except OSError: font = ImageFont.load_default()
    tmp = tempfile.mkdtemp(); save_frames(video, tmp)
    rows = [("VIDEO", pathlib.Path(tmp))] + [(n, FRAMES / n) for n in pj["references"]]
    files = [sorted(f.glob("*.jpg"))[:N_FRAMES] for _, f in rows]
    hs = [TH if fl else 20 for fl in files]                      # referensi tanpa frame cukup satu baris tipis
    LW, G = 130, 4
    img = Image.new("RGB", (LW + N_FRAMES * (TW + G), 20 + sum(hs) + G * len(rows)), (24, 24, 24))
    d = ImageDraw.Draw(img)
    for c in range(N_FRAMES): d.text((LW + c * (TW + G) + TW // 2 - 6, 3), f"{c + 1}", fill=(200, 200, 200), font=font)
    y = 20
    for r, ((name, _), fl, h) in enumerate(zip(rows, files, hs)):
        d.text((6, y + h // 2 - 8), name, fill=(255, 220, 90) if r == 0 else (230, 230, 230), font=font)
        if not fl: d.text((LW + 8, y + 3), "tanpa frame: jalankan REFERENSI ulang pada video ini", fill=(150, 150, 150), font=font)
        for c, f in enumerate(fl): img.paste(Image.open(f).convert("RGB"), (LW + c * (TW + G), y))
        y += h + G
    out = pathlib.Path(out); out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, quality=82); print(out)


# ---------- perintah ----------
def tampil(m, pj, ep=None):
    rows = judge(m, pj["ranges"], pj.get("provisional", []))
    for k, v, r, ok in rows: print(f"{'PASS' if ok else 'FAIL'}  {k:13} {v}  (referensi {r})")
    n = None
    if ep:
        try: n = narration(ep)
        except (OSError, KeyError, ValueError, IndexError) as e:
            print(f"INFO  wps           dilewati: {type(e).__name__} saat membaca script.txt dan public/alignment.json di {ep}")
    if n:
        cal = pj.get("kalibrasi", {}).get("id")
        print(f"INFO  wps           {n['wps']} kata/dtk narasi ({n['words']} kata, {n['span']} dtk)")
        if cal:
            lo, hi = cal["wps"] * (1 - WPS_TOL), cal["wps"] * (1 + WPS_TOL); ok = lo <= n["wps"] <= hi
            print(f"{'PASS' if ok else 'FAIL'}  wps_id        {n['wps']}  (kalibrasi {lo:.2f}..{hi:.2f})"); rows.append(("wps_id", n["wps"], "", ok))
        else: print("INFO  belum ada kalibrasi bahasa Indonesia: jalankan parity.py --kalibrasi <folder episode>")
    return all(r[3] for r in rows)

def main(a):
    if not a: sys.exit(__doc__)
    if a[0] == "--hitung": return refresh(load())
    if a[0] == "--tambah":
        if len(a) < 3 or not re.fullmatch(r"[a-z0-9][a-z0-9-]{1,40}", a[1]): sys.exit("parity.py --tambah <nama-huruf-kecil> video.mp4 [--buruk]")
        m, pj = measure(a[2]), load()
        if "--buruk" in a: pj["first_result_video"][a[1]] = m
        else: pj["references"][a[1]] = m; save_frames(a[2], FRAMES / a[1])
        print(a[1], json.dumps(m)); return refresh(pj)
    if a[0] == "--bandingkan":
        out = a[a.index("--keluar") + 1] if "--keluar" in a else "/mnt/user-data/outputs/bandingkan.jpg"
        sheet(a[1], out); sys.exit(0 if tampil(measure(a[1]), load()) else 1)
    if a[0] == "--kalibrasi":
        n, pj = narration(a[1]), load(); slug = pathlib.Path(a[1]).resolve().name
        cal = pj.setdefault("kalibrasi", {}).setdefault("id", {"episodes": {}}); cal["episodes"][slug] = n
        eps = cal["episodes"].values()
        cal["wps"] = round(sum(e["wps"] for e in eps) / len(eps), 3)
        wt = sum(e["wps_total"] for e in eps) / len(eps)
        cal["words"] = [math.ceil(wt * 61), math.floor(wt * 69)]         # durasi akhir 61..69 dtk, di dalam batas parity 60..70
        save(pj); print(f"id: {cal['wps']} kata/dtk, naskah {cal['words'][0]}-{cal['words'][1]} kata (dari {len(cal['episodes'])} episode)"); return
    m = measure(a[0]); pj = load()
    if "--json" in a:
        if "--episode" in a:
            try: m.update({"wps": narration(a[a.index("--episode") + 1])["wps"]})
            except (OSError, KeyError, ValueError, IndexError): m["wps"] = None
        print(json.dumps(m)); sys.exit(0)
    sys.exit(0 if tampil(m, pj, a[a.index("--episode") + 1] if "--episode" in a else None) else 1)

if __name__ == "__main__":
    main(sys.argv[1:])
