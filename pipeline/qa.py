"""Post-render self-review gate (idea from OpenMontage's 'never present a broken render' rule; own code).

Usage: python3 qa.py final.mp4        -> prints a report, writes qa_sheet.jpg, exit code 1 on any FAIL.
Checks: duration from config.py (growth mode 25-40 s; rewards mode 62-72 s), 1080x1920 H.264 + AAC audio, size < 45 MB (GitHub),
loudness -14 LUFS +/-1 and true peak <= -1.0 dBTP, no black stretches, no silence gaps > 1.6 s
before the end hold, and a 6-frame contact sheet (look at it!) incl. the TikTok UI dead zones.
"""
import sys, json, re, subprocess, os
from PIL import Image, ImageDraw

f = sys.argv[1] if len(sys.argv) > 1 else "final.mp4"
fails, notes = [], []
def run(*a): return subprocess.run(a, capture_output=True, text=True)
def check(ok, msg): (notes if ok else fails).append(("PASS " if ok else "FAIL ") + msg)

pr = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", f).stdout)
dur = float(pr["format"]["duration"]); size = os.path.getsize(f) / 1e6
v = [s for s in pr["streams"] if s["codec_type"] == "video"]; a = [s for s in pr["streams"] if s["codec_type"] == "audio"]
import config
lo, hi = config.DURATION
check(lo <= dur <= hi, f"duration {dur:.1f}s ({lo:.0f}-{hi:.0f}, {config.MODE} mode)")
check(bool(v) and v[0]["width"] == 1080 and v[0]["height"] == 1920 and v[0]["codec_name"] == "h264", "video 1080x1920 h264")
check(bool(a) and a[0]["codec_name"] == "aac", "audio track aac")
check(size < 45, f"size {size:.1f} MB (<45)")

e = run("ffmpeg", "-nostats", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-").stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]); tp = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
check(-15 <= I <= -13, f"loudness {I} LUFS (-14 +/-1)")
check(tp <= -1.0, f"true peak {tp} dBTP (<= -1.0)")

bl = run("ffmpeg", "-nostats", "-i", f, "-vf", "blackdetect=d=0.5:pix_th=0.06", "-an", "-f", "null", "-").stderr
blacks = [(float(s), float(t)) for s, t in re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", bl)]
blacks = [b for b in blacks if b[0] > 0.3 and b[1] < dur - 0.8]
check(not blacks, f"no black stretches {blacks if blacks else ''}")

si = run("ffmpeg", "-nostats", "-i", f, "-af", "silencedetect=n=-45dB:d=1.6", "-vn", "-f", "null", "-").stderr
sil = [float(s) for s in re.findall(r"silence_start: ([\d.]+)", si)]
sil = [s for s in sil if s < dur - 3.0]
check(not sil, f"no dead-air gaps > 1.6 s {sil if sil else ''}")

# contact sheet with TikTok dead zones (top 108, bottom 320, right 120 px) outlined
ts = [0.6, 3.0, dur * 0.3, dur * 0.55, dur * 0.8, dur - 3.0]
sheet = Image.new("RGB", (6 * 270, 480), "black")
for i, t in enumerate(ts):
    run("ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", f, "-frames:v", "1", "_qa.jpg")
    im = Image.open("_qa.jpg").convert("RGB"); d = ImageDraw.Draw(im, "RGBA")
    d.rectangle([0, 0, 1080, 108], fill=(255, 0, 0, 50)); d.rectangle([0, 1600, 1080, 1920], fill=(255, 0, 0, 50))
    d.rectangle([960, 108, 1080, 1600], fill=(255, 0, 0, 50))
    sheet.paste(im.resize((270, 480)), (i * 270, 0))
os.remove("_qa.jpg"); sheet.save("qa_sheet.jpg", quality=85)

print("\n".join(notes + fails)); print("qa_sheet.jpg written — look at it (red = TikTok UI zones)")
print("QA:", "FAIL" if fails else "PASS"); sys.exit(1 if fails else 0)
