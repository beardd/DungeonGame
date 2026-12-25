# Design as of test 13 (25 December 2026)

Test 13 adds lure cards and a second power, Fool's gold. The owner asked for both to be built as a trial and has not played them yet. They are marked **test 13** below and are not on the live prototype.

Test 12 adds a hero, a monster, a trap, three grounds, two pieces of gear and a Spend all button. The owner has not played it yet, so everything marked **new** below is a proposal until he has.

## In one paragraph

You are a dungeon. Heroes come in through the gate looking for your Core. You dig a maze, fill it with monsters and traps, choose which party to lure in, and watch your monsters fight, chase thieves and put on the gear heroes drop. A run is six raids and ends with the boss, Dame Aurelia. Lose 10 hearts and the run is over.

## One raid

1. **Choose who you lure in.** It is a bet: the hearts are the likely cost, the gear is what your monsters keep. Three parties, each showing its type, likely hearts lost and (**test 13**) the gear it carries by name, with fine pieces in gold. The card shows exactly what the party will bring. Harder parties carry more. Tapping the picture says what each piece does. Tapping the card opens the doors.
2. **Fight.** Three waves, with an upgrade picked between them. Pause, 1x, 2x or 4x. Two powers, each with its own recharge. **Cave-in** drops rocks on a spot and blocks it (14 seconds). **Fool's gold** (**test 13**, 18 seconds) draws every hero within 4 rooms to a spot for 5 seconds. Each hero falls for it once. The boss and thieves on the run ignore it. New players get it from raid 3. Building works during the fight.
3. **After the raid.** One pop-up shows what happened and who took which gear, with the choice to move a piece to someone else.
4. **Spend.** Gold is the only currency: dig, turn tunnels into rooms, upgrade. **New:** a Spend all button beside the question buys upgrades for the busiest rooms in one tap, and Undo takes it back.

After raids 2 and 4 the Core sinks: three more rows of rock open below, and the player picks one of two grounds for them.

## The maze

- 7 cells wide. Starts 6 rows deep, then 9, then 12. The player swipes to scroll it.
- Tap rock to dig. Tap far rock to see a route and its price. Hold a room, then drag, to move it.
- Boulders can't be dug. A path from gate to Core must exist before a raid starts.
- Heroes carry torches and get lost in dead ends, so a longer, more confusing maze is a defense in itself.

| Ground | Effect on rooms built there |
| --- | --- |
| Flooded Caves | Heroes move a third slower |
| Crystal Halls | Traps reset twice as fast |
| Bone Yard | Monsters hit 40% harder |
| The Furnace | Fire and imps burn 60% hotter |
| The Gloom (**new**) | Torches burn half again as fast |
| Mushroom Grotto (**new**) | Poison bites 60% harder |
| Gold Vein (**new**) | Vaults pay half again as much |

## Rooms and what lives in them

| Room | Holds | Behavior |
| --- | --- | --- |
| Monster Den | Goblin | Hits hard. Runs out for dropped gear |
| | Slime | Never leaves. Holds heroes longest |
| | Fire Imp | Burns a whole room. Chases runners, thieves furthest |
| | Bat (**new**, from Core level 4) | Weak, but every bite takes 7% off a hero's torch, so heroes get lost in the dark sooner. Does nothing to the boss |
| Trap Hall | Spikes | Double damage after a slime |
| | Poison | Keeps hurting for 5 seconds |
| | Fire | Triple damage after poison |
| | Trapdoor (**new**, from Core level 4) | Drops a hero back at the way in, once per hero, and they walk the whole maze again. Resets three times slower than other traps. Rogues dodge it and the boss steps over it |
| Vault | Gold | Rogues rob it instead of going for the Core. All heroes drop more gold |

One monster per run is the **champion** (Grub the goblin, Puddle the slime or Cinder the imp). It has a name, levels of its own and room for up to three pieces of gear. Nobody dies for good: monsters are knocked out and recover.

## Heroes

| Hero | What it does | Answer |
| --- | --- | --- |
| Rogue | Steals gold from a vault or the Core, then runs for the gate. Catch it and the gold comes back | Monsters, especially imps. Dodges traps |
| Knight | Goes straight and shoves past monsters | Traps |
| Mage | Senses the Core and never gets lost | Fight or trap it |
| Cleric | Heals everyone near it | Split it off or beat it first |
| Barbarian (**new**, from raid 4) | Smashes any trap it walks into, which jams it for 6 seconds, and stays to fight every monster until one of them drops | Monsters that hit hard. The mirror image of the knight |
| Dame Aurelia | Armored boss of raid 6. Smashes the first trap, and each kind fools her only once | Several kinds of trap |

Heroes who reach the Core get away and come back tougher, by name. There are 16 kinds of gear. Barbarians drop the two new ones: the great axe (a monster hits everyone in its room) and the bone totem (a trap that can't be smashed, by barbarians or the boss, and hits harder). Heroes visibly carry it, drop it when beaten, and the first monster to reach it wears it. Spares are sold.

## How hard it is

The game measures the player's dungeon when a raid is announced, then sets the three parties against it, so building always helps but never makes a run trivial. The numbers are in the block starting `const LO=` in `src/engine.js`. The boss's level is mostly fixed (80%) so that a strong dungeon is rewarded.

## Decisions the owner has made

- A **roguelite tower defense**, not an idle game. No offline earnings.
- Building a **maze** with rooms that can be moved, not a fixed 3 by 3 floor.
- "A Diablo, an RPG, just from the other side."
- **One maze that grows downward and scrolls**, not separate floors to switch between.
- **Less on screen.** One question on the home screen, and the same for the fight and after-raid screens.
- What happens after a raid is a **pop-up**, so it can't be mistaken for another round.
- Building during a fight stays, with a pause.
- The look is **Old Map**: a hand-inked dungeon map on parchment, with thin ink outlines, pale washes of colour and an inked pattern for each ground. Picked on 25 December 2026 from three mock-ups in `docs/looks/`.

## Not decided

- What the iPhone app is built with. Nothing native exists yet.
- How it makes money, and the target player.
- What carries over between runs, beyond the champion unlocks.
- Whether the drawings themselves get redrawn. Today's monsters, heroes and traps are the prototype's shapes with the Old Map ink and wash applied by `inked()` in `src/page.html`.
