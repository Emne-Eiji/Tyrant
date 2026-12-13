# Prompt 4 — Tyrian Remake: Modern Custom Features, Polish, and Release Readiness

> Paste everything below into the same Rosebud / coding-model project built from Prompts 1–3. This prompt assumes the complete game from Prompts 1–3 exists: playable levels, shop/loadout progression, branching campaign, Datacubes, difficulties, Arcade/2P, Timed Battle, Boss Rush, and the v2 save. Extend and polish it; do not rewrite finished systems.

---

Finish the Tyrian (1995) remake as a modern, customised, release-ready game. The historical systems are done. This prompt adds **modern features I customise below**, a full accessibility/input pass, performance/QA hardening, and release packaging. Build and test everything — do not deliver a feature list or mockups.

## 0. Customise first (edit these lines before sending; defaults apply if left as-is)

```text
CUSTOMISE — MY CHOICES:
Theme/reskin:        [DEFAULT: keep original 20,031 sci-fi / Gravitium / MicroSol story]
Endless mode theme:  [DEFAULT: sector generator mixing Ep1–4 biomes]
Roguelite modifiers: [DEFAULT: ON — 1-of-3 choice after each episode boss]
Meta-progression:    [DEFAULT: unlocks only — starting weapons, ships, cosmetics; NO permanent stat inflation]
Leaderboards:        [DEFAULT: local bests stored per mode/difficulty/level; shareable seed codes]
Online features:     [DEFAULT: none required — offline-first; online is a stretch data-hook only]
Touch controls:      [DEFAULT: ON for mobile/web — virtual stick, auto-fire toggle]
Extra ships/weapons: [DEFAULT: add 2 ships + 4 weapons from §5]
```

If a customised item conflicts with the defaults detailed below, my customised line wins. Report every conflict you resolve.

## 1. Reference context

Prompts 1–3 built: a vertical shmup with hull/shield/generator meters, front/rear weapons (10 power levels), two sidekick slots, a between-level shop with escalating upgrade costs, a 4-episode branching campaign with Datacubes and secret levels, Easy→Impossible difficulties, Arcade pickup mode with local 2P, Timed Battle, Boss Rush, hidden unlocks, and persistent saves.

Tyrian's 1995 identity to preserve while modernising: fast readable waves, persistent ship-building as the progression spine, distinct weapon behaviours per power level, generator-gated power, tracker-style energy. Modernising must never replace that spine with generic XP/level-up menus.

## 2. Deliverable for this prompt

1. All features in §3–§7 marked REQUIRED, working in the real build.
2. A full settings system (§8) persisted in save v3 (migrate v2 saves).
3. Performance and QA pass (§9) with measurements in your report, not adjectives.
4. Release packaging (§10): clean title flow, credits, README, data-extension guide, removable debug/cheat layer.
5. Two new ships and four new weapons from §5, purchasable/playable through existing systems (campaign shops + Arcade pods).
6. Final regression run of Prompts 1–3 acceptance tests (§11) plus new-feature tests (§12).
7. Honest final report: what shipped, what was cut and why, measured performance, known issues.

Stretch items are labelled STRETCH. A stable build missing a stretch item beats a buggy build containing it.

## 3. REQUIRED — Visual and audio remaster options

- **Render mode toggle (Settings → Graphics):** `Pixel Perfect` (Prompt 1–3 look: smoothing off, integer-ish scaling) vs `HD Smooth` (smoothing on, subtle glow/bloom on bullets/explosions via pre-rendered glow sprites — no expensive postprocessing required on web). Applies instantly, no restart.
- **Screen shake amount** slider (0–150%), particle density slider (Low/Med/High/Off for low-end devices), flashing-effects toggle (reduces strobe explosions) for photosensitivity.
- **Adaptive music:** exploration loop gains percussion/lead layers at midpoint spikes and boss phases (extend Prompt 1 system): layer crossfades tied to game state, never restarting the loop audibly. Jukebox in Settings/Title: list all tracks (level themes, boss themes, hub/shop theme), play/stop preview, mute per category (Music/SFX/Voice-none) with sliders persisted.
- **Shop/map ambience:** shop screen gets the animated ship preview and subtle parallax backdrop from Prompt 2, now using the selected render mode.

