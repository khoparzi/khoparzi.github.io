---
layout: post
title: "Branching out: Strudel, LÖVE2D, Rust, and what actually sticks (nvimGemini, part 4)"
date: "2026-12-13 18:00:00 +0530"
draft: true
tags: [neovim, strudel, love2d, rust, livecoding]
---

In the old `~/.vimrc` days, every time I wanted to try a new language or plugin, it went straight into the one monolithic file, and usually stayed there long after I stopped using it.

With the new config, git branches became my sandbox. Whenever an experiment had the potential to fight the rest of the config (or relied on docs that were still half-baked), it stayed on its own branch until it earned a merge.

### Two takes on Strudel (`strudel` vs `local-strudel`)

Strudel—TidalCycles' JavaScript sibling in the browser—is a good example of why Neovim plugin documentation feels so fragmented right now: there isn't just one plugin, and the ecosystem moves faster than blog posts can keep up.

- On the `strudel` branch, I started with [`gruvw/strudel.nvim`](https://github.com/gruvw/strudel.nvim), which launches and syncs directly with a browser session (`:StrudelLaunch`, `:StrudelToggle`, `:StrudelStop`) and binds `<M-CR>` in `after/ftplugin/strudel.lua`.
- Two weeks later I branched `local-strudel` off `main` to try [`Goshujinsama/nvim-strudel`](https://github.com/Goshujinsama/nvim-strudel). It builds a local server (`cd server && npm install && npm run build`) and brings mini-notation LSP support, an inline pianoroll (At the moment I've bumped up `display_cycles = 4` and have manually added the `.str` filetype), and interactive music-theory helpers (`StrudelChords`, `StrudelScales`, `StrudelTheory`, `StrudelAnalyze`) right inside Neovim.

The nice part of having `AGENTS.md` and strict ftplugins in place is that switching branches didn't mean relearning how to evaluate code: `<M-CR>`, `<C-e>`, `\ss`, `\h`, `<C-h>`, `<M-h>`, and `<M-.>` work identically in `after/ftplugin/strudel.lua` as they do in Tidal.

### LÖVE2D and Lua tooling (`love2d.nvim`)

To keep Lua work (both this Neovim config itself and LÖVE2D sketches) comfortable, I've added [`S1M0N38/love2d.nvim`](https://github.com/S1M0N38/love2d.nvim) to the `lua` branch. It's a Lua wrapper around the `love` command-line interpreter, which seems like a great way to get started with LÖVE2D, [`folke/lazydev.nvim`](https://github.com/folke/lazydev.nvim) for `lua` and `lua_tools.nvim` for `lua` and `lua_ls` (with LuaJIT support with `vim` and `love` globals), `lua_ls`, and `stylua` formatting via [`conform.nvim`](https://github.com/nvim-lua/conform.nvim).

One tiny macOS annoyance solved cleanly: LÖVE on macOS usually sits at `/Applications/love.app/Contents/MacOS/love` without ever being linked into `$PATH`. Instead of making myself remember to symlink it on every machine, `lua/plugins/love2d.lua` checks `vim.fn.executable("love")` first and falls back to the `.app` bundle binary automatically. And following Rule 7, `\vt` / `\vr` run the project, `\vw` watches on save, and `\vk` kills it.

### Rust and WebAssembly on the `rust` branch

`mrcjkb/rustaceanvim` and `saecki/crates.nvim` live on the `rust` branch for now. This is a bit of a mess, but it's a start. I'm not sure how to fix it, but I'm sure I'll figure it out later. Keeping them separate made sense for two reasons:

1. `rustaceanvim` manages `rust-analyzer` itself and has no `setup()` function (it reads `vim.g.rustaceanvim`). If you accidentally register `rust_analyzer` in `nvim-lspconfig` or `mason-lspconfig` as well—a classic trap when reading outdated Neovim tutorials—you get duplicate server collisions.
2. I also wanted `rust`, `ron`, `toml`, and `wat` (WebAssembly text format) Treesitter parsers ready—though `wat` stays commented out by default until a given macOS box builds it cleanly.

Meanwhile, `tidal-events` and `tidal-vis` are sitting as parked checkpoints from testing `l00sed/tidal-events.nvim` alongside `MrReason/tidal.nvim`, while `main` keeps picking up small quality-of-life fixes: `<leader>rl` to reload config, and `nvim-surround` (completing the `tpope/vim-surround` muscle memory I carried over from the old `.vimrc`). Even `vim-repeat`—something I'd already tried wiring into both `LazyVim` and `AstroNvim` alongside `tidal-makros.nvim`—feels cleaner here when there isn't a distro framework sitting underneath it.

Testing variants as git branches inside one repo also beats my old habit of leaving half-baked distro configs scattered around every time a starter template didn't pan out.

### Where this leaves things

Compared to the 168-line Vimscript tangle I started from a month ago, the real win isn't any single plugin—it's finally having an editor setup where I know *where* things live and *why*. Global editing lives in `lua/config/`, plugins live in isolated files under `lua/plugins/`, every live-coding language owns its own `after/ftplugin/`, and branches keep experiments from wrecking `main`.

Testing out agentic development on a config I actually care about—with my hands firmly on every command permission and every commit diff—also gave me a much sharper picture of these tools than reading hype threads or manifesto posts ever could. After thirty years of coding, I'm still an AI skeptic, especially when it comes to what uncritical automation does to learning, craft, humanity, and creative practice. That's a conversation I can't avoid, and experimenting with some of the legwork in an editor config was a surprisingly honest way to map out both the shortcuts and the traps.

There are still two bigger pieces waiting for when I have the mindspace to write them properly: the full post-mortem on working with agentic models on the config (what worked, what broke, and why that tight leash mattered), and what happens when you take this setup out of the dotfiles repo and into live sets.

*(Series: [Part 1](/2026-12-10-nuking-my-vimrc-for-nvim-gemini-part-1/) · [Part 2](/2026-12-11-supercollider-tidalcycles-and-keybinding-hygiene-part-2/) · [Part 3](/2026-12-12-turning-neovim-into-an-av-stage-console-part-3/) · Part 4)*
