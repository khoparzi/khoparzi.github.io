---
layout: post
title: "Turning Neovim into an AV stage console with osc.nvim (nvimGemini, part 3)"
date: "2026-12-12 18:00:00 +0530"
draft: true
tags: [neovim, osc, supercollider, tidalcycles, livecoding, visuals]
---

Back when I wrote about [setting up a headless Raspberry Pi for installations](/2019-11-30-headless-pi-setup/), the end goal was already an OSC-driven audio/visual setup. Fast-forward a few years and two other projects of mine—`TidalSetup` and `HubbaBubba`—are what actually sit on the other end of that pipeline.

Since `nvimGemini` already had `davidgranstrom/osc.nvim` installed as a dependency of `scnvim`, it didn't take long before I stopped reaching for separate GUIs or extra terminal tabs and started wiring Neovim's `<leader>` key straight into the audio engine, the visualiser, and even lighting over UDP OSC (`58e9217`, `3e624e3`, `b7ed295`, `7622913`).

One thing thirty years of building software teaches you is to like small, inspectable protocols. Whether you're writing the glue code yourself or reviewing what an AI assistant generates line by line, UDP OSC messages are dead simple to reason about: an address, a couple of typed arguments, a host, and a port. No opaque magic.

### What's listening on the other end

To make sense of why an editor config suddenly has 700+ lines of OSC bindings, here is what's running alongside Neovim:

1. **`TidalSetup`**: Years of accumulated SuperCollider and TidalCycles modules. `LiveCodeStart.scd` loads `BasicSuperDirt.scd` and `SCModules/OSCDefs.scd`, which listens on UDP port `57120` for runtime commands—swapping sample banks on the fly (`/loadBank` for `khoparzi`, `cyberbass`, `breaks`, `maschine`, etc.), toggling sidechaining between orbits, starting `s.record`, opening `s.scope` / `s.freqscope`, turning on `StageMaster` mastering, and forwarding RMS levels. On the Haskell side, `init.hs` pulls in my aliases, sequence generators, muting helpers, and sets the `"GoBombastic!>"` prompt.
2. **`HubbaBubba`**: Started as a 3-display Three.js spatial live visuals system for GitHub Universe (alongside a C++/openFrameworks sibling in `HubbaBubbaOF`)—and, true to form, its own README also carries the disclaimer *"Built upon an original sketch that really got out of hand."* HubbaBubba listens for TidalCycles and control OSC on UDP port `3333` and maps sound events across Left (`-90°`), Center (`0°`), and Right (`+90°`) walls, complete with GLSL post-processing, Hydra coordinate transforms, 3D monuments (`crystal_monument.obj`, `druid.gltf`, `astroBoy_walk.dae`), NDI / screen-capture terminal overlays, and genre presets from 70 BPM ambient up to 174 BPM Drum & Bass.

### Mapping `<leader>a` and `<leader>u`

I split `osc.nvim` out of `sc.lua` into `lua/plugins/osc.lua`, backed by two dedicated Lua modules:

- **`lua/config/sc_osc.lua` under `<leader>a`** (Audio / SuperCollider on `127.0.0.1:57120`, retargetable via `:ScTarget`):
  - `<leader>aa` opens an interactive picker of all `OSCDefs.scd` endpoints if you forget a shortcut.
  - `<leader>ab` prompts for a sample bank name (`/loadBank`), `<leader>ax` frees one (`/freeBank`), `<leader>ai` dumps `~dirt.postSampleInfo`, `<leader>ar` / `<leader>aR` toggles recording, and `<leader>ac` / `<leader>aC` toggles sidechaining.
  - Later (`3e624e3`), I added `StageMaster`'s `/enableMastering`, `/disableMastering`, and `/masteringControls` endpoints so mastering controls stay one chord away.
- **`lua/config/universe_osc.lua` under `<leader>u`** (HubbaBubba `/universe/*` on `127.0.0.1:3333`, retargetable via `:UniverseTarget`):
  - `<leader>uu` opens the full endpoint picker, while `<leader>u<Space>` and `<leader>ux` hit `/universe/blackout` for an instant blackout.
  - `<leader>ug1` through `<leader>ug7` step through genres ordered by BPM (`ambient` 70, `techno` 128, `idm` 135, `bass140` 140, `cyberpunk` 145, `footwork` 160, `dnb` 174).
  - `<leader>uf*` and `<leader>uh*` drive bloom, glitch, scanlines, chromatic aberration, color grading, scene layers, and Hydra coordinate passes (`mix`, `rotate`, `scale`, `pixelate`, `kaleid`, `repeat`, `scroll`, `modulate`).
  - `<leader>un*` controls NDI and terminal overlays (`b7ed295`), and `<leader>ut*` controls HubbaBubba's live typography layers (`large` and `flood` text, sizes, opacity, and selective text post-processing).

For live text on the projection walls, typing nested leader chords is slower than just writing a sentence, so I added `:Flood`, `:Text`, and `:Large` commands (with range support so you can visually select lines in a buffer and fling them straight onto the screen, plus `:Flood!` / `:Text!` to hide the layer).

### `:Osc` for everything else

Inevitably you want to poke an endpoint that doesn't have a keybinding yet—or talk to a completely different port like a Hue bridge OSC server. Commit `3e624e3` added `lua/config/osc_cmd.lua` with `:Osc` and `:OscTarget`.

It infers OSC argument types automatically (`i` for integers, `f` for floats when a decimal point is present, `s` for strings) and routes addresses by prefix unless you pass an explicit target or `host:port`:

- `/hue/*` routes to port `8080`
- `/universe/*` routes to `3333`
- known `OSCDefs.scd` addresses route to `57120`

So from Neovim's command line you can run `:Osc /universe/glitch 0.75` or `:Osc hue /hue/scene 2` without touching another tool. Having every endpoint explicitly declared in `sc_osc.lua` and `universe_osc.lua` also made reviewing changes straightforward—you can verify every OSC address and type signature before anything hits git, rather than guessing what a script is sending over UDP.

I'll leave the stories about how this setup behaves in front of an actual room and projector for a later post—for now, having the editor act as both instrument and control surface already changed how I rehearse.

---

In the final post, I'll look at the side branches—Strudel, LÖVE2D, and Rust—and what stuck once the dust settled: [part 4](/2026-12-09-strudel-love2d-rust-and-what-sticks-part-4/).
