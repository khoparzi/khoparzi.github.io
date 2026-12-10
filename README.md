# Abhinay Khoparzi — Personal Website & Algorithmic Arts Portfolio

The personal website and algorithmic arts portfolio of **Abhinay Khoparzi** (Filmmaker, Musician, Creative Technologist, and Livecoder), hosted at [khoparzi.com](https://khoparzi.com) / [khoparzi.github.io](https://khoparzi.github.io).

## Design & Architecture

- **Brand Alignment**: Modernist, rational, high-contrast visual design principles adhering to the [MIT Brand Guidelines](https://brand.mit.edu).
- **Typography**: Zero Google / Adobe Font CDN dependencies. Powered entirely by system neo-grotesque font stacks (`-apple-system`, `BlinkMacSystemFont`, `"Segoe UI"`, `Roboto`, `Helvetica`, `Arial`) and monospace stacks for livecoding.
- **Engine**: [Eleventy (11ty)](https://www.11ty.dev/) v3.x generating fast, lean, static HTML.
- **Zero-Bloat Runtime**: Pure vanilla JavaScript (theme toggle, navigation, dynamic livecoding module loaders for Strudel and Hydra). Zero heavy client-side frameworks or CSS utility bloat.
- **Continuous Deployment**: Automated GitHub Actions workflow (`.github/workflows/deploy.yml`) builds and deploys to GitHub Pages on every push to `main`.

## Local Development

### Requirements
- [Node.js](https://nodejs.org/) (v18 or newer)
- npm

### Installation & Run

```bash
# Install dependencies
npm install

# Start local development server with hot reload
npm start

# Start network-accessible development server (prints LAN URLs for testing on other devices)
npm run dev

# Build production static site
npm run build
```

The site will be available at `http://localhost:8080` (and on your local network at the IPv4 URL(s) printed in the terminal when using `npm run dev`).

## Content Authoring

- **Posts**: Place markdown files in `_posts/` with standard frontmatter:
  ```yaml
  ---
  title: "Post Title"
  date: 2026-06-06
  description: "Brief summary of post"
  tags: ["livecoding", "algorave"]
  draft: false # Optional: set true (or published: false) to hide in production builds
  ---
  ```
  - **Drafts & Scheduled Posts**: Posts marked `draft: true` / `published: false` or with a future `date` are excluded from `npm run build` (and CI deployments), while remaining visible during local `npm start` / `npm run dev` sessions for layout and preview checks. Publishing a scheduled post on or after its `date` only requires a new push (or re-running the GitHub Actions workflow).
- **Gigs / Performances**: Update `_data/gigs.csv` (`date, name, location, link`). The table on `/gigs/` automatically renders upcoming performances in chronological order followed by past events in reverse chronological order.
