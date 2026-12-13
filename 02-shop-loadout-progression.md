# Prompt 2 — Tyrian Remake: Shop, Loadout, and Ship Progression

> Paste everything below into the same Rosebud / coding-model project built from Prompt 1. This prompt assumes Prompt 1's playable vertical slice exists. Preserve its save/data structure; extend it, do not rewrite it from scratch.

---

Extend the Tyrian (1995) remake from Prompt 1 with the system that made Tyrian unique among shmups: **a persistent credits economy, a shop between every level, and a fully upgradeable ship**. Build this now — do not stop at a design document.

## 1. Reference context

In Tyrian's Full/Game (story) mode the player earns credits destroying enemies, then spends them between levels at shops. The ship has:

- A **hull** (several purchasable ships with different armor/speed/profile).
- A **front weapon** and a **rear weapon**, each upgradeable to about level 10, each level visibly changing rate/spread/damage, costing exponentially more, and requiring a stronger **generator** to support.
- Up to two **sidekicks** — pods/drones flying alongside the ship. Some auto-fire with the main guns; others are limited-ammo manual weapons. Not all are upgradeable.
- **Shield** upgrades (how much absorbs damage before hull, and regen).
- **Generator** upgrades (max energy capacity and recharge rate — the gate for stronger weapons).
- **Maneuverability/armor** improvements tied mainly to hull choice.

Shops differ in stock, but any shop can **sell and upgrade anything you own**, even items it does not sell. Selling returns most of the purchase price (state the exact % in UI, e.g. 80% of base price, not upgrades). This permanence is the point: a player can_save for a powerful weapon over several levels, or spread upgrades evenly.

Claude/Rosebud note: implement the *system* faithfully, with original item names/descriptions below. Names are homage equivalents, not copied assets.

## 2. Deliverable for this prompt

