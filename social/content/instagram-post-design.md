# Instagram post process: design


Why we do it: [strategy/instagram-posts.md](../../strategy/instagram-posts.md). Flowchart: [instagram-post-process.html](instagram-post-process.html).


## Workflow


1. Script: one spoken script in the Scripting app, plus its 3 on-screen hooks (3-6 words, same message as the spoken opening).
2. Film with Open Camera, used only for reels: read the Prompter, in one take or several. Missed line → repeat it.
3. **Transfer** (to automate)
    - Open Camera saves straight to `DCIM/Reels` on the Pixel 3a → `social/content/reels/`, through Syncthing
    - Deletions sync both ways
4. **Edit** (to automate): "Edit" page in the post app, between Prompter and Analysis
    - Match clips to the script → keep the last good take of each line → cut pauses
    - Subtitles: script's exact wording, a short phrase at a time, whole reel
    - On-screen hook: first frame → end of the opening line
    - On-screen CTA: "Comment PROFIT" + "See what your tomatoes could earn", from the spoken CTA to the end; same on every reel
    - One reel per on-screen hook
    - Talking head only, no b-roll
5. Approve on the Edit page: reels side by side, script lines underneath.
    - Click a line → switch take, cut it or fix the subtitle
    - Guillaume says yes before each batch goes public
6. **Post trial reels** (to automate)
    - Same caption on all 3 reels
    - Approved reels → trial reels through Windsor → log
7. Measure: Windsor results + phone screenshot of the retention graph → log.
8. **Archive raw clips** (to automate): Google Drive, Orisha account, through rclone
    - One folder per script; clip name = date + script name
    - One index: script, date, clip links, transcript, on-screen hooks, results
    - Upload → check the Drive copy is complete → delete from `social/content/reels/` (also deletes it from the phone)


## Build order


1. [x] Computer side of the "Reels" sync.
2. [x] Phone: create `DCIM/Reels` → accept "Reels" in Syncthing → set it as Open Camera's save location.
3. [x] Film one test clip from the Prompter, with one line missed and repeated.
4. [x] Test matching and cutting on that clip. Prototype: `edited-reels/prototype/` (git-ignored).
5. [ ] Keep all 3 on-screen hooks in the Scripting app, instead of picking one.
6. [ ] Build the Edit page.
7. [ ] Post the first 3 trial reels from the post app.
8. [ ] Archive raw clips to Drive once their reels are posted.


## To confirm


- [x] Does matching clips to the script work on real footage? Yes, Dec 23: 10 of 10 lines, quiet room. Greenhouse noise untested.
- [x] Can Windsor upload a reel without picking the file by hand? Yes, tested Dec 23 with a dummy video, not published.
- [ ] Is there enough Drive space for raw clips?
- [ ] Does Instagram cut the reach of 3 near-identical trial reels posted the same day? One gets far less reach than the others → stagger the next batch.
- [ ] Does the Orisha account qualify for trial reels?
- [ ] Do trial reels show the retention graph?
- [ ] Does ManyChat answer PROFIT comments on trial reels?


## Script rules


Suggested, not yet tested:

- Start with one sentence to remember. Example: "Five beds of tomatoes can pay a part-time manager." Check any such claim against real numbers before using it.
- Make that sentence the hook, or a twist on it.
- Prove it in the middle with one reason, one number and one example. Cut every line that doesn't prove it.
- End with the ask. Wording: `40hr-brand/reference/cta.md`.
- Read it aloud and time it. Over 40 seconds usually means there is a second idea, so make it another reel.
- Topics: questions from farmer meetings and client interviews.


## Editing script


[make_reels.py](make_reels.py): starting point for the Edit page. Cuts long pauses, crops to vertical 1080 × 1920, evens out the sound, adds subtitles in DM Sans with Orisha green (#254F1A), joins every hook clip with every ending clip. Only tried on dummy clips.

Run `python3 make_reels.py FOLDER`:

```
FOLDER/
  hooks/h1.mp4      hooks/h1.txt
  core.mp4          core.txt
  endings/e1.mp4    endings/e1.txt
```

`.txt` files: optional, spoken words, one subtitle per line. Output: `FOLDER/out/`.

Missing for the Edit page:

- Matching to the script, on-screen hook, on-screen CTA
- Its subtitles don't show on this computer (libass draws no text) → draw text as images with Pillow, as in the prototype.
- Caption timing is estimated from the length of each script line. Accurate captions need speech recognition.
- It has no speech recognition. This computer does: faster-whisper, already used by Analysis.
- It cuts silence only. It doesn't find retakes or rambling. Speech recognition would make that possible.
- Greenhouse fans may hide pauses. Adjust NOISE at the top of the script on a real clip.
- The vertical crop is centred. Check that horizontal footage keeps the speaker in frame.


## Publishing trial reels


Windsor is already connected to the Orisha account and can publish trial reels, so no custom Meta app is needed. [Trial reels are shown only to non-followers](https://developers.facebook.com/docs/instagram-platform/content-publishing/).

- Account: orisha_auto, ID 17841407452704081, connector instagram. The same connection also holds growingformarketmagazine, so check the account before every post.
- Upload: use the upload_video action. It takes 1 to 10 MP4 or MOV files, 300 MB in total. Links expire after 30 minutes.
    - Without picking files: `upload_files` → `upload_url` → `curl -F "file=@reel.mp4;type=video/mp4" <upload_url>` → `video_url`
- Publish: use [create_video_post](https://windsor.ai/documentation/actions/instagram/create-video-post.md) with the video link, the caption and trial_params: {"graduation_strategy": "MANUAL"}.
- Keep it on manual. The other mode, SS_PERFORMANCE, shares a reel with followers automatically, based on Instagram's signals rather than "profit" comments.
- Timing: Windsor publishes immediately and has no scheduling.
- Limits: Meta allows 100 API posts in 24 hours, and Windsor warns that trial reels can have a separate cap.
- Eligibility: professional accounts reportedly need to be public with [at least 200 followers](https://www.blotato.com/blog/instagram-trial-reels-api). Not checked for Orisha.


## Measuring results


Windsor offers fields for all three metrics. Whether they fill in for trial reels is still to be confirmed with the first one.

| What we measure | Windsor field | How to use it |
|---|---|---|
| Hook | media_reel_skip_rate | Share of views skipped within 3 seconds. Hook rate = 100% minus this |
| Content | media_reel_avg_watch_time | In milliseconds. Divide by 1,000 for seconds |
| Call to action | comment_text and media_views | People reaching the ask (views × % still watching at the ask) ÷ comments containing "profit" |

Instagram hides some filtered comments from comment_text, so the count can run low. No Windsor field for viewers who reach the ask turned up: read it from a phone screenshot of the retention graph, one per trial. Whether trial reels show that graph is still to be confirmed with the first one.

Guard: PROFIT comments per person who reaches the ask, pooled across posts (money ~1 per 27, tips ~1 per 307). Reach up and ratio holds → content creates wanting. Ratio falls → only holding attention.

Backup when the retention graph is missing: average watch time, compared at similar lengths only.

Log for each version: date, topic, media ID, video length, on-screen hook, what changed, views, % still watching at the ask, the three results, and the decision.

Judge at a fixed number of views. About 1,000 is a starting point for the hook, watch time and % still watching at the ask. It is too few to judge the call to action, so pool several posts.


## Later


- Winner: pick the best of the 3 trials → app opens the reel → Guillaume taps Share in Instagram.
- Voice guide: best transcripts → one page every skill reads.
- Carousels: 5-7 slides from a published reel.
- Several spoken hooks in the Scripting app and Prompter.
