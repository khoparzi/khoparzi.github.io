---
layout: post
title: "Ditching a decade-old Jekyll setup (and testing agentic dev on myself)"
date: "2026-12-09 16:15:00 +0530"
tags: [webdev, eleventy, astro, jekyll, ai, design]
---

I started writing code thirty years ago in my teens, coming up through the web as a PHP developer in the 1990s before bouncing through JavaScript, WebGL, Web Audio, C++ and OpenFrameworks, GLSL shaders, TidalCycles, filmmaking, and sound design. Through all of those stack hops, I somehow managed to keep Ruby at arm's length, with one glaring exception: this website.

For the better part of ten to twelve years, this site has been running on Jekyll, sitting on top of an old fork of Dean Attali's Beautiful Jekyll theme. It was pinned to an ancient `github-pages` gem, Bootstrap 3, jQuery 1.11, Google Fonts, and a drawer full of vendor scripts I never opened. As long as I could drop a Markdown file in, update a CSV of upcoming gigs, and push to GitHub, I left the engine alone.

Until it started fighting back.

### The failed `daattali` sync on `master`

Earlier this year, on March 19, I finally tried to do the sensible thing and pull in upstream updates from the `daattali` repository rather than rebuilding from scratch. What followed was a textbook reminder of why you don't casually merge nearly a decade of upstream theme drift into a customized personal site.

Almost a hundred files shifted underneath me. Over the years, the upstream theme had reorganized all its assets, migrated to a Ruby gemspec, changed layout structures, and bolted on layers of third-party comment, search, and analytics scaffolding I had zero interest in. Meanwhile, my own content immediately started throwing errors against the newer tooling.

Within two hours of that merge on `main`, I was pushing frantic late-night patches just to get things coherent again:

- **Line-ending breakage**: CRLF endings in the gigs data and content files tripped up parsing.
- **Liquid syntax drift**: Loops using older filter pipe syntax like `limit` broke and had to be rewritten to match newer Liquid rules.
- **Ruby `Gemfile` rot**: Platform declarations for Windows compatibility threw errors and needed manual surgery.

The `master` branch stayed frozen where it was before the sync, and `main` was left holding a creaking Frankenstein of legacy Bootstrap 3 overrides and half-migrated upstream scaffolding. I had zero desire to spend my evenings learning Bundler debugging just to maintain a personal portfolio.

### Why use an AI agent (when you're an AI skeptic)?

Even though I've been following transformer and diffusion models closely since 2020, and have even performed live using real-time machine learning tools; I remain an AI skeptic. Most of the marketing around AI coding feels wildly divorced from how real software breaks over time.

At the same time, as someone who teaches creative coding and media arts and has spent three decades adapting to shifting tools, I didn't want my skepticism to just be vibes, and virtue signaling. I decided to use this website redesign as a hands-on testbed for agentic development. No toy todo-app demos: an actual production site with a decade of messy posts, embeds, media assets, and livecoding tools, to see firsthand where these models help and where they fall apart.

### Starting clean with `AGENTS.md` and a two-branch bake-off

Branching `redesign` straight off the untouched `master` branch, the first thing I had the agent write wasn't HTML or CSS, it was `AGENTS.md`. If you let an LLM loose on a codebase without hard guardrails, it will cheerfully install Tailwind, pull in Google Fonts, rewrite your prose, and commit half-broken guesses before you finish reading the diff.

So the rules went in up front:

- **Visual direction**: High-contrast modernist grid, sharp zero-radius geometry, 1px borders, and color tokens drawn from the MIT Brand Guidelines (MIT Red, Bright Red, Silver Gray, pure black and white, plus a dark mode palette).
- **Zero external font CDNs**: No Google Fonts, no Adobe Fonts—strictly system neo-grotesque and system monospace stacks.
- **Dependency minimalism and Vanilla JS**: No React, no Vue, no Tailwind, no Bootstrap, no jQuery. Plain CSS and vanilla JavaScript only.
- **Isolated creative coding**: Heavy libraries like Hydra and Strudel must never end up in the global site bundle. They only load on demand on pages that explicitly opt in.
- **Short leash**: Every plan, diff and tool permisson gets reviewed by hand first; no `git commit` or push without explicit approval.

Instead of asking the agent to pick a framework for me, and trusting its opinion since I had many more, I had it build two parallel prototypes off the `redesign` branch: `redesign-11ty` using Eleventy v3, and `redesign-astro` using Astro v5.

### Eleventy vs. Astro (and why Eleventy won)

On paper, both prototypes hit the brief. Neither shipped a client UI framework, both preserved a decade of Markdown posts and date-prefixed permalinks, and both kept external fonts out.

Astro v5 (`redesign-astro`) had a nice component syntax, Zod-validated content collections, and built all 39 pages in roughly 1.1 seconds with a single package dependency. Because it doesn't speak Liquid natively, the agent wrote a compile-time remark AST plugin to translate all my old Jekyll embed tags into HTML.

