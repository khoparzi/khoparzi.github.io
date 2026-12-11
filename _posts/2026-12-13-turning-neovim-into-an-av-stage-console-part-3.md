---
layout: post
title: "Turning Neovim into an AV stage console with osc.nvim (nvim, part 3)"
date: "2026-12-12 18:00:00 +0530"
draft: true
tags: [neovim, osc, supercollider, tidalcycles, livecoding, visuals]
---

Back when I wrote about [setting up a headless Raspberry Pi for installations](/2019-11-30-headless-pi-setup/), the end goal was already an OSC-driven audio/visual setup. Fast-forward a few years and two other projects of mine [`TidalSetup`](https://github.com/khoparzi/TidalSetup) and a yet to be released visuals system, are what actually sit on the other end of that pipeline.

Since the new nvim config already had [`davidgranstrom/osc.nvim`](https://github.com/davidgranstrom/osc.nvim) installed as a dependency of [`scnvim`](https://github.com/davidgranstrom/scnvim), it didn't take long before I stopped fighting with my precarious haskell based OSC sender in `TidalSetup` that kept breaking after the 1.0 release of TidalCycles and started wiring Neovim's `<leader>` key straight into the audio engine, and the visualiser.

One thing thirty years of building software teaches you is to like small, inspectable protocols. Whether you're writing the glue code yourself or reviewing what an AI assistant generates line by line, UDP OSC messages are dead simple to reason about: an address, a couple of typed arguments, a host, and a port. No opaque magic.

### What's listening on the other end

To make sense of why an editor config suddenly has 700+ lines of OSC bindings, here is what's running alongside Neovim:

1. **[`TidalSetup`](https://github.com/khoparzi/TidalSetup)**: Years of accumulated SuperCollider and TidalCycles modules. `LiveCodeStart.scd` loads `BasicSuperDirt.scd` and `SCModules/OSCDefs.scd`, which listens on UDP port `57120` for runtime commands—swapping sample banks on the fly (`/loadBank` for `khoparzi`, `cyberbass`, `breaks`, `maschine`, etc.), toggling sidechaining between orbits, starting `s.record`, opening `s.scope` / `s.freqscope`, turning on Callum Gunn's [`StageMaster`](https://github.com/calumgunn/StageMaster), I have been meaning to integrate as part of my livecoding setup for a while. On the Haskell side, `init.hs` pulls in my aliases, sequence generators, muting helpers, and sets the `"GoBombastic!>"` prompt.
2. **The Visuals System**: Started as a 3-display Three.js spatial live visuals system for a couple of potential corporate gigs (alongside a C++/openFrameworks sibling that is now the primary dev target). The visual system listens for TidalCycles and control OSC on UDP port `3333` and maps sound events across Left (`-90°`), Center (`0°`), and Right (`+90°`) walls, complete with GLSL post-processing, Hydra coordinate transforms, 3D assets (mostly custom glbs, or objs), NDI / screen-capture terminal overlays, and genre based presets that do everything from bpm control to how many particles or point clouds are thrown on the screen. It's still under development, but I'm hoping to get the repo up in the public soon (anyone want to get me some gigs to test it out?).

### Mapping `<leader>a` and `<leader>u`

I split `osc.nvim` out of `sc.lua` into `lua/plugins/osc.lua`, backed by two dedicated Lua modules:

- **`lua/config/sc_osc.lua` under `<leader>a`** (Audio / SuperCollider on `127.0.0.1:57120`, retargetable via `:ScTarget`):
  - `<leader>aa` opens an interactive picker of all `OSCDefs.scd` endpoints if you forget a shortcut.
  - `<leader>ab` prompts for a sample bank name (`/loadBank`), `<leader>ax` frees one (`/freeBank`), `<leader>ai` dumps `~dirt.postSampleInfo`, `<leader>ar` / `<leader>aR` toggles recording, and `<leader>ac` / `<leader>aC` toggles sidechaining.
  - Later, I added `StageMaster`'s `/enableMastering`, `/disableMastering`, and `/masteringControls` endpoints so mastering controls stay one chord away.
- **`lua/config/universe_osc.lua` under `<leader>u`** (The visual system `/universe/*` on `127.0.0.1:3333`, retargetable via `:UniverseTarget`):
  - `<leader>uu` opens the full endpoint picker, while `<leader>u<Space>` and `<leader>ux` hit `/universe/blackout` for an instant blackout.
  - `<leader>ug1` through `<leader>ug7` step through genres ordered by BPM (`ambient` 70, `techno` 128, `idm` 135, `bass140` 140, `cyberpunk` 145, `footwork` 160, `dnb` 174).
  - `<leader>uf*` and `<leader>uh*` drive bloom, glitch, scanlines, chromatic aberration, color grading, scene layers, and Hydra coordinate passes (`mix`, `rotate`, `scale`, `pixelate`, `kaleid`, `repeat`, `scroll`, `modulate`).
  - `<leader>un*` controls NDI and terminal overlays, and `<leader>ut*` controls The visual system's live typography layers (`large` and `flood` text, sizes, opacity, and selective text post-processing).

For live text on the projection walls, typing nested leader chords is slower than just writing a sentence, so I added `:Flood`, `:Text`, and `:Large` commands so I can emulate Kindohm's famous flood alias with a some new design language (plus `:Flood!` / `:Text!` to hide the layer).

### `:Osc` for everything else

Inevitably you want to poke at an endpoint that doesn't have a keybinding yet—or talk to a completely different port like an experimental OSC server that connects to a Philips Hue bridge for lighting control. We also added `lua/config/osc_cmd.lua` with `:Osc` and `:OscTarget`.

It infers OSC argument types automatically (`i` for integers, `f` for floats when a decimal point is present, `s` for strings) and routes addresses by prefix unless you pass an explicit target or `host:port`:

- `/hue/*` routes to port `8080`
- `/universe/*` routes to `3333`
- known `OSCDefs.scd` addresses route to `57120`

So from Neovim's command line you can run `:Osc /universe/glitch 0.75` or `:Osc hue /hue/scene 2` without touching another tool. Having every endpoint explicitly declared in `sc_osc.lua` and `universe_osc.lua` also made reviewing changes straightforward—you can verify every OSC address and type signature before anything hits git, rather than guessing what a script is sending over UDP.

I'll leave the stories about how this setup behaves in front of an actual room and projector for a later post—for now, having the editor act as both instrument and control surface already changed how I rehearse.

---

In the final post, I'll look at the side branches—Strudel, LÖVE2D, and Rust—and what stuck once the dust settled: [part 4](/2026-12-15-strudel-love2d-rust-and-what-sticks-part-4/).
