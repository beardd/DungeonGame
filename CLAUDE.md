# Dungeon Core

A phone-first roguelite tower defense where **you are the dungeon**: "like a Diablo, an RPG, just from the other side". This repository holds the playable browser prototype (test 13, which adds lure cards and Fool's gold to test 12; not on the live page yet), the simulated players that balance it, and the design decisions so far.

Read before changing anything:

- `docs/design.md`: the rules as they stand, and which decisions the owner has made
- `docs/findings.md`: what playtests and simulations showed, including ideas that failed
- `docs/backlog.md`: open questions and work that could come next
- `docs/screens/`: the home, fight, after-raid and new-ground screens
- `docs/notes/`: the owner's own design notes, oldest first. Where they differ from `docs/design.md`, `docs/design.md` is newer.

## Layout

| Path | What it is |
| --- | --- |
| `src/engine.js` | Every rule of the game. No page code in it. Pass a seed and a raid repeats exactly (a seed of 0 counts as none, so `fuzz.js` totals vary a little). The page and the simulated players both run it |
| `src/page.html` | Drawing, touch, sound, saving. Contains `/*ENGINE*/` and `/*ART*/`, filled in by the build |
| `src/art.js` | SVG drawings of monsters, heroes and rooms |
| `build.py` | Merges the three into `dist/index.html` (to publish) and `dist/test.html` (same page plus a `__t` test handle) and `dist/trial.html` (for a separate trial page: its own save, no lessons) |
| `sim/` | Simulated players and random play |
| `test/` | Browser tests at phone size, run with Playwright |

## Commands

```
python3 build.py                      # build, and check the script parses
node sim/fuzz.js                      # about 600 random raids; the last line must say "problems 0"
node sim/bot.js winner,human 12       # play 12 whole runs in each style
node sim/thieves.js                   # how many thieves escape or get caught
node test/run.js                      # all browser tests; or name some: first-run later-raids lures new-faces new-player touch
```

- `fuzz.js` prints "cut off" lines when its random digging walls the Core in. Those are normal.
- Player styles for `bot.js`: `winner` (like the owner's winning run), `human`, `timid` (always the easiest party), `greedy` (always the hardest), `careful`, `bold`, `monsters`, `traps`.
- To try a tuning change without editing the engine: `node sim/bot.js winner 12 src/engine.js "BOSSAIM=.74>>BOSSAIM=.8"`. Join several changes with `;;`.
- `later-raids` plays a real run, so it can end early if the dungeon loses. Read its output before calling that a bug.
- Browser tests need Playwright and Chrome. If they are missing and can't be installed, say so rather than skipping the check silently.

## Rules for changes

- Rules go in `src/engine.js`, never in the page. Anything that only exists in the page can't be simulated.
- Any change to numbers, monsters, heroes or gear: run `fuzz.js`, then compare `bot.js` before and after on the same number of runs. With 12 runs, a difference of two or three wins is noise.
- Any change to the page: run the browser tests, then look at the screenshots in `test/shots/`.
- Old saves must keep loading. `modern()` in the engine upgrades them; `test/saves/` has two to check against.
- Don't name a page variable after an engine function. They share one script, and a page variable called `step` once froze every raid.
- Text between `/*T*/` markers is removed from the live page. Test hooks go there and nowhere else.
- Keep words on screen short and plain. Each screen asks one question.

## The live prototype

It is a private Claude artifact: https://claude.ai/artifact/4tHZ2MXsEEyAkRDCZze7FM

- Publish `dist/index.html` to that same artifact, never as a new one, because the owner's saved run lives in its database. Read the current version first.
- Publish only when the owner asks.
- Treat the saved run as read-only. It includes playtest notes: time at each speed, hearts lost per raid, thieves, gold stolen and won back.
