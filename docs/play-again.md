# Reasons to play again (proposal)

A proposal for the open question in `docs/design.md`: what carries over between runs, and what unlocks. Nothing here is decided or built. Written 24 December 2026 against test 11.

## In short

**Your dungeon never starts stronger. It starts with more to choose from, and with a history.**

Four things carry over:

1. **One new thing after every run**, win or lose.
2. **A hall of your old champions.**
3. **A rival**: the hero who hurt you most comes back next run.
4. **Depths**: after a win, a harder version of the run.

## Why nothing makes you stronger

- The game sets each party against the dungeon it measures. A permanent bonus would be measured and cancelled, so the player would pay for nothing.
- Every run starting from the same place keeps `sim/bot.js` results meaningful.
- The owner's first note asked that each restart "unlock something new, not simply make the same game faster".
- A second currency to buy bonuses with is on the failed list in `docs/findings.md`. Nothing here is bought. It is all earned by playing.

## What carries over today

Runs played, wins, and the furthest raid reached. Puddle unlocks after the first run and Cinder after the first win. The last four runs' notes are kept.

## 1. One new thing after every run

The run-over pop-up already has an "Unlocked:" line. Every run should fill it, so a lost run still gives something.

The rule: **unlocks add answers, never questions.** Each screen keeps its one question and gains more ways to answer it.

| Question the game already asks | What unlocks add |
| --- | --- |
| Who is your champion? | New champions |
| Who gets in? | New kinds of hero, and the gear they carry |
| Which upgrade? | New upgrades between waves |
| Which ground? | New grounds for the rows below |
| Where do I dig, and what goes there? | New monsters, traps and rooms |

The first eight or so come in a fixed order, so the game teaches itself one piece at a time. Some come from finishing a run, some from a feat, such as catching every thief in a raid. A feat names its prize in advance, which gives the next run a goal.

What the new pieces are is a separate job. Each one needs engine work and bot runs. About ten would cover the first few hours.

## 2. The hall of champions

When a run ends, its champion retires to a hall: name, title, level, heroes beaten, gear worn, and how the run ended. It is one screen, reached from the start of a run, with nothing to manage.

This is the answer to "roguelite or attachment": the dungeon is lost, the story is kept.

**Optional: an heirloom.** The retired champion's best piece of gear lies in the first room of the next run, named after them ("Grub's helmet"). It is a little power, but only the kind a hero would have dropped anyway. It needs a bot check before it goes in.

## 3. A rival

Heroes who reach the Core already get away and come back tougher, by name, within a run. Carry one across runs: the hero who cost the most hearts.

- They lead a party in the middle of the next run. The card says so: "Sir Odo remembers you."
- They carry fine gear. Beat them and it drops, and they are gone for good.
- If they escape again, they come back again, tougher.

This costs no power either way: a harder fight for a better prize. It is the cheapest way to get "that rogue has escaped my dungeon three times".

## 4. Depths

Beating Dame Aurelia opens Depth 1. Each depth adds one rule that makes the run harder, on top of the ones before. Examples only: the boss brings a cleric, the run starts with 8 hearts, the run lasts 8 raids and the maze reaches 15 rows.

The home screen shows a small "Depth 2" tag. A new run starts at the deepest one opened. This is what keeps a player who has already won.

## What I would leave out, and why

- **Permanent bonuses** (more gold, stronger monsters). See above.
- **A currency earned across runs.** Failed once already.
- **Rewards for coming back each day, or for time away.** The owner decided this is not an idle game.
- **Keeping the maze.** Building it is the game, and a run is about 15 minutes.
- **Random monster draws.** The first note ruled out a gacha.
- **Champions that keep their level.** It is permanent power under another name.

## Later, not now

**The same dungeon for a day.** A seed makes raids repeat exactly, so everyone could face the same parties and compare hearts left. It only matters once there are players to compare with.

## Build order, smallest first

1. The hall, and an "Unlocked:" line on every run. Mostly saving and one screen.
2. The rival. One named party in the engine, checked with the bots.
3. Depths, one at a time, each with bot results before and after.
4. New pieces to unlock, as their own work.

All of it lives in `meta` in the save, so old saves need `modern()` to fill in empty values.

## What this does not settle

- Test 11 has not been played. If watching is not fun, none of this fixes it. That question comes first.
- Nothing here was simulated or tested. It is a paper proposal with no new numbers.
- Whether unlocking harder heroes feels like a reward or a punishment needs a real player.

## Three things for the owner to decide

1. No permanent power, ever: yes or no?
2. The heirloom: in, out, or test it?
3. Depths now, or only once a stranger has won a run?