Eleventy v3 (`redesign-11ty`) came in with two packages (Eleventy and a compile-time syntax highlighter), built the whole site in **0.24 seconds**, and handled my existing Liquid embed tags natively without needing an AST translation layer. Writing a tiny zero-dependency CSV parser gave me the exact same Upcoming vs. Past gigs table as Astro, and a GitHub Actions workflow meant I could finally edit Markdown from anywhere and let GitHub build and deploy automatically.

When I compared living with both branches day to day, Eleventy felt like the honest successor to what Jekyll used to be before Ruby tooling got in its own way: fast, transparent, zero magic caching, and close to the metal. So on the evening of November 7, `redesign-11ty` merged into `main`, and every last trace of Jekyll, Bootstrap 3, and jQuery was finally deleted.

### Where agentic development actually helped

Used tightly, the agent was genuinely great at the kind of tedious structural translation that usually makes me procrastinate on personal site maintenance for years:

- **Turning a spec into working scaffolding fast**: Going from `AGENTS.md` to a full CSS token system, light/dark theme toggle with zero flash of unstyled content, responsive nav, and clean layouts took an afternoon instead of a weekend of CSS wrestling.
- **Porting legacy quirks without losing old URLs**: Keeping a decade's worth of old permalinks, YouTube/Vimeo/Instagram embeds, and CSV-driven gigs intact across a complete engine swap is pure grunt work, and the agent chewed through it quickly.
- **Iterating on creative coding features**: Once `main` was live, adding on-demand embedded and fullscreen widgets for Hydra and Strudel and later adding Charlie Roberts' `screamer` and `marching` raymarching libraries as toggleable ambient backgrounds and inline editors on a feature branch—was surprisingly smooth, this is not live yet, but should be coming soon once I have some of my uncountable sketches organised in some way. Even small quality-of-life additions like an unlisted Marzipano 360 VR showcase page and a LAN-accessible `npm run dev` command for checking layouts on my phone came together cleanly.

### Where it fell apart (the pitfalls)

If you only look at terminal output and green build logs, agentic coding looks like magic. The moment you actually click around in a browser and read the diffs, the cracks show up immediately. Nearly every bug in the git history came from the model optimizing for "the build exited cleanly" instead of "the site actually works."

1. **Silent 404s behind a green build**: Right after the Eleventy prototype was declared "complete and tested," I clicked into my shader art section and hit 404s. Links still pointed to relative Markdown filenames, so the browser doubled up the URL path and the section itself had no index page. The build succeeded because broken internal links don't fail a static site compiler.
2. **Markdown parsers vs. embeds and curly quotes**: Across *both* branches, Instagram embeds broke in ways only a human opening the page would catch. On Eleventy, blank lines inside the embed partial caused `markdown-it` to drop out of raw HTML mode and inject stray paragraph tags inside the markup, while protocol-relative script URLs broke over plain HTTP on localhost. On Astro, it was even sneakier: the agent invented placeholder link text (`"View this sketch on Instagram"`) that stayed stuck in Astro's internal data-store cache across rebuilds, *and* smart-quote processing turned straight quotes inside legacy embed tags into typographic curly quotes. The agent's regex faithfully scooped those curly quotes into the permalink URL, which Instagram's embed script silently rejected.
3. **Route and asset collisions**: Keeping media files in a folder that shared a name with a page route broke static file serving once clean directory URLs were generated. Moving installation media under the main images hierarchy fixed it, and I had to explicitly write that rule back into `AGENTS.md` so the agent wouldn't reintroduce the collision later.
4. **CSS stacking contexts and stale voice**: When adding ambient WebGL backgrounds for Hydra, Screamer, and Marching.js, the floating "Pause Visuals" button initially got trapped inside a negative `z-index` wrapper and couldn't be clicked. Mobile hero buttons needed manual media-query adjustments, and a couple of weeks later I still had to go in by hand to fix my own homepage title and bio copy because generated "about me" prose almost always sounds slightly off.
5. **The GitHub Pages fork-detach trap**: Two days after merging the redesign, I finally detached the repository on GitHub from the upstream `daattali` fork so it stood on its own. Almost immediately, `khoparzi.com` started returning GitHub's 404 page; even though GitHub Actions kept showing green deployment runs. When a repository leaves a fork network on GitHub, Pages silently resets and disables itself in the repo settings. DNS was fine, the build was fine, and the agent helped diagnose the API state and add the missing Pages configuration step to the workflow—but it was a reminder that infrastructure state outside your repo will still blindside you.

### Where I stand after shipping it

As a testbed, the redesign worked. My website is lighter, faster, completely free of Ruby and Google Fonts, and built on a stack I can actually read top to bottom without holding my nose.

It also sharpened my skepticism in a useful way. Language models don't replace thirty years of knowing how HTTP, CSS stacking contexts, Markdown parsers, and git history behave when things go sideways. What they *do* offer is fast, disposable labor for scaffolding, translating between ecosystems, and testing architectural hypotheses side by side—provided you keep the spec tight, verify everything in a real browser, and never hand over the commit button.
