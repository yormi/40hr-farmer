#!/usr/bin/env python3
"""Build every hook x ending version of a reel around one core.
Usage: make_reels.py FOLDER   (FOLDER has hooks/, core.mp4|mov, endings/)
Optional captions: a .txt beside a clip, one spoken line per caption line.
Output: FOLDER/out/<hook>__<ending>.mp4, 1080x1920, pauses cut, sound levelled."""
import re, subprocess, sys
from pathlib import Path
NOISE, MIN_SIL, PAD = "-35dB", 0.45, 0.12
EXT = {".mp4", ".mov"}
def run(*a):
    r = subprocess.run([str(x) for x in a], capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr[-1500:])
    return r
def dur(p): return float(run("ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p).stdout)
def speech(p):
    d = dur(p)
    log = run("ffmpeg","-hide_banner","-i",p,"-vn","-af",f"silencedetect=n={NOISE}:d={MIN_SIL}","-f","null","-").stderr
    s = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)]
    e = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    e += [d] * (len(s) - len(e))
    out, t = [], 0.0
    for a, b in zip(s, e):
        if a - t > 0.05: out.append((max(0, t - PAD), min(d, a + PAD)))
        t = b
    if d - t > 0.05: out.append((max(0, t - PAD), d))
    return out or [(0, d)]
def ts(t): c = round(t*100); return f"{c//360000}:{c//6000%60:02}:{c//100%60:02}.{c%100:02}"
def prep(p, tmp):
    seg = speech(p); keep = "+".join(f"between(t,{a:.3f},{b:.3f})" for a, b in seg)
    total = sum(b - a for a, b in seg)
    vf = f"fps=30,select='{keep}',setpts=N/30/TB,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1"
    txt = p.with_suffix(".txt")
    if txt.exists():
        lines = [l.strip() for l in txt.read_text(encoding="utf-8").splitlines() if l.strip()]
        n = sum(map(len, lines)); t = 0; ev = []
        for l in lines:
            e = t + total * len(l) / n
            ev.append(f"Dialogue: 0,{ts(t)},{ts(e)},D,,0,0,0,,{l}"); t = e
        ass = tmp / (p.parent.name + p.stem + ".ass")
        ass.write_text("[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV\nStyle: D,DM Sans,72,&H00FFFFFF,&H001A4F25,&H00000000,1,1,7,0,2,110,110,520\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n" + "\n".join(ev) + "\n", encoding="utf-8")
        vf += f",ass={ass}"
    out = tmp / (p.parent.name + "_" + p.stem + ".mp4")
    run("ffmpeg","-y","-i",p,"-vf",vf,"-af",f"aselect='{keep}',asetpts=N/SR/TB,loudnorm=I=-14:TP=-1.5,aresample=48000",
        "-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p","-c:a","aac","-ac","2","-r","30","-shortest",out)
    return out
def main(f):
    f = Path(f).resolve(); tmp = f/"tmp"; o = f/"out"; tmp.mkdir(exist_ok=True); o.mkdir(exist_ok=True)
    clips = lambda d: sorted(x for x in (f/d).iterdir() if x.suffix.lower() in EXT)
    core = prep(next(x for x in f.iterdir() if x.stem == "core" and x.suffix.lower() in EXT), tmp)
    H = [(x.stem, prep(x, tmp)) for x in clips("hooks")]; E = [(x.stem, prep(x, tmp)) for x in clips("endings")]
    for h, hp in H:
        for e, ep in E:
            out = o/f"{h}__{e}.mp4"
            run("ffmpeg","-y","-i",hp,"-i",core,"-i",ep,"-filter_complex","[0:v][0:a][1:v][1:a][2:v][2:a]concat=n=3:v=1:a=1[v][a]","-map","[v]","-map","[a]",
                "-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p","-c:a","aac","-movflags","+faststart",out)
            print(out.name, round(dur(out), 1), "s")
main(sys.argv[1])
