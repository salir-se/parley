# Our films

Everything needed to make the four films on [the film page](https://parley.salir.one/en/film) again: words, voices, music, pictures and scripts.

| Folder | Film |
| --- | --- |
| `the-question/` | The Question I Never Asked, 2:51, and its cover |
| `short-films/` | What Would You Say?, Let's Play a Little Game and Too Expensive |
| `shared/` | Pictures, cards, fonts and the music that both use |

## Make them again

You need [uv](https://docs.astral.sh/uv/), ffmpeg with libx264, and Chromium. No accounts or keys. uv fetches Python and its packages.

    CHROMIUM_PATH=/path/to/chromium films/build.sh the-question
    CHROMIUM_PATH=/path/to/chromium films/build.sh short-films

The films, English subtitles and cover land in `films/out/`, which Git ignores. Each run starts that film's folder afresh, so move anything you want to keep.

The films already show their English words, so don't put the English subtitles on top. For Swedish and Russian ones, run `bun scripts/subtitles.ts <folder>`.

The cards and game screens here are copies from when the films were made. Changing the game doesn't change the films.

## Change The Question I Never Asked

- `story.json` holds the words. An `@` marks Maya's lines.
- `edit.py` holds the timing, pauses and caption breaks. `George0` tells the story, `George1` is a clearer ending and `Maya0` is Maya.
- `film.html` draws the picture. Its `scene` list holds the cuts, in seconds.
- `build.sh` fits the music to the story and lowers it under speech.
- `render.py` and `check.py` expect exactly 171 seconds at 24 frames per second. Change the length in all of these files together.
- `check.py` checks the finished film. It writes `checks.json` and two picture sheets, `bounds.jpg` and `sampled.jpg`, for a quick look.

## Change the short films

- `new.json` holds the words of the first two and `scripts.json` those of Too Expensive. The scripts call the films `two`, `three` and `four`.
- `assemble.py` holds the timing, pauses, caption breaks and music levels.
- `variants.html` draws the picture, and `cuts.py` decides which frames to draw.

New words need a new voice recording, and then new times in `edit.py` or `assemble.py`. The voices were made with ElevenLabs.

The stories and people are made up. The scores shown are estimates for one example hand.
