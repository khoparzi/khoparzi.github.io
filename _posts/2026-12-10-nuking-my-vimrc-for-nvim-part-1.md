---
layout: post
title: "Nuking an eight-year-old vimrc (nvim, part 1)"
date: "2026-12-10 13:00:00 +0530"
tags: [neovim, vim, macos, livecoding, dotfiles]
---

As is usual for many others, my coding and writing stack and workflows have changed as needs and skills evolved. All the way from BASIC on DOS, Notepad on Windows in the 90s to webdev on Sublime Text in the 2000s, cowboy coding via ssh on stock vim on a co-hosted server and poking around with Atom and VSCode with all kinds of Electron laden jitteryness, supplanted by BBEdit or TextEdit for small quick edits of various config files when I moved to MacOS in 2007. For the last eight or so of those years I've been also been running variations of a hacked-together `~/.vimrc` mostly for my livecoding practice (specially on my old mid 2015 machine) but also for one off edits in the terminal. It worked, mostly because muscle memory can adapt to an impressive amount of duct tape, until one day you open the file and realise you are staring at a museum of abandoned `vim-plug` experiments and terminal workarounds you no longer trust specially while going on stage in front of an audience.

Mine had [`NERDTree`](https://github.com/preservim/nerdtree), [`ctrlp.vim`](https://github.com/ctrlpvim/ctrlp.vim), [`syntastic`](https://github.com/vim-syntastic/syntastic), [`vim-airline`](https://github.com/vim-airline/vim-airline), [`Goyo`](https://github.com/junegunn/goyo.vim) + [`limelight`](https://github.com/junegunn/limelight.vim), [`rainbow_parentheses`](https://github.com/kien/rainbow_parentheses.vim), [`nerdcommenter`](https://github.com/preservim/nerdcommenter), half a dozen commented-out [`tpope`](https://github.com/tpope) plugins, [`vim-tidal`](https://github.com/tidalcycles/vim-tidal) talking to `tmux`, and [`supercollider/scvim`](https://github.com/supercollider/scvim). Somewhere in the middle of it sat:

```vim
set <a-cr>=^[^M
noremap <M-CR> :TidalParagraphSend
```

Yes, that's a raw escape sequence hack followed by a mapping that didn't even have a trailing `<CR>`. Below it were commented-out macOS Unicode characters (`˚` and `˝`) from the days when Option+j and Option+k typed diacritics instead of sending Meta, and at the very bottom, eighteen `inoreabbr` lines hardcoding drum-and-bass pattern templates from Mauro's [Tidal Drum Patterns](https://github.com/lvm/tidal-drum-patterns) (`dnb1_bd` through `dnb5_oh`) straight into my Tidal filetype hook.

It was, as the repo README politely puts it, a config that really got out of hand.

I had actually been trying to move to [Neovim](http://neovim.io) for a few years, and kept bouncing off it. Not because Lua is hard, and not out of nostalgia for Vimscript, but because the documentation—both for Neovim core as its APIs keep shifting and across its plugin ecosystem—is wildly fragmented. Every blog post, wiki page, and plugin README seems to describe a slightly different version of how you're supposed to wire LSP, Treesitter, or lazy-loading together.

Looking back at my earlier attempts before writing this, there was a whole graveyard of false starts:

- **A hand-rolled `packer.nvim` attempt (going back to December 2022)**: A minimal `packer.nvim` setup with Primeagen-style remaps, `vim-tidal`, `scnvim`, and `conjure` where the SuperCollider file had turned into a copy-paste Frankenstein—deprecated `vim.g.scnvim_*` globals (including a literal `/home/mads/...` comment copied from Mads Kjeldgaard's Linux blog post, I'll talk about this later) pasted right above `scnvim.setup()`.
- **The premade distro tour (`[kickstart.nvim](http://kickstart.org/)`, [`LazyVim`](http://lazyvim.org/), and [`AstroNvim`](http://astronvim.com/))**: `kickstart.nvim` never even made it past the empty custom-plugins template, while `LazyVim` and `AstroNvim` felt great for about twenty minutes until I tried to wire live-coding workflows into them, at which point you spend your night fighting `astrocore` abstractions, `if true then return {} end` boilerplate, and distro keymaps colliding with `<M-CR>` or `<leader>` chords instead of actually making music.

In mid-November 2026 I finally stopped trying to retrofit someone else's starter kit, burned the whole approach down, and started clean as plain `lazy.nvim` with flat files I actually own. Even though I've been following transformer and diffusion models closely since 2020, I've stayed firmly an AI skeptic. As I mentioned in the previous post, I'm supposed to be teaching a media arts course starting next wekk, and the past year of teaching made one thing impossible to ignore: I can't keep dodging the AI in the room—its impact on learning, software development, humanity, and the arts. Rather than lecturing from the sidelines, I decided to use this Neovim rebuild as a real-world testbed for agentic development to see first-hand where these models actually help and where they fall apart. I also have been intending move my algorithmic arts teaching to Lua, or more specifically the [LÖVE2D](http://love2d.org/) game engine because Processing foundation is now connected to Anthropic and I don't feel great about getting everyone onboard with P5.js unless I am required to. This seems like a great opportunity to do both (ironic ha :p)

I want to save the full post-mortem on that agentic experiment for a dedicated post once I have the mindspace for it. For now, these four parts are the lab notes from the git history, with the caveats of keeping an LLM on a very short leash.

### Writing `AGENTS.md` before writing Lua (and keeping a short leash)

Before creating `init.lua` or installing `lazy.nvim`, the very first commit in the repo was `AGENTS.md`. After three decades of writing software, if I'm going to let an AI coding assistant touch my daily driver editor, it doesn't get free rein—not in the shell, and not in git. Every command execution gets approved by hand, every diff gets reviewed manually before a single `git commit`, and `AGENTS.md` laid out the ground rules up front:

- **macOS ergonomics without OS gymnastics**: `Option+Enter` (`<M-CR>`), `Shift+Enter` (`<S-CR>`), and `Ctrl+Enter` (`<C-CR>`) need to work out of the box in both Normal and Insert mode, and `clipboard = "unnamedplus"` needs to talk directly to `pbcopy`/`pbpaste`.
- **Strict filetype isolation**: Live-coding eval shortcuts never go in global `keymaps.lua`. Everything specific to SuperCollider, TidalCycles, Strudel, or Rust lives in `after/ftplugin/<filetype>.lua` with buffer-local mappings.
- **Zero unsolicited AI noise during a set**: I wired up [`milanglacier/minuet-ai.nvim`](https://github.com/milanglacier/minuet-ai.nvim) (supporting Google Gemini and local Ollama FIM via `http://localhost:11434/v1/completions`), *specifically* with `virtualtext.auto_trigger_ft = {}`. If I want a suggestion, I ask for it manually with `<M-y>`. The last thing anyone needs while live-coding—or while trying to actually think through code—is an autocomplete ghost yelling over their shoulder. This part is still evolving and I'll probably do a post about my current local LLM setup (most recently on Qwen4 running on my Mac Studio).

Three days later, the core structure landed: [`lazy.nvim`](https://github.com/folke/lazy.nvim), [`gruvbox.nvim`](https://github.com/ellisonleao/gruvbox.nvim) (as suggested by Mad's article, but it's been toggling between transparent mode and opaque depending on what I 'm doing with it), [`telescope.nvim`](https://github.com/nvim-telescope/telescope.nvim), [`Comment.nvim`](https://github.com/numToStr/Comment.nvim), [`vim-repeat`](https://github.com/tpope/vim-repeat), [`vim-fugitive`](https://github.com/tpope/vim-fugitive), [`gitsigns.nvim`](https://github.com/lewis6991/gitsigns.nvim), [`nvim-cmp`](https://github.com/hrsh7th/nvim-cmp) + [`LuaSnip`](https://github.com/L3MON4D3/LuaSnip), and Neovim 0.11's native `vim.lsp.config` / `vim.lsp.enable` instead of the deprecated `lspconfig.setup()` pattern.

And then reality immediately started poking holes in it.

### The macOS keyboard & Mission Control tax

If you live-code on macOS in a terminal, half your battle is just convincing the OS and the terminal emulator to hand Neovim the keys you actually pressed.

Modern terminals like **[Ghostty](https://ghostty.org)**, **[Kitty](https://sw.kovidgoyal.net/kitty/)**, and **[Cmux](https://cmux.com)** implement the Kitty keyboard protocol (CSI u), which passes `<M-CR>`, `<S-CR>`, and `<C-CR>` cleanly. If you're in [iTerm2](https://iterm2.com) or Terminal.app, you still have to flip the Option-as-Esc+/Meta switch. I also use the `keybind = cmd+u=toggle_background_opacity` in my Ghostty config to switch between transparent and opaque mode with a `Command + u` shortcut. You do have to set `background-opacity` to a number lesser than 1 (man, this feels like PHP in the 90s again with inconsistently named functions and ini options)

Even then, two subtle bugs bit me almost immediately:

1. **The `ttimeoutlen = 0` Option-chord bug**: Setting `ttimeoutlen = 0` gives you instant `<Esc>`, which feels great—until a terminal sends Option chords like `<M-y>` (for Minuet AI) as an escape sequence (`^[ + y`) instead of CSI u. With `ttimeoutlen = 0`, Neovim swallows `^[` as a literal `<Esc>` before the `y` arrives, drops you back to Normal mode, and ignores your chord. Bumping `ttimeoutlen` to `50` fixed escape-chord assembly with no perceptible lag.
2. **Mission Control eating `Ctrl+Arrow` (`8c1977e`)**: macOS reserves `Ctrl+Left/Right/Up/Down` globally for Spaces and Mission Control, so Neovim never sees them unless you dig into System Settings and uncheck everything. Meanwhile, I keep `Shift+Arrow` completely unmapped in Normal mode to preserve old-school Visual word-skipping muscle memory. The clean compromise was keeping `<C-h/j/k/l>` for split navigation, mapping `<M-h/j/k/l>` (Option + `hjkl`) to resize splits, and registering a mnemonic `<leader>w` group in `which-key.nvim` as a terminal-proof fallback.

### The 300ms `<Space>s` trap

This one was infuriating until I caught why it was happening.

With `<Space>` as `<leader>`, I initially had `timeoutlen = 300`. If I hesitated for even a third of a second between hitting `<Space>` and pressing `s` (say, `<leader>st` to start SuperCollider, or `<leader>sb` to boot the audio server), Vim's `timeoutlen` expired. So Vim saw a bare `s` in Normal mode—the **substitute** command—which immediately deleted the character under my cursor, threw me into Insert mode, and typed `t` or `b` straight into my code.

Great way to quietly corrupt a SynthDef mid-session.

The fix was straightforward once I saw it:

- Bump `opt.timeoutlen = 1000` (while keeping `ttimeoutlen = 50`).
- Map standalone `<Space>` to `<Nop>` in Normal and Visual modes so stray presses don't advance the cursor.
- Add `folke/which-key.nvim` with a `200ms` delay so pausing after `<Space>` gives you a quiet reminder popup instead of sabotaging your buffer.

### Neovim 0.12 breaking Treesitter on day two

The day after the initial build, opening a plain Markdown file from my website exploded with:

```text
vim/treesitter.lua:197: attempt to call method 'range' (a nil value)
```

Neovim 0.12 changed tree-sitter query directive captures from a single `TSNode` to a list of nodes, which broke `nvim-treesitter`'s frozen `master` branch. At the same time, pinning blindly to `main` would break older Neovim 0.11 installs, and `main` expects `tree-sitter-cli` plus native `vim.treesitter.start()`.

It's a pretty neat illustration of why fragmented Neovim docs trip up both humans and language models alike. So `lua/plugins/treesitter.lua` now checks `vim.fn.has("nvim-0.12") == 1` at startup and picks the branch dynamically (`main` with `lazy = false` on 0.12+, `master` with `nvim-treesitter.configs` on 0.11), while keeping `auto_install = false` on macOS so parallel parser builds don't trip over `tree-sitter-*-tmp` directory locks.

---

With the base editor, macOS keys, and Treesitter finally behaving, the real work was getting SuperCollider and TidalCycles into the same editor without their keymaps—or hallucinated plugin APIs—fighting each other. That's [part 2](/2026-12-09-supercollider-tidalcycles-and-keybinding-hygiene-part-2/).