## 4. REQUIRED — Roguelite run modifiers and Endless sector mode

### 4a. Episode modifiers (campaign)

After each episode's final boss (results screen, before returning to map):

- Present **3 modifier cards** (random draw from the pool below, seeded by run seed so identical seeds give identical draws), player picks 1. Modifiers apply for the *rest of that campaign file* (stacking allowed if drawn again at higher tier where noted), are listed permanently on the map screen and pause screen, and **do not** apply in Arcade/Timed/Boss Rush (those stay pure).
- Pool (implement all; each is a small, clearly-scoped rule, not a vague buff):
  1. `Overcharge`: +25% energy capacity, −10% recharge.
  2. `Split Barrel`: sidekick AUTO weapons +1 parallel shot.
  3. `Greed`: +30% credits, enemies +10% HP.
  4. `Glass Shield`: shields regen 2× faster, hull pickups −1 effectiveness (min +1 still — never zero).
  5. `Magnet Heart`: pickup magnet radius ×2.
  6. `Critical Circuits`: 10% crit chance ×2 damage (visual crit flash, orange numbers).
  7. `Second Wind` (once per file): survive one hull-zero death per episode at 2 hull.
  8. `Homing Wisdom`: missiles turn rate +40%.
  9. `Bounty Hunter`: carriers/miniboss parts pay ×2 credits.
  10. `Light Footprint`: player speed +15%, energy drain +10%.
- Modifiers are also shown in New Game+ carryover summary (they reset on NG+ unless the player selects "keep modifiers" — NG+ runs are harder by definition; default: reset).
- All modifier effects must flow through the same stat-aggregation function the HUD/shop read — no scattered `if (modifier)` checks in firing code. Shop simulator must reflect modified weapons.

### 4b. Endless mode — "Procedural Sectors"

- New title entry: **Endless**. Choose seed: random (shown as shareable code, e.g. `TYR-XXXXXX`), or enter a seed code. Same seed + same difficulty = same sector sequence, enemy compositions, and modifier draws (seeded RNG only; no wall-clock randomness in sector generation).
- Structure: endless chain of 3-minute sectors. Each sector draws a biome (planet surface, canyon, asteroid field, city, station, core), wave templates from Prompt 1–3 data tables, one miniboss every 2 sectors, a full boss every 4 sectors, difficulty scaling per sector (HP/density/bullet speed table, capped). Between sectors: simplified shop rest-stop (Prompt 2 shop, prices ×(1+0.15×sector)), full shield/energy restore, hull repair purchasable.
- Run ends on life exhaustion (3 lives, +1 every 5 sectors). Score = sector reached + kills + boss bonuses; stored per seed and as overall best.
- **Daily sector:** a date-seeded run (seed derived from UTC date, displayed) with its own best-score slot — implement date-seed derivation purely from the date string so it is reproducible.
- Endless uses campaign loadout progression *within the run* starting from a mid-tier starter kit (state it); campaign save is never overwritten by Endless. Separate save namespace `endlessBest`.

## 5. REQUIRED — New content: 2 ships, 4 weapons, 2 sidekicks

Add through existing data tables (no new systems):

