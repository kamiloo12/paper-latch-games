# Video template (Reels / TikTok / Shorts / Etsy)

Vertical 1080×1920 clips built from the live lock pages plus game page images.

| File | What it is |
|---|---|
| `scene.html` | Scene template with safe zones built in: captions from y=265, content 580–1440, nothing important below 1440 or in the right strip (x>930, buttons). Game pages are shown whole (580 px wide, max 4% zoom) – never cropped. |
| `showcase.js` | Showcase clip: hook → 5 locks → typing a code on the phone → end card. Games: north-pole, new-year, birthday-vault, pirate-treasure. |
| `challenge.js` | Puzzle challenge with 10 s countdown (above the caption zone) + the free-puzzle clip. |
| `sfx.py`, `whoosh.py` | Generated sound effects (no licensed audio). |
| `music.py` | Seasonal background music synthesised from public-domain melodies (jingle, wish, auld); mixed under the SFX at volume 0.32 with ffmpeg amix. |
| `mkcap.py` | Caption overlays for clips made from real camera recordings (y0=280, safe zone). |
| `quiz-clip.html`, `quiz-rec.js` | Christmas quiz reel (540×960 @2x, frame by frame). |
| `render.sh` | Serves the site + template, records, adds sound, encodes. |

Game page PNGs come from the paid PDFs and are **not** stored here (public repo). Default location:
`/home/user/produkty/social/video-hq/<game>/p-NN.png` (override with `PLG_HQ`).

```bash
tools/video/render.sh showcase north-pole /home/user/produkty/social/klipy-v3/showcase-north-pole.mp4
tools/video/render.sh challenge free /home/user/produkty/social/klipy-v3/free.mp4
tools/video/render.sh etsy showcase-north-pole.mp4 etsy-video-north-pole.mp4
```

Every rendered clip goes through the `graphics-qa` skill (6 frames, format `reel`) before it is sent anywhere.
