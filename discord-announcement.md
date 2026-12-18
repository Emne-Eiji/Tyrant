# TYRANT — Discord announcement (paste-ready)

Attach the art: `art/tyrant-keyart-wide.png` (banner), `art/tyrant-poster-portrait.png`, `art/tyrant-combat-square.png`, plus real screenshots `art/real-title.png`, `art/real-gameplay.png`, `art/real-boss.png`.

---

# 🚀 TYRANT is here — a native Windows vertical shmup

**A fast, forced-forward shoot-'em-up built from scratch**, in the spirit of the 1995 VGA classics — original pixel art drawn in code, original chiptune-style music synthesised live, zero copied assets.

**v2.0 — 1995 VGA Pixel Edition:** every ship, enemy, boss, bullet, explosion, backdrop, HUD frame and menu redrawn from scratch in chunky procedural VGA pixel art.

You are a lone fighter over the **Colony Rim**. Credits are life out here: shoot, scoop up what drops, and spend it between sorties on hulls, shields, generators and guns — because the Gatekeeper gunship at the end of the lane does not care about your feelings.

## ⬇️ Download & play

**Windows (single file, no installer):**
https://github.com/Emne-Eiji/Tyrant/releases/tag/v2.0.0
→ unzip `Tyrant-win-x64-v2.0.0.zip`, run `Tyrant.exe`.
Press **F11** for fullscreen.

**In your browser:** open `index.html` from the repo — https://github.com/Emne-Eiji/Tyrant
Full source is up there too, if you want to mod the data tables (weapons, enemies and waves are all data-driven).

> Needs the Edge WebView2 runtime on Windows 10 — preinstalled on Windows 11, and the game will link you to it if it's missing.

## ⚔️ What's in the game

- **Three linked meters** — Hull (permanent), Shield (soaks first, regenerates), Generator (every shot drains energy — hold fire too long and you dry-fire at the worst moment)
- **Front weapon + rear weapon + sidekick drones** — rear gun toggles between wide Splitter and focused Concentrate modes
- **A real shop between levels** — bank credits, buy/upgrade/sell hulls, shields, generators and 30 weapons/sidekicks across two traders
- **Two-level campaign so far** — Colony Rim → Savara Approach, with results screens, % destroyed and accuracy tracking
- **Multi-part boss: the Gatekeeper** — kill both turrets to expose the core, then survive the 5-way spreads and drone drops
- **60 fps fixed-step engine**, object pools, gamepad + touch support, local saves

## 🎮 Controls

- **WASD / Arrows** — move
- **Hold Space / J** — fire
- **Enter** — rear weapon mode (Splitter ↔ Concentrate)
- **P / Esc** — pause · **M** — mute · **R** — restart on end screens
- Gamepad: stick to move, B1 to fire, Y to toggle, Start to pause

## 💬

Fly it, beat the Gatekeeper, and tell me:
- your best score + % destroyed
- which loadout you ran
- what felt unfair (collisions hurt most — that's by design, but balance feedback is gold)

Bug reports welcome in the repo issues. New campaign stages, more shops and modern polish features are specced and queued behind this release.

See you on the Rim. 🛰️