| Item | Slot | Design |
|---|---|---|
| Hull: **Kestrel** | Hull | Fast, fragile, small profile; +20% speed, −25% hull vs Fang-equivalent; special: orbs/pods magnet ×1.5 built-in. Mid-price, Shop B exclusive + Ep2 shops. |
| Hull: **Bastion** | Hull | Slowest, biggest armour (36); −15% speed; special: shield regen delay −25%. Late shop (Ep3 Hard shops + Ep4). |
| Front: **Rail Lance** | Front | Piercing charge shots that pass through all targets in a line; tap shot weak/fast, hold 0.6s = heavy piercing lance with recoil shake. High drain. |
| Front: **Nova Spreader** | Front | Short-range cone burst, massive damage point-blank, poor at range; power levels widen cone + add lingering embers. |
| Rear: **Mine Layer** | Rear | Drops proximity mines behind ship (max 8 active); mines arm after 0.5s, explode on enemy contact with AoE. Enter toggles Mine ↔ Flak burst mode. |
| Rear: **Gravity Well** | Rear | Slow orbs that pull enemy bullets (not enemies) slightly toward them then detonate; crowd-control utility, low direct DPS. |
| Sidekick: **Shield Drone** | Sidekick (either) | AUTO drone that periodically grants +1 shield point (cooldown 12s, capped at max) instead of firing. |
| Sidekick: **Decoy Hologram** | Sidekick (either) | MANUAL(2/level): deploys a hologram ship for 6s that enemies target/shoot instead of player (enemies retarget nearest of player/hologram). |

Each needs: sprite/icon, shop/pod availability, 10-level (weapons) or stated upgrade path (sidekicks), simulator support, HUD indicator, and Arcade pod behaviour. Bosses must remain beatable with a Rail Lance-only or Nova-only build — note any boss that becomes trivial/hopeless with new weapons and retune its HP/pattern, reporting the change.

## 6. REQUIRED — Meta-progression, Boss Rush/Challenge expansion, leaderboards

- **Meta unlocks (persist across all files, stored separately from campaign save):** unlock pool: Kestrel hull (finish Ep1), Bastion hull (finish Hard), Rail Lance (300k total campaign score), Nova Spreader (Boss Rush clear), Mine Layer (Endless sector 8), Gravity Well (find 3 secrets), Shield Drone (collect 10 Datacubes), Decoy Hologram (finish Impossible). Unlocking makes the item *available in shops/pods* — it never grants free items or permanent stat boosts. Unlock toast + "New unlocks" panel on title screen.
- **Challenge mode (expand Boss Rush):** after Boss Rush unlock, add per-boss challenge entries: defeat each boss solo with a *fixed constraint* (e.g. Gatekeeper with Pulse Cannon only; Soh Jin Carrier with no sidekicks; Dreadnought with Headlight on). Completing a challenge awards a cosmetic ship colour/trim selection in Settings (visual only). Cosmetics: 6 colour trims for player ships, selectable, persisted.
- **Leaderboards (local):** best-score tables per mode (Arcade per difficulty, Timed Battle per level, Boss Rush, Endless overall + daily), top 10 with date, ship/loadout summary string, and seed where applicable. Name entry: 3-letter initials on new top-10 (keyboard/gamepad friendly). Export/import leaderboard+meta as a JSON string (copy/paste) in Settings — STRETCH: online leaderboards only if the platform provides an official API with zero backend work; otherwise the JSON share is the deliverable, and no fake "online" UI may ship.
- **Ghost/replay (STRETCH, implement only if §11 passes cleanly first):** record seed + input events per run and replay a translucent ghost ship. If your engine cannot record inputs deterministically, cut this and report it — do not fake a ghost with scripted movement.

## 7. REQUIRED — Input expansion and mobile/touch

- **Gamepad (full):** D-pad/stick move, button 1 fire, 2/3 sidekicks, Start pause, Y toggles rear mode, bumpers navigate menus. Deadzone setting. Hot-plug safe (disconnect mid-run → pause with "controller disconnected" notice, keyboard still works).
- **Rebinding:** Settings → Controls: remap move/fire/sidekick/toggle/pause for keyboard and gamepad; conflicts warned and resolvable; "Reset defaults" button; persisted in settings save. Menu navigation must work with mouse, keyboard, and gamepad at all times.
- **Touch (web/mobile):** left-half virtual stick (relative drag, ship follows finger offset so ship is never under the thumb), right-side FIRE button (hold), smaller AUTO-FIRE toggle (default ON on touch devices), sidekick buttons appear only if equipped. Pause button top corner. Touch UI scales and never overlaps HUD meters. Detect touch capability automatically, allow manual override in Settings.
- **Auto-fire accessibility option** (all platforms): hold-vs-toggle fire in Settings.

