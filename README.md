# TYRANT

An original-inspired vertical scrolling shooter in the spirit of Tyrian (1995):
forced-forward scroll, three linked ship meters (hull / shield / generator),
front + rear weapons with a mode toggle, sidekick drones, a credits/shop
economy, branching campaign, and a multi-part boss. All art is drawn in code
and all audio is synthesised with WebAudio — no copied sprites, music, or
trademarked assets.

**v2.0 — 1995 VGA Pixel Edition:** a full visual overhaul built entirely from
procedural pixel art — chunky outlined ships and bosses, lush parallax
backdrops for every level theme, and an ornate retro HUD and menu system.

## Play it

### Native Windows app (recommended)

Download `Tyrant-win-x64-v2.0.0.zip` from the
[latest release](https://github.com/Emne-Eiji/Tyrant/releases), unzip, and run
`Tyrant.exe`. One file, no installer. Requires the
[Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/en-us/microsoft-edge/webview2/)
(preinstalled on Windows 11; the app shows a download link if it is missing).

- **F11** toggles fullscreen (Esc exits fullscreen)
- Saves (credits, loadout, progress) persist in
  `%LOCALAPPDATA%\Tyrant\WebView2` across launches
- `Tyrant.exe --fullscreen` starts fullscreen

### In a browser

Open `prompt1-vertical-slice/index.html` directly, or serve the folder:

```sh
python3 -m http.server   # from prompt1-vertical-slice/
```

## Controls

| Input | Action |
|---|---|
| WASD / Arrow keys | Move |
| Hold Space or J | Fire front + rear (+ sidekicks) |
| Enter | Toggle rear weapon Splitter ↔ Concentrate |
| P / Esc | Pause |
| M | Mute |
| R / Enter | Restart on Game Over / Results |
| Gamepad | Stick move, B1 fire, Y rear toggle, Start pause |

See `prompt1-vertical-slice/README.md` for the full reference, data tables,
and how to extend weapons/enemies/waves.

## Repository layout

| Path | Contents |
|---|---|
| `prompt1-vertical-slice/` | The game itself — vanilla JS + Canvas, no build step. `index.html` shell, `src/data.js` tuning tables, `src/catalogue.js` shop catalogues, `src/weapons.js` firing engine, `src/audio.js`, `src/game.js` engine + shop UI. |
| `native/` | Native Windows shell (C# / WinForms + WebView2). Game files are embedded into `Tyrant.exe` and served to integrated Edge Chromium via a virtual host. |
| `01-vertical-slice.md` … `04-*.md` | Design specs the game was built from. |
| `.github/workflows/release.yml` | Tag `v*` → builds the native exe and attaches it to a GitHub release. |

## Build the native app yourself

Requires the [.NET 8 SDK](https://dotnet.microsoft.com/download):

```powershell
powershell -ExecutionPolicy Bypass -File .\native\build.ps1
# -> dist\Tyrant-win-x64\Tyrant.exe  (single file, self-contained)
# -> dist\Tyrant-win-x64-v2.0.0.zip
```

Or publish manually:

```sh
dotnet publish native/Tyrant.csproj -c Release -r win-x64 \
  --self-contained true -p:PublishSingleFile=true \
  -p:IncludeNativeLibrariesForSelfExtract=true
```

## Licence / credits

Original-inspired fan remake built from scratch. Not affiliated with the
original Tyrian / Eclipse Software / Epic MegaGames. Code and generated
art/audio in this repo are the author's own work.
