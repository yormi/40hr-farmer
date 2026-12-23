# Orisha Instagram post strategy


Dec 23, 2026 · @Guillaume

Goal: Instagram posts that turn growers into leads and booked meetings, by showing how a few well-run beds of greenhouse tomatoes can pay for the life they want.


## Handoff: start here


This document gives the next agent everything needed to run the strategy with Guillaume, founder of Orisha (greenhouse automation for market gardeners). As of December 23, 2026, the strategy is set, the editing script works on dummy clips, and nothing has been uploaded or published.

Hard rule from Guillaume: never scrape Instagram. Scraping is what he believes triggered the account’s suspension warning. He lifted his earlier ban on Instagram publishing and automation.

First tasks:

1. Get raw clips from Guillaume: two hooks, one core and one ending, each with its script lines.
2. Edit them, show him the two finished reels, and publish one first trial once he approves.


## Diagnosis


**Growers stop and watch, but few act, because our posts don't make them want the specific help the call to action offers.**

- Money posts come closest: 1 PROFIT per ~640 views, against ~2,480 for tips asking for PROFIT.
- Tips hold attention longer (32-41% still watching at 10 s, money posts 17-26%) but don't create demand for PROFIT.
- Working hypothesis: more interesting content → more people reach the ask → more want that help.
- Secondary levers: early drop-off, offer wording. Tips asking for "Coach" (free program) got 1 comment per ~260 views.

| Reels, Nov 20 to Dec 22 | Views | Keyword comments |
|---|---|---|
| Tips, "comment Coach" (4) | 9,192 | 35 |
| Money, "comment PROFIT" (7) | 6,994 | 11 |
| Tips, "comment PROFIT" (4) | 14,896 | 6 |

Strong lead, not proof: small counts, 5 of the 11 money comments come from one reel, and Coach reels are older and on other topics. 10 s figures: 4 reels per type.


## Guiding policy


Learn systematically and fast, with several cheap tests a week, instead of waiting for a viral post.

- Money posts only: every post is about what tomatoes can earn. How-to posts are paused for now.
- Judge each trial on % still watching at "comment PROFIT". Target: 15% (money posts today: 3-6%).
- Guard: PROFIT comments per person who reaches the ask, pooled across posts (money ~1 per 27, tips ~1 per 307). Reach up and ratio holds → content creates wanting. Ratio falls → only holding attention.
- Backup when the retention graph is missing: average watch time, compared at similar lengths only.
- Offer stays fixed. Hook, content and call-to-action wording can change.
- Make the ask a good trade: commenting gets them something personal, such as what five beds of tomatoes could earn on their farm.
- Publish only winners: keep iterating on a post until it is great.


## Coherent actions


1. Compare the best and worst posts. Look at what the last line promised, whether the reward was clear, and who it spoke to.
2. Use one fixed template. Swap only the part being tested.
3. Film in batches. Record the core once, then several hooks and endings.
4. Run two or three trial reels per topic. Keep the winner, change it, and trial again. To rework a post that is already public, upload a new edit as a trial.
5. Share the winner with everyone, by hand in the Instagram app.
6. Log every test. Note what changed, % still watching at the ask, and the three results.
7. Review twice a week. Spend ten minutes choosing the next tests.


## What we test


| Part of the post | Metric | What we change |
|---|---|---|
| Hook | % who stay past 3 seconds | Opening line |
| Content | Average watch time, compared at similar video lengths | Story, example, pace |
| Call to action | PROFIT comments per person who reaches the ask, pooled across posts | Wording of the ask, same offer |
| **Whole post: picks the winner** | % still watching at "comment PROFIT", target 15% | One part at a time |

Change only one thing per part. A hook and an ending can be tested in the same post, but a new hook can attract different people, so check it before crediting the ending. Comments are rare: combine results across several posts before calling a winning call to action.


## Message


Core idea: focus on a few beds instead of spreading yourself across 300. You get a better result and a less stressful season.

Life goals to rotate through:

- Quit the off-farm job
- Hire a manager
- Work less for the same revenue
- Pay back debt

Start with the goals where we have a real grower story, including Ferme Décembre.


## Writing tight posts


Guillaume has plenty of ideas. His bottleneck is turning one into a tight script that hooks people and doesn't ramble. These are suggested working rules, not yet tested:

- Start with one sentence to remember. Example: "Five beds of tomatoes can pay a part-time manager." Check any such claim against real numbers before using it.
- Make that sentence the hook, or a twist on it.
- Prove it in the middle with one reason, one number and one example. Cut every line that doesn't prove it.
- End with the offer. Example: "Comment 'profit' and I'll send you what five beds of tomatoes could earn on your farm."
- Read it aloud and time it. Over 40 seconds usually means there is a second idea, so make it another reel.

Orisha already has a tool that shows growers their tomato potential in a few minutes. It could deliver the personal number promised in the offer. Topics can come from the questions raised in the roughly 30 farmer meetings and in client interviews.


## Production workflow