## 8. REQUIRED — Accessibility and settings (persisted, save v3)

Settings screen (from title and pause), all applied immediately and saved:

- Volume: Master / Music / SFX sliders + mute toggles (extend Prompt 1).
- Graphics: render mode (§3), screen shake, particles, flashing-effects reduction.
- Input: rebinding (§7), auto-fire, touch override, gamepad deadzone.
- Gameplay: bullet/enemy contrast mode (enemy bullets get white core + shape change, player bullets cyan — colourblind-safe palette option `High Contrast` vs `Standard`), assist options: `Aim Assist` (front gun slight convergence toward nearest enemy in a 15° cone, toggle), `Slow-Mo on Hull Hit` (0.35× speed for 0.8s, toggle), `Extended Invulnerability` (1.5s vs 0.8s, toggle — document that assist settings disable leaderboard eligibility with a visible badge on score entry, a fair Tyrian-style rule).
- Text/UI scale (100%/125%/150%) for HUD/menus.
- Save & reset: Export Save JSON, Import Save JSON (validate version, migrate v1/v2/v3), Reset All Data (double confirm).
- Every setting must actually do what it says; test each toggle in your §12 pass.

## 9. REQUIRED — Performance, stability, and QA hardening

- **Performance budget:** 60fps sustained at 1080p-scale canvas on a mid-range laptop with: 300 active bullets, 60 enemies, boss phase 2, particles High. Object pools from Prompt 1 audited: no per-frame allocations in update/render hot paths (no array spread/concat/filter in loops, no string building for HUD except on change), no layout thrash, audio nodes pooled/reused.
- **Frame-time guard:** if frame time exceeds 33ms for 2 consecutive seconds, auto-step particle density down one level and note it in pause menu ("Performance mode adjusted") — never silently degrade difficulty/bullets.
- **Stability:** 10-minute unattended soak in Endless (attract/demo AI not required — test with auto-fire + no movement input into a wall is *not* valid; instead run scripted bot/or Replay-seed soak if available, else report the soak method honestly). No memory growth trend across 5 run restarts (report approx. heap before/after if the platform exposes it).
- **Resize/orientation:** portrait phones, ultrawide, and windowed resizing mid-boss — letterboxing, touch controls reposition, no cropped HUD.
- **Error handling:** corrupt/oversized save import rejected with a message, never a crash; audio context resume on first input (browser autoplay rules); visibilitychange auto-pauses.
- **Cheat/debug layer:** any dev cheats from earlier prompts must live behind a single `DEBUG` flag/console toggle, **off by default in this build**, and listed in README. No cheat may write to leaderboards (assist/cheat-tainted scores badged or excluded — state the rule).

## 10. REQUIRED — Release packaging

- **Title flow final:** New Game / Continue / Endless / Arcade / Timed Battle / Boss Rush (if unlocked) / Challenges (if unlocked) / Datacubes / Options / Credits. Locked entries show unlock hint on focus, never a dead button.
- **Credits screen:** game title, "A modern remake inspired by Tyrian (1995) — Eclipse Software / Epic MegaGames", team/tool credits placeholders (Designer/Programmer/Artist/Composer lines editable in one data file), and "Original art, music, and code created for this project. Tyrian is a trademark of its respective owner; this is an unofficial fan remake." (Keep this disclaimer; do not remove it.)
- **README (project root):** how to run locally and build/export for web; controls (all platforms); save format v3 and migration path; **content extension guide**: how to add a weapon/enemy/level/modifier by editing which data file/table, with a minimal example entry; settings/debug flag; known limitations. A non-programmer should be able to add a weapon from the README alone.
- **Versioning:** display build version (e.g. `v1.0.0`) on title screen; save files carry `saveVersion: 3`.
- Remove placeholder/debug text from shipping UI (no "TODO", no "Prompt 3 placeholder", no lorem text anywhere a player can reach).

