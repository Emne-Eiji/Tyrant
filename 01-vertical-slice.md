# Prompt 1 — Tyrian Remake: Playable Vertical Slice

> Paste everything below into Rosebud AI / your agentic coding model as the first prompt. Do not send the other three prompts yet.

---

Build a playable vertical slice of a modern remake/reimagining of **Tyrian (1995)** — the MS-DOS vertically scrolling shooter developed by Eclipse Software and published by Epic MegaGames.

This is an original-inspired remake. Do not copy original sprites, music, or trademarked assets. Recreate the gameplay systems and feel with original/generated art and sound. Do not stop at menus, mockups, or a design document. Build, test, and deliver a playable level.

## 1. Reference context — what Tyrian is

Tyrian is a fast, forced-forward vertical shoot-'em-up, a homage to Compile's *Zanac* series. In the year 20,031, terraformation pilot Trent Hawkins, on a colony planet rich in the rare anti-gravity mineral Gravitium, sees his friend Buce killed by a drone belonging to the megacorporation MicroSol. Trent escapes toward the free world Savara while MicroSol hunts him.

What makes Tyrian different from most shmups of its era:

- A persistent credits economy and shop between levels.
- Three linked ship meters: **hull/armor**, regenerating **shields**, and a **generator/energy** pool drained by firing.
- Front weapon + rear weapon + up to two sidekick pods/drones.
- Weapons upgrade through about 10 power levels, gated by generator strength.
- Datacube lore pickups, branching levels, secret levels, multiple difficulties.
- 1995 VGA pixel art: 320×200, chunky readable sprites, parallax planet surfaces, space, canyons, and cities.

Your job in this prompt is only the foundation and one complete level. Later prompts will add the shop/campaign economy, the branching campaign, and modern features. Build the foundation so those can be added without rewriting it.

## 2. Deliverable for this prompt

A playable web game (HTML5 Canvas/WebGL, Rosebud-compatible) with:

1. Title / start screen with game name, Start, Controls shown, and How to Play.
2. One complete level, start to boss to results screen, restartable.
3. Player ship movement, firing, energy management, damage, death, respawn.
4. At least 4 enemy types, destructible and indestructible obstacles, one multi-part boss.
5. Score and credits earned in-level (credits are banked for Prompt 2's shop).
6. HUD, pause, game-over, level-complete screens.
7. Simple original generated chiptune-style music loop and distinct sound effects, with mute.

Everything else — shop UI, campaign map, multiple episodes — is explicitly out of scope for this prompt. Lay the data-driven groundwork for it, but do not build half-finished versions of it.

## 3. Core loop for this slice

- **Second to second:** move, dodge aimed/spread shots, line up front/rear guns, manage energy so you never fully dry-fire at the wrong moment, grab credits/orbs.
- **Level loop:** survive escalating waves → miniboss/midpoint spike → boss → results (% destroyed, score, credits banked).
- **Feel target:** fast and readable like *Zanac*/Tyrian. Dense destruction, constant pickups, memorizing waves is rewarded, collisions with enemies/walls are the biggest danger.

## 4. View, scaling, and controls

- Vertical scrolling shooter. Playfield is portrait-oriented, centered in a 16:9 frame. Background letterbox/panel art fills the sides on wide screens.
- Internal resolution: design at 540×720 playfield, scale to fit window while preserving aspect ratio. Pixel-art rendering with image smoothing off, plus a settings toggle for smoothed/HD later.
- Fixed timestep update (60 updates/sec), render interpolation optional. Must hold 60fps with 200+ bullets + particles on screen.
- Controls:
  - Move: WASD and Arrow keys. Diagonal movement normalized.
  - Fire front + rear: hold Space or J.
  - Sidekick 1 / Sidekick 2: K / L or Shift. (Sidekicks are stubbed as one starter drone in this slice.)
  - Toggle rear weapon mode: Enter — implement with the starter rear weapon so the mechanic exists.
  - Pause: P or Esc. Mute: M. Restart level: R on results/game-over screens.
- Mouse aim is NOT used. This is a classic keyboard shmup. Add basic gamepad left-stick + button 1 fire if the platform supports it, without blocking keyboard work.
- Ship speed ~330 px/sec, with slight acceleration/inertia (not instant teleport snaps). Small core hitbox (~10px) inside a larger sprite, visually indicated only in a debug/high-contrast toggle.

## 5. Player ship systems — implement all three meters now

| System | Starter value | Behaviour |
|---|---|---|
| Hull / Armor | 5 HP | Permanent damage. 0 hull = ship destroyed. |
| Shield | 3 points | Absorbs all damage first. Regenerates 1 point per 1.2s after 2.5s without damage, up to max. Stronger shields come in Prompt 2. |
| Generator / Energy | 100 capacity, 55/sec recharge | Firing drains energy (front+rear combined). At 0, weapons stop firing until energy ≥ 25. Firing while moving is allowed; holding fire non-stop should eventually dry-fire for ~1s — teaches energy management. |

Additional rules:

- Enemy bullet hit: remove 1 shield if any, else 1 hull. Brief invulnerability (0.8s, blinking) after any hull loss.
- Collision with enemy/obstacle: 1 shield point + knockback, or 1 hull if shield is down, plus invulnerability. Collisions must feel dangerous — Tyrian's main threat.
- Death: explosion, lose a life. This slice: 3 lives, then Game Over with score/credits earned shown and instant retry. Level restart resets energy/shields, keeps hull upgrades (none yet).
- Pickup magnet: credits/orbs within 46px drift toward the ship.

## 6. Starter loadout for this slice

Implement these as data entries (name, damage, rate, bullet speed, spread, energy drain per shot, colour) so Prompt 2 can expand the table:

- **Front — Pulse Cannon, Power 1:** straight twin shots, medium rate. Upgradable later, not in this slice's UI.
- **Rear — Splitter:** fires rear-left, rear-right, and one forward-diagonal. Enter toggles to **Concentrate** mode: denser forward/rear shots, less side coverage.
- **Sidekick left — Satellite Option:** small drone hovering at ship's left wing, mirrors front fire at reduced damage. No ammo limit in this slice.
- Sidekick right slot: empty, greyed in HUD.

## 7. Enemies

Data-driven archetypes. Each: sprite generated in matching pixel style, HP, score, credits drop chance, movement pattern function, firing pattern, collision size.

| Enemy | Behaviour | Notes |
|---|---|---|
| Drone Fighter | Enters in formations of 3–5, sine-wave path downward, one aimed shot when aligned | The basic enemy. Variants: green (slow, weak), red (faster dive), grey (armored, slower). |
| Heavy Fighter | Slow descent, high HP, 3-round aimed bursts | Mid-level threat, drops a power pod. |
| Ground Turret / Platform | Fixed to scrolling terrain or floating platform, tracks player, aimed or 3-way spread | Must be destructible. On planet surface it scrolls with terrain. |
| Asteroid / Mine | Drifting, rotating, destructible; mined ones explode in small radius | Splits into 2 smaller rocks at high HP threshold. |
| Indestructible Obstacle | Crystal / sensor pylon / wall segment, scrolling, cannot be shot | Forces dodging lanes. Clearly visually distinct (dark crystal, blinking red light). |
| Power Pod Carrier | Fast, fragile, rare, pulses purple | Drops a weapon-power orb cluster or full repair. Teaches "chase the carrier". |

Enemy bullets: bright, contrasting colour (magenta/orange), moderate speed at first, increasing per wave. No bullet speed that is undodgeable point-blank. Enemy contact damage as in §5.

## 8. The level — "Colony Rim" (Episode 1 style)

One level, 3–4 minutes, distance/timer-scripted waves, planet-surface theme transitioning to city edge:

- **0:00–0:40 — Approach:** Parallax planet surface (3 layers: far terrain, mid details, near cliffs/clouds). Drone formations, first turrets on platforms. Teach movement and energy.
- **0:40–1:20 — Asteroid/canyon section:** Asteroids, indestructible crystal obstacles forming lanes, heavy fighters. First power pod carrier.
- **1:20–2:00 — City edge:** Buildings/platforms with turrets, rail-mounted guns entering from sides, mixed formations. Midpoint intensity spike.
- **2:00–2:40 — Gauntlet:** Dense combined waves, carrier ship that spawns drones (miniboss-lite, destructible spawn bays).
- **Boss at ~2:40:** see §9.
- **After boss:** short calm scroll, results screen: score, % destroyed (count destructibles killed / total), credits earned, accuracy optional. Buttons: Fly Again, Title.

Scroll speed: constant base speed, brief slowdown before boss, brief speedup leaving boss area. No reversing scroll.

## 9. Boss — "Gatekeeper"

A large gunship/platform at the top of the screen, original design, multi-part:

- **Left Turret, Right Turret:** independent HP. Aimed shots, then 5-way spread when below 50% total HP.
- **Core:** invulnerable until both turrets destroyed, then exposed with pulsing weak point.
- **Movement:** slow horizontal sine sweep; in phase 2, drops drone fighters periodically.
- **Telegraphs:** turret barrels flash before spread volleys. Hit-flash on damaged parts, parts smoke/fire as HP falls.
- On core destruction: large layered explosion sequence (3 stages), shower of credits, level complete.

Boss must be beatable with the starter loadout in under ~90 seconds of focused fire, and must punish sitting still directly below it.

## 10. Pickups and scoring

- **Credits:** small gold tokens from kills, auto-collected magnetically, counted only on level complete (banked) — if you die and quit to title, keep 50% (show this rule on game over).
- **Purple orbs:** from pod carriers, +score and a visual power sparkle (real weapon upgrading arrives in Prompt 2's arcade/shop systems; in this slice they only add score and a temporary +10% damage for 10s, clearly announced).
- **Repair:** rare hull pickup (+1 hull, does not exceed max) from a marked carrier ~mid-level.
- Score popups small and fading; do not spam text over the action.

## 11. Presentation

- **Art:** Original pixel-art style sprites, generated/drawn for this project: player ship (sleek fighter, nose-up, ~48px), drones, turrets, asteroids, crystals, boss parts, background tiles. Consistent palette, strong silhouettes, enemies readable at a glance. Explosions: flash → fireball sprite → debris particles → smoke. Engine flame animated. Muzzle flashes. Small screen shake on hull damage and boss death only.
- **Background:** Tiled scrolling planet surface with parallax layers, occasional clouds passing in front at low opacity, starfield visible at level start/end edges. Seamless vertical tiling, no visible repetition seams at normal speed.
- **Audio:** Original chiptune loop (square/triangle waves, driving bass, arpeggio lead) — one exploration loop, boss intensifies via added percussion layer. SFX: laser (short zap), enemy explosion, player hit, shield hit (different pitch), pickup blip, power carrier alarm chirp, boss explosion. Master mute + volume in pause menu. Use WebAudio synthesis or generated files; no copyrighted tracks, no *Zanac* tracks.

## 12. HUD and screens

HUD (do not cover playfield centre):

- Top-left: Hull pips, Shield pips (accurate to §5).
- Top-right: Score, Credits (pending).
- Bottom-left: Energy bar with generator icon; flashes red when dry.
- Bottom-right: Lives icons, front/rear weapon power indicators, sidekick icon.
- Boss HP bar: top-centre during boss only, segmented by part.

Screens: Title (name, "Press Enter / Start", controls list, credit line), Pause (Resume, Restart, Mute/Volume, Quit to Title), Game Over (score, credits banked, Retry/Title), Level Complete (§8 results). All screens keyboard navigable, no mouse required.

## 13. Technical requirements

- Single project, web target. Structure code data-driven: weapons, enemies, waves, and boss parts defined in data tables that later prompts extend. No wall of hardcoded `if (wave == 3)` logic.
- Object pools for player bullets, enemy bullets, particles, pickups, floating texts.
- Collision: circle-based, player uses small core hitbox. Fixed timestep with accumulator; game speed independent of display refresh.
- Pause stops scroll, enemies, timers, and audio loop cleanly; resume without a time jump.
- Resize handling: letterbox, never stretch non-uniformly, never crop playfield.
- No console errors on load, play, boss, death, restart, or quit-to-title loops. Restart must fully reset state (bullets, enemies, boss, timers, score/pending credits according to rules).
- Keep a `README` in the project: how to run, controls, and how the data tables for weapons/enemies/waves are laid out, so later prompts (and I) can extend them.

## 14. Acceptance tests — verify before reporting done

1. Start from title, fly the full level, kill the boss, reach results. No soft-lock.
2. Hold fire continuously: energy drains, dry-fire occurs, releasing fire recharges without other input.
3. Take shield damage, watch shield drop then regenerate after the delay; take hull damage only after shield is empty.
4. Collide with an asteroid and with an indestructible crystal: damage + invulnerability, crystal takes no damage.
5. Kill turret parts then core: core is invulnerable before turrets die, boss dies after.
6. Die 3 times: Game Over shows score/credits rule, Retry restarts cleanly, Title returns cleanly.
7. Pause during boss: scrolling, timers, and music pause/resume; no enemy teleport on resume.
8. Resize window mid-level: playfield letterboxes, no cropping, input still aligned.
9. Performance: during the densest wave + boss, frame rate stays at display refresh with no visible stutter on a mid-range laptop.

## 15. Output instructions

Build it now. Do not ask clarifying questions — make the assumptions above and list any you changed in your final report. Do not deliver a design document, screenshots-only demo, or menu-only shell.

Final report format:

- What was built (level flow, enemy types, boss parts)
- Controls actually implemented
- Acceptance tests passed/failed, honestly
- Known bugs / limitations
- Where weapons/enemies/waves data lives, so the next prompt can extend it
