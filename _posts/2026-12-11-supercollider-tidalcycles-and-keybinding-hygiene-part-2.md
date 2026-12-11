---
layout: post
title: "SuperCollider, TidalCycles, and stopping my keymaps from fighting each other (nvim, part 2)"
date: "2026-12-11 18:00:00 +0530"
tags: [neovim, supercollider, tidalcycles, livecoding, lua]
---

Once the base Neovim setup and macOS modifier keys were behaving ([part 1](/2026-12-10-nuking-my-vimrc-for-nvim-gemini-part-1/)), the real test was getting SuperCollider and TidalCycles running cleanly in the same editor.

In my old `~/.vimrc`, keymaps for both lived side by side in global scope—one `au Filetype supercollider` block fighting `noremap <M-CR>` and `inoreabbr` hacks. This time around, every live-coding language gets its own `after/ftplugin/<filetype>.lua` with `buffer = 0`, so SuperCollider shortcuts never leak into Tidal buffers and vice versa.

At least, that was the theory. This is also the part of the build where Neovim's fragmented plugin documentation—and my skepticism about letting AI agents write config unverified—collided head-on.

### SuperCollider, `scnvim`, and why you read the diff

I have gone back deep on SuperCollider since I bought a [Monome Norns](https://monome.org/norns) and a eurorack version of the [Bela Pepper](https://github.com/BelaPlatform/bela-pepper/wiki) last year, and wanted to start there for this new setup. I moved from [`supercollider/scvim`](http://github.com/supercollider/scvim/) to [`davidgranstrom/scnvim`](http://github.com/davidgranstrom/scnvim) as I had heard great things from the community and been eyeing the scnvim workflow in so many streams on EulerRoom for years. I had also read this insightful article by Mads Kjeldgaard during the pandemic about [using NeoVim as a SC IDE](https://madskjeldgaard.dk/old-blog/neovim-as-sc-ide/), he had configured his setup with [`telescope-scdoc.nvim`](https://github.com/davidgranstrom/telescope-scdoc.nvim), a SuperCollider documentation picker that integrates well with Telescope, Mad's mentions "SCNvim is it’s ability to automatically generate code snippets. SCNvim itself supports a range of snippet engines, but these days I prefer to use LuaSnip". I am yet to properly set up [`LuaSnip`](https://github.com/L3MON4D3/LuaSnip) but it seems like a good idea to have a separate plug that I can use to manage snippets for other languages. Mad's also has an interesting plugin in [`madskjeldgaard/sc-scratchpad.nvim`](https://github.com/madskjeldgaard/sc-scratchpad.nvim) (`<leader>so` for a floating throwaway buffer) because I always end with so many example sketches during a study session. The article really is an excellent read and I'm yet to implement all of it, specially [tree-sitter grammar for SuperCollider](https://github.com/madskjeldgaard/tree-sitter-supercollider) and using [`lualine`](https://github.com/nvim-lualine/lualine.nvim) for setting up an informative status line (while livecoding around with this setup for the past few days I'm already craving all the under the hood information that SuperCollider throws up). While scanning through David's repos on GitHub I also chanced upon [`davidgranstrom/oblique-strategies.nvim`](https://github.com/davidgranstrom/oblique-strategies.nvim) (`<leader>os` when you hit a wall mid-patch), it is a card-based method for promoting creativity jointly created by musician/artist Brian Eno and multimedia artist Peter Schmidt, both of whom I am a huge fan of.

In my abandoned 2022–2024 `packer.nvim` SuperCollider config, `<leader>sk` was mapped to `sclang.recompile` and `<M-CR>` toggled the post window in Insert mode—pure copy-paste chaos. Getting `scnvim` wired up cleanly *this* time took several rounds of manual debugging and diff-reading:

1. **Two sources of truth**: We initially mirrored keymaps inside `scnvim.setup()` in `lua/plugins/sc.lua` and in `after/ftplugin/supercollider.lua`. Because `scnvim` loaded after the ftplugin, its defaults silently overwrote `<leader>sb` with `sclang.start`. Every time I tried to boot the audio synthesis server (`s.boot`), Neovim just told me `"sclang already started"`. The fix was clearing `keymaps = {}` inside `scnvim.setup()` so `after/ftplugin/supercollider.lua` is the single source of truth.
2. **Phantom APIs**: Niche opensource audio tools and workflows don't have massive training-set consensus or neat official guides, so when documentation is sparse, an LLM will happily invent plausible-sounding APIs (`scnvim.map.sclang.start` as a nested table instead of a helper function, a non-existent `help` module inside `scnvim.map`, or phantom commands like `:SCNvimPost` and `:SCNvimDoc`). Catching those before committing is why `AGENTS.md` eventually grew an entire *Verified Plugin APIs & Anti-Hallucination Guardrails* section (again, saving the full AI workflow post-mortem for later). Toggling the post window is `require("scnvim.postwin").toggle()`, and fuzzy-searching docs goes through `telescope-scdoc`.
3. **Missing `docmap.json` and `pandoc`**: `:Telescope scdoc` expects `<SCDoc.helpTargetDir>/docmap.json`, which isn't generated until `sclang` runs `SCNvimDoc.indexAllDocuments(true)`. So `<leader>sd` now checks for `docmap.json`, indexes it on the fly if missing, and leaves `documentation.cmd` as `nil` unless `pandoc` is actually installed (instead of breaking on macOS `open`), letting `scnvim` fall back to SuperCollider's built-in `HelpBrowser`.
4. **Panic stop**: `Cmd+.` (`<D-.>`) is ingrained SuperCollider IDE muscle memory, so I mapped `sclang.hard_stop()` to `<D-.>`, `<F12>`, `<leader>s.`, and `<leader>sh` across modes in case a terminal intercepts `Cmd+.`.

### The `\..t` and `\..k` lifecycle rule

Halfway through wiring up SuperCollider, TidalCycles, I noticed my start/stop shortcuts had already started drifting into old habits: `\st` and `\sk` for SuperCollider, `\tb` and `\tq` for Tidal. If you're switching languages mid-session, remembering whether `q` or `k` kills the interpreter is pointless friction.

Time for a rule in `AGENTS.md`:

- **Turn on / Start**: `\<prefix>t` (plus `<leader>` / `<localleader>` equivalents—e.g. `\sb` for `sclang`, and `\tb` for Tidal).
- **Kill / Stop**: `\<prefix>k` (`\sk` for `sclang`, `\tk` for Tidal while keeping `\tq` as an alias).

One small rule, huge difference in muscle memory—and it gives both future-me and any agent editing the repo one unambiguous convention to follow.

### TidalCycles: from `grddavies` to `MrReason` (and fighting GHCi `-v0`)

I initially started my tidalcycles setup [`grddavies/tidal.nvim`](https://github.com/grddavies/tidal.nvim), recreating all the `vim-tidal` per-orbit controls I extensively use to deliver a drop or cutoff a runaway pattern in a panicked state during a live set. Along the way, I also untangled a few traps that had quietly broken my earlier [LazyVim](http://lazyvim.org/) setup specially while trying to get fancy pattern visualisation from the famous Mr Reason's [`thgrund/tidal.nvim`](https://github.com/thgrund/tidal.nvim) (that I spotted on Alexandra Cardenas' performance in Delhi last year) while it still lived on GitHub and [`l00sed/tidal-events.nvim`](http://github.com/l00sed/tidal-events.nvim)'s ghostty shader driven visualisations on [AstroNvim](http://astronvim.com/) attempts; things like `nvim_get_runtime_file` silently returning `nil` when passed an absolute path to my SuperCollider startup file outside Neovim's `runtimepath`, upstream plugin specs trying to force-install the `supercollider` Treesitter parser in `ensure_installed`, or default mappings like `<leader><Esc>` and `<leader>d` clashing with distro keymaps until you end up commenting the whole block out.

On `main`, the controls are explicit and buffer-local:

- `<M-CR>` and `<C-e>` for block eval, `<S-CR>` and `<C-CR>` for line eval.
- `\s1`..`\s9` (`:TidalPlay`) searching forward from the cursor with wrap-around for the next non-comment `d[num]` declaration (ignoring `--` comments, `{- -}` blocks, and strings like `sound "d1"`) and evaluating that block.
- `\1`..`\9` and `<C-1>`..`<C-9>` (`:TidalSilence`) to silence individual orbits, plus `\h`, `<C-h>`, `<M-.>`, and Insert-mode `<M-h>` for global `hush`. (Restricting `<M-h>` strictly to Insert mode in `.tidal` buffers fixed a collision where it had shadowed Normal-mode `<M-h>` window resizing!)
- I've also done a rudimentary config of [`cmp-tidal`](https://github.com/unqool/cmp-tidal) to scan `superdirt`, and at least of my most used sample folders.

I spun up a `tidal-mrreason` branch to give a fresh try to [`MrReason/tidal.nvim`](http://codeberg.org/MrReason/tidal.nvim) from it's new home on Codeberg for its mini-notation event highlighting, and ran straight into Haskell environment and GHCi pipe-mode quirks, which eventually turned into some of the gnarliest Lua in the repo before I merged `tidal-mrreason` back into `main`:

- **Isolating Tidal `1.9.5` vs `1.10.1`**: Event highlighting needs Tidal `1.10+`, while a lot of my older compositions and a lot of [TidalSetup](https://github.com/khoparzi/TidalSetup) still lives on `1.9.5`. Instead of juggling global GHC environments, `lua/plugins/tidal.lua` defines profiles for `default`, `1.9.5`, and `1.10`, passing `-package-env -` and explicit `-package` / `-hide-package` flags to `ghci`, switchable on the fly via `:TidalUse195` (`<leader>tv1`), `:TidalUse110` (`<leader>tv2`), and `:TidalVersion` (`<leader>tvs`).
- **Missing `hoogle` & `:script` blocks**: `cmp-tidal` blew up on every `TextChangedI` keystroke if `hoogle` wasn't on `$PATH`, so I guarded it, and patched `PlayState.launchStdOut` to avoid wrapping `:script` directives inside multi-line `:{ ... :}` blocks (which broke Tidal 1.10.1 event highlighting).
- **The silent `-v0` prompt mystery (`c872b95`, `3e624e3`)**: `MrReason/tidal.nvim` runs `ghci` in pipe mode with `-v0` so `playstate.lua`'s `_START`/`_END` event-highlighting markers aren't mangled by GHCi prompts. Useful, except `-v0` also suppresses GHCi's startup banner, and `tidal_post` hardcoded `"tidal> "` as the echo prefix. I had no way to verify which `BootTidal*.hs` profile actually loaded, and my custom `:set prompt "GoBombastic!>"` buried inside my `TidalSetup` `init.hs` disappeared. The fix was writing `resolve_boot_prompt()` to recursively follow `:script` includes from the active boot file, echo the real prompt in `tidal_post`, and print the active profile and boot path on `:TidalLaunch`.
- **Booting SuperCollider from `.tidal` buffers**: Finally, `:TidalBootSC` (`<leader>sb` / `\sb` in `.tidal` buffers) launches `scnvim` and waits for `Welcome to SuperCollider` in the post output before loading my `TidalSetup` startup script (`LiveCodeStart.scd`)—so there's no startup race condition, and no keymap collision with `.scd` buffers.

---

With both SuperCollider and TidalCycles talking cleanly inside Neovim, the next logical thing was letting Neovim talk to the rest of the room over OSC. That's [part 3](/2026-12-09-turning-neovim-into-an-av-stage-console-part-3/).