1. Script: draft the hooks, core and endings with Guillaume.
2. Film: Guillaume or his colleague records each part as a separate clip.
3. Edit: the script builds every hook and ending combination.
4. Approve: show him the videos and captions, and get a yes before each batch goes public.
5. Publish: post each version as a trial reel through Windsor.
6. Measure: pull the results through Windsor and log them.
7. Decide: choose the winner and the next change. Guillaume shares the winner in the app.


## Automated editing


The script make_reels.py turns three hooks, one core and two endings into six finished reels. That test took about 36 seconds on short dummy clips. It has not been tried on real footage.

What it does: cuts long pauses, crops to vertical 1080 × 1920, evens out the sound, adds captions in DM Sans with Orisha green (#254F1A), and joins every hook with every ending.

How to run it: it needs Python 3, ffmpeg with libass, and the DM Sans font. Run python3 make_reels.py FOLDER with this layout:

```
FOLDER/
  hooks/h1.mp4      hooks/h1.txt
  core.mp4          core.txt
  endings/e1.mp4    endings/e1.txt
```


The .txt files are optional. Each holds the spoken words, one caption per line. Finished videos land in FOLDER/out/.

Known limits:

- Caption timing is estimated from the length of each script line. Accurate captions need speech recognition.
- Speech recognition is blocked in Claude's workspace. The model downloads from huggingface.co, which must be allowed in Claude's network settings, under Capabilities. On a team plan, an admin does this.
- It cuts silence only. It doesn't find retakes or rambling. Speech recognition would make that possible.
- Greenhouse fans may hide pauses. Adjust NOISE at the top of the script on a real clip.
- The vertical crop is centred. Check that horizontal footage keeps the speaker in frame.

The full script is at the end of this document.


## Publishing trial reels


Windsor is already connected to the Orisha account and can publish trial reels, so no custom Meta app is needed. [Trial reels are shown only to non-followers](https://developers.facebook.com/docs/instagram-platform/content-publishing/).

- Account: orisha_auto, ID 17841407452704081, connector instagram. The same connection also holds growingformarketmagazine, so check the account before every post.
- Upload: use the upload_video action. It takes 1 to 10 MP4 or MOV files, 300 MB in total. Links expire after 30 minutes.
- Publish: use [create_video_post](https://windsor.ai/documentation/actions/instagram/create-video-post.md) with the video link, the caption and trial_params: {"graduation_strategy": "MANUAL"}.
- Keep it on manual. The other mode, SS_PERFORMANCE, shares a reel with followers automatically, based on Instagram's signals rather than "profit" comments.
- Timing: Windsor publishes immediately and has no scheduling.
- Limits: Meta allows 100 API posts in 24 hours, and Windsor warns that trial reels can have a separate cap.
- Eligibility: professional accounts reportedly need to be public with [at least 200 followers](https://www.blotato.com/blog/instagram-trial-reels-api). Not checked for Orisha.

An official API is a safer route than scraping, but it doesn't guarantee that Instagram won't flag the account again.


## Measuring results


Windsor offers fields for all three metrics. Whether they fill in for trial reels is still to be confirmed with the first one.

| What we measure | Windsor field | How to use it |
|---|---|---|
| Hook | media_reel_skip_rate | Share of views skipped within 3 seconds. Hook rate = 100% minus this |
| Content | media_reel_avg_watch_time | In milliseconds. Divide by 1,000 for seconds |
| Call to action | comment_text and media_views | People reaching the ask (views × % still watching at the ask) ÷ comments containing "profit" |

Instagram hides some filtered comments from comment_text, so the count can run low. No Windsor field for viewers who reach the ask turned up: read it from a phone screenshot of the retention graph, one per trial. Whether trial reels show that graph is still to be confirmed with the first one.

Log for each version: date, topic, media ID, video length, hook, ending, what changed, views, % still watching at the ask, the three results, and the decision.

Judge at a fixed number of views. About 1,000 is a starting point for the hook, watch time and % still watching at the ask. It is too few to judge the call to action, so pool several posts.


## Later


- Recut [Is time on tomatoes wasted?](https://www.instagram.com/reel/DhGmZ14ywng/) from 86 s to about 33 s, then trial it against the 86 s original. Compare the share of viewers still watching at the ask.
    - Keep: "tomato takes too much time" → "it's true, but it's worth it" → 120 hours per bed, $13,000 made, $4,000 in costs → $75 an hour, against $30 for spinach → comment PROFIT
    - Needs: the raw clip


## Open questions


- [ ] What did the post with one comment per 200 views promise at the end?
- [ ] What exactly happens after someone comments "profit", and how does it lead to a booked meeting?
- [ ] Which life goals have a real grower story?
- [ ] What made the last 5 to 10 customers book their first call?
- [ ] Does the Orisha account qualify for trial reels?
- [ ] Will Guillaume allow huggingface.co for accurate captions?


## Appendix: editing script


Save this as make_reels.py.

```python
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
```