## 11. REQUIRED — Regression pass (Prompts 1–3 must still pass)

Re-run, and report results for, the acceptance tests from Prompt 1 §14 (vertical slice: energy dry-fire, shield→hull order, boss parts, pause/resize), Prompt 2 §14 (shop economy, generator gating, sell/upgrade integrity, save persistence), and Prompt 3 §13 (both branches, Datacube + secret, Easy/Hard content split, NG+, Arcade orb levelling, 2P, Timed Battle, save migration). Fix regressions before adding polish — report any test you could not re-run and why.

## 12. Acceptance tests — new features, verify before reporting done

1. Render toggle: switch Pixel↔HD mid-level; no restart, no sprite misalignment, simulator matches.
2. Modifiers: force each of the 10 modifiers via seed/debug draw; verify effect in game *and* shop simulator/HUD; verify they reset on NG+ and never appear in Arcade.
3. Endless: same seed twice → identical sector 1–3 compositions; enter a friend's seed code → identical; daily seed matches across reload on same UTC date; Endless run does not modify campaign save (diff the save before/after).
4. New content: buy/find all 2 hulls, 4 weapons, 2 sidekicks; each weapon's 10 levels visibly differ; Mine Layer cap (8) enforced; Gravity Well visibly bends bullets; Decoy retargets aimed enemies; Shield Drone never exceeds max shield.
5. Boss sanity: beat Gatekeeper with Rail Lance-only and with starter Pulse build; both possible, timings recorded, no boss trivialised (<20s) or impossible.
6. Meta-unlocks: trigger two unlocks (e.g. Ep1 completion, 10 cubes) — items appear in shops/meta panel, no free stats granted; export/import JSON restores them on a clean profile.
7. Leaderboards: set a top-10 Arcade score with initials via gamepad and keyboard; assist-enabled run is badged/excluded per §8 rule.
8. Input: rebind fire to a new key and verify everywhere incl. menus; disconnect gamepad mid-boss → auto-pause, keyboard finishes fight; touch: virtual stick + auto-fire completes_sector_1 on a narrow portrait viewport.
9. Accessibility toggles: High Contrast changes bullet rendering; Slow-Mo triggers on hull hit; Extended Invulnerability measures ~1.5s; UI scale 150% leaves controls reachable.
10. Performance: §9 budget scene (boss phase 2, dense waves, particles High) — report average fps and worst 1% frame time; 5 restarts show no growing heap trend or leaked audio nodes.
11. Release: fresh profile boots to title with no save, completes New Game → Ep1 boss → shop → save → reload; credits reachable; README extension example actually added a test weapon in a scratch copy (report only — do not ship the test weapon).
12. Corrupt-save import and oversized import are rejected with a message; game remains playable.

## 13. Output instructions

Build it now on the Prompt 1–3 project. Do not ask clarifying questions — the CUSTOMISE block (§0) is my input; list any assumption or conflict resolution in your report. Ship stability over stretch: if §6 ghost replay or online features (§6) cannot be done properly on this platform, cut them cleanly, remove their UI, and say so plainly.

Final report format:

- Feature checklist: §3–§10 items shipped / cut (with reason), CUSTOMISE choices honoured
- New content: ships/weapons/sidekicks added, boss retunes required
- Performance measurements (§9/§12.10) with method (machine/browser, scene)
- Regression results (§11): Prompts 1–3 tests passed/failed
- New-feature test results (§12), honestly, including any failures still open
- Save v3 format + migration summary, debug/cheat flag location, README contents
- Known issues and recommended next steps (in priority order)
