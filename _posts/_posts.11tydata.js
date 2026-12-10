import path from "node:path";

const BUILD_TIMESTAMP = Date.now();

/**
 * Resolves the post's publish timestamp (in ms) from frontmatter or filename-derived page.date.
 */
function getPostTimestamp(data) {
  const rawDate = data.page?.date ?? data.date;
  if (rawDate instanceof Date) {
    return Number.isNaN(rawDate.getTime()) ? null : rawDate.getTime();
  }
  if (rawDate) {
    const parsed = new Date(rawDate);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.getTime();
    }
  }
  return null;
}

/**
 * Exclude drafts (`draft: true` or `published: false`) and future-dated posts
 * during production builds (`npm run build`), while keeping them visible in
 * `serve` / `watch` modes (`npm start`, `npm run dev`) for local preview.
 */
function shouldExcludeFromBuild(data) {
  const runMode = data.eleventy?.env?.runMode || process.env.ELEVENTY_RUN_MODE || "build";
  if (runMode !== "build") {
    return false;
  }

  if (data.draft === true || data.published === false) {
    return true;
  }

  const timestamp = getPostTimestamp(data);
  return timestamp !== null && timestamp > BUILD_TIMESTAMP;
}

export default {
  layout: "post.html",
  tags: ["post"],
  eleventyComputed: {
    eleventyExcludeFromCollections: (data) => {
      if (data.eleventyExcludeFromCollections === true) {
        return true;
      }
      return shouldExcludeFromBuild(data);
    },
    permalink: (data) => {
      if (data.permalink === false || shouldExcludeFromBuild(data)) {
        return false;
      }
      if (typeof data.permalink === "string" && data.permalink.length > 0) {
        return data.permalink;
      }
      const ext = path.extname(data.page.inputPath);
      const filename = path.basename(data.page.inputPath, ext);
      const normalized = filename.replace(/^(\d{4})-(\d{1,2})-(\d{1,2})-/, (_, y, m, d) => {
        return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}-`;
      });
      return `/${normalized}/index.html`;
    }
  }
};