1. Shop screen shown automatically after every level (and accessible from a Campaign/Ship menu between levels).
2. Full loadout: hull, front weapon, rear weapon, left sidekick, right sidekick, shield, generator — buy, sell, upgrade, downgrade.
3. Item catalogues in §5–§8, all data-driven.
4. Two fully playable levels in sequence (Prompt 1's level + one new level) proving the loop: fly → earn → shop → stronger ship → fly harder level.
5. Persistent save: credits, owned gear, upgrade levels, current ship, campaign position. Continue from title screen.
6. Animated weapon simulator/preview in the shop for the selected front/rear weapon at its current and next power level.
7. Honest final report: economy balance numbers, tests passed, known bugs.

Explicitly out of scope: branching campaign map, Datacubes, secret levels, Arcade mode, co-op (Prompt 3); modern/endless/roguelite features (Prompt 4).

## 3. Core economy loop

- **Earn:** credits from kills (per-enemy value in data), level completion bonus = base + % destroyed bonus (destroying 90%+ pays noticeably more than 50%). Purple orbs/pods in levels add small credits.
- **Spend:** hulls (one-time, keeps old hull sellable), weapons/sidekicks (buy at Power 1), upgrades (Power 1→10, cost curve below), shield/generator tiers.
- **Crucial rules:**
  - You can never go below 0 credits; unaffordable buttons are disabled/greyed with the shortfall shown, never silently failing.
  - Downgrading/selling a weapon returns credits and frees its generator requirement.
  - You must always have a legal loadout: the shop refuses a combination that exceeds generator capacity, shows *why* ("Needs Generator Mk III"), and offers one-click "Auto-fix: upgrade generator" if affordable.
  - Starter ship/weapons have a defined sell value so the player is never stuck unable to change build.
- **Pacing target:** after Level 1, player can afford roughly one meaningful thing: either first weapon upgrade to Power 3, a sidekick, or saving toward a hull. By end of Level 2, a mid-tier generator should be affordable if they played well. Tune values in §9 to hit this.

## 4. Shop layout and UX

Reproduce Tyrian's shop *function*, in a modern readable layout:

- **Top:** Ship preview (large sprite, slow bobbing animation), ship name, hull/shield/generator stats summary, credits balance (large, animated count on change).
- **Tabs or columns:** Hull | Front Gun | Rear Gun | Left Sidekick | Right Sidekick | Shield | Generator. Keyboard navigable (Tab/arrow keys + Enter), mouse clickable, no mouse required.
- **Item list:** icon/sprite, name, price or "OWNED", key stats (damage, rate, energy drain, special behaviour), requirement text, stock badge ("only here" if this shop uniquely stocks it).
- **Simulator panel:** when a weapon is highlighted, an animated mini-playfield shows it firing at its current power (if owned) and projected next power side-by-side or toggleable. Bullets, spread, and rate must match in-game behaviour — reuse the same weapon data/firing code, do not fake a separate animation.
- **Upgrade control:** `[-] Power level [+]` with resulting price and generator requirement, applied immediately on confirm, with refund on downgrade.
- **Sell:** explicit Sell button with amount shown, confirmation only for hull (to avoid accidents), instant for weapons/sidekicks.
- **Footer:** "Next Mission →" button (Enter), and "Title" quit. Autosave on every transaction and on exiting shop.
- **Shop variety (implement now, two shop profiles):** Shop A ("Colony Rim Trader") stocks cheap/mid items; Shop B, used before Level 2, stocks different weapons/sidekicks and one exclusive mid hull. Both can service/upgrade anything owned. Show shop name and flavour line.

## 5. Hulls (ships)

One hull equipped at a time. Hull defines base armor (max hull), speed, sprite/profile size, and available hardpoints flavour. Buying a new hull auto-equips it; old hull can be sold from the Hull tab.

| Hull | Armour | Speed | Profile | Role / price tier |
|---|---|---|---|---|
| USP Talon-equivalent Scout | Low (5) | Fast | Small | Start ship, cheap. |
| USP Fang-equivalent Interceptor | Low-med (8) | Very fast | Small | Better dodging, weak hull. |
| Gencore Phoenix-equivalent Fighter | Med (12) | Medium | Medium | Balanced workhorse. |
| Gencore Maelstrom-equivalent Heavy | High (20) | Slow | Large | Tank, easier to hit. |
| MicroCorp-something Gunship | Very high (28) | Slow | Large | Endgame tank, expensive. |
| Prototype Stalker-equivalent | High (24) | Fast | Medium | Rare/late, best all-round, appears in a later shop — include in catalogue now, stock in Prompt 3's secret shops. |

Sprite per hull (original designs in Prompt 1's style). Profile size affects collision only via the same core-hitbox rule as Prompt 1 — larger hulls do NOT get a proportionally larger hitbox, or they become unusable; visual size may grow, core hitbox stays ~10–12px (state this in README).

## 6. Front weapons

Data-driven: `id, name, basePrice, damage, fireRate, bulletSpeed, pattern(powerLevel), energyPerShot, colour, description`. Pattern must *change* per power level (more barrels, wider/focused spread, piercing, homing), not just scale damage numbers. 10 power levels (display "Lv 1–10"; Tyrian effectively had 11 including base — use 10 upgrades above base for clarity, state it in UI).

Catalogue (homage equivalents, tune damage/rate so DPS rises roughly ×6–8 from Lv1→Lv10):

| Weapon | Trait |
|---|---|
| Pulse Cannon | Starter. Twin straight shots → quad parallel at high power. Cheap, reliable. |
| Multi Cannon | 3-way spread widening per level. Close-range melting. |
| Vulcan Cannon | Extremely fast, low damage per shot, high energy drain. |
| Laser | Piercing beam-line of fast bolts, narrow. Melts turrets in a line. |
| Zica Laser | Charged piercing shots, slower, heavy damage. |
| Lightning Cannon | Chain/arc bolts that jump to nearby enemies at high power. |
| Missile Launcher | Homing missiles, slower DPS, hits around obstacles. |
| Protron | Forward energy orbs with splash. |
| Mega Pulse | Big slow orbs, massive per-hit damage, high drain. |
| Charge Cannon | Hold-to-charge single heavy shot; tap = weak shot. (Implement charge UI cue.) |

## 7. Rear weapons

Rear weapons fire backward/sideways/angled-forward, covering what the front gun cannot. Same 10-level structure. Several have **two modes toggled with Enter** (Prompt 1 mechanic): e.g. WIDE (side/back coverage) vs FOCUS (forward-concentrated). Mode is per-weapon data, remembered per weapon.

| Weapon | Trait |
|---|---|
| Multi Cannon (rear) | Side shots expanding per level. |
| Fireball | Bouncing/returning fireballs covering rear arcs. |
| Sonic Wave | Wide piercing wave, great vs formations above/behind. |
| Starburst | Radial bursts backward. |
| Rear Heavy Missiles | Homing rear missiles. |
| Rear Mega Pulse | Heavy rear orbs. |
| Flak Cannon | Proximity bursts — clears bullets/small drones near ship. |
| Wave Cannon | Oscillating sine shots sweeping sides. |

## 8. Sidekicks, shields, generators

**Sidekicks** (left and right slots independent; some auto-fire linked to main fire button, marked AUTO; others manual with limited ammo per level, marked MANUAL with ammo count, refilled each level):

| Sidekick | Type | Trait |
|---|---|---|
| Single Shot Option | AUTO | One extra drone firing front. Upgradable barrels. |
| Dual Shot Option | AUTO | Two drones / twin shots. The classic first purchase. |
| Vulcan Option | AUTO | Fast-firing drone, high drain. |
| Satellite Marlo-equivalent | AUTO | Orbiting satellite, angled shots. |
| Mini Missiles | MANUAL(12) | Homing bursts on sidekick button. |
| MicroBomb | MANUAL(3) | Screen-clear-ish bomb, huge damage in radius. |
| Mega Missile | MANUAL(4) | One devastating homing missile. |
| Phoenix Device | AUTO special | Periodic flame nova around ship at high power. |
| Companion Ship (Scout) | AUTO | Mini ship that seeks enemies shooting forward. |
| Plasma Storm | MANUAL(5) | Temporary storm of bolts around ship. |

Sidekick upgrade levels: 1–5 where applicable (state "not upgradeable" in UI where fixed). Manual ammo refills at level start; unused ammo does not carry over.

**Shields** (tiers, each: max shield points, regen delay, regen rate): Stock Shield (3) → Improved (5) → MicroCorp LXS-equivalent (8) → Advanced (12) → HXS-equivalent (18) → Solar-equivalent (25, late). Shield tier caps visual shield ring colour.

**Generators** (tiers, each: capacity, recharge/sec, max weapon power it supports): Stock (100, supports Lv3) → Custom (150, Lv5) → MicroFusion (220, Lv7) → Advanced MicroFusion (320, Lv10) → Gravitron Pulse-Wave-equivalent (450, Lv10+, faster recharge, late-game). **This gating is mandatory:** a weapon above the equipped generator's support cannot be fired at that power — shop prevents the situation, and if it somehow occurs (e.g. generator sold), in-game the weapon is clamped to the supported power with a HUD warning, never a crash.

## 9. Balance numbers (starting point — tune to §3 pacing)

- Enemy credit values (data-driven): drone 100, heavy 400, turret 300, asteroid 50, carrier 500, miniboss parts 1,000+, boss 5,000.
- Level 1 total available credits if you kill everything: ~18,000–25,000. Level completion bonus: 2,000 + 4,000 × (% destroyed).
- Weapon base prices: 3,000 (Pulse) → 30,000 (Mega Pulse/Charge Cannon late). Sidekicks: 4,000–25,000. Hulls: 6,000–60,000. Shield/generator tiers: 2,000 → 40,000.
- Upgrade cost: `cost(nextLv) = basePrice × 0.35 × 1.55^(currentLv-1)`, rounded to nearest 100. Show formula results in UI, no hidden fees.
- Sell value: 80% of base price + 50% of total upgrade spend. Hulls 70%.
- Death penalty in campaign levels: keep credits earned so far in the level (Tyrian is forgiving), lose nothing owned. Lives/respawn as Prompt 1. State all rules in shop/help text.

## 10. New Level 2 — "Savara Approach"

Prove the loop with a second, harder level immediately after Shop B:

- Theme: leaving the planet, cloud layer then space edge, starfield grows.
- New content vs Level 1: red diving drones (swoop then aimed shot), turrets on floating platforms (no terrain), rail guns sweeping horizontally, asteroid clusters, first indestructible wall gates with a single gap.
- Ends with a **midboss**: a carrier with two destructible engine blocks and a spawn bay, different pattern from Prompt 1's boss (spawn-focused vs turret-focused).
- Difficulty tuned assuming the player bought ~1 upgrade after Level 1. If the player bought nothing, the level is still beatable with careful play — never a hard gear check.
- After Level 2: results → Shop A again → "Campaign continues in Prompt 3" end card with Continue/Title (save must persist through it).

## 11. Save system

- Autosave (localStorage or platform equivalent) on: every shop transaction, level start, level complete. Fields: version number, credits, hull id, front/rear weapon ids + power levels + rear mode, sidekick ids + levels, shield tier, generator tier, completed levels, settings (volume/mute).
- Title screen gains **Continue** (greyed if no save) and **New Game** (confirm overwrite if a save exists).
- Version the save (`saveVersion: 1`) and migrate gracefully; corrupt/absent save = fresh start, never a crash.
- Add a discreet "Reset save" in settings/pause for testing.

## 12. HUD/shop consistency requirements

- HUD now displays: hull pips (scaled to current hull max — use segments or number+bar for large hulls), shield pips, energy bar with generator tier label, front/rear weapon names+power, sidekick icons with ammo for MANUAL types.
- In-level transactions: none. Shop only between levels (Tyrian rule). Pause menu shows current loadout summary, read-only.
- All numeric changes (damage, drain, regen) must come from the data tables — the simulator, HUD tooltips, and actual firing must agree exactly.

## 13. Technical requirements

- Extend Prompt 1's data tables; do not fork weapon logic into shop-only copies. One firing/pattern function per weapon, driven by data + power level, used by game, simulator, and tooltips.
- Shop is a separate scene/state with clean enter/exit; exiting mid-hover or rapid buy/sell spam cannot corrupt credits or duplicate items. Transactions are atomic: validate → deduct → apply → save.
- Sprites/icons per hull/weapon family/sidekick (original art, Prompt 1 style). Weapon colours distinct per family.
- No console errors in: buy/sell/upgrade spam, sell equipped generator below weapon needs, buy hull then re-enter level, save→reload mid-campaign, resize during shop.
- Update README: economy rules, cost formula, save format, where each catalogue table lives.

## 14. Acceptance tests — verify before reporting done

1. Fly Level 1, earn credits, complete → shop opens, balance equals HUD credits + bonuses shown.
2. Buy Dual Shot Option sidekick → Level 2 shows two drones; sell it → credits increase by stated sell value, slot empty.
3. Upgrade front weapon Lv1→Lv4: simulator and in-game pattern visibly change (more barrels/spread), DPS measurably up, energy drain up.
4. Try to upgrade beyond generator support: blocked with named requirement; upgrade generator first, then upgrade succeeds.
5. Sell equipped generator to a tier too low for owned weapons: game clamps power + warns, no crash; re-buying higher restores power.
6. Buy a new hull: armour/speed/sprite change in Level 2; old hull sellable.
7. Save, quit to title, Continue: exact loadout/credits/level restored.
8. Spam buy/sell/upgrade as fast as possible for 60s: credits never negative, no duplicate items, no errors.
9. Complete Level 2 with starter-ish gear bought only after Level 1: beatable; complete it again at Lv10 weapons: noticeably faster boss kill (show both timings in report).
10. Resize window in shop and in-game: layout letterboxes, simulator still aligned, no cropped buttons.

## 15. Output instructions

Build it now, extending the Prompt 1 project. Do not ask clarifying questions — list assumptions changed in your report. Do not deliver a mock shop UI disconnected from real firing code.

Final report format:

- Catalogues implemented (counts per slot) and where data lives
- Economy: how many credits a good Level 1 / Level 2 run earns, and what a player can afford after each
- Acceptance tests passed/failed, honestly, including the starter-gear vs upgraded boss timings
- Known bugs / balance concerns
- Save format summary for Prompt 3 to extend
