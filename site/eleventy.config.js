// Chillout Prod — static site build (Eleventy). Content lives in src/_data and src/content
// and is edited through the CMS at /admin/. Output goes to _site/.
import { HtmlBasePlugin } from "@11ty/eleventy";
import markdownIt from "markdown-it";

const PATH_PREFIX = process.env.PATH_PREFIX || "/";
const md = markdownIt({ html: true, linkify: true, typographer: true });

// Turn a link typed in the CMS into a site URL ("#brief" -> "/#brief", "/blog/" stays).
function link(value) {
  if (!value) return "";
  const v = String(value).trim();
  if (v.startsWith("#")) return "/" + v;
  return v;
}
// Prefix a site-absolute path with the deploy path (for URLs used inside JSON / JS).
function asset(value) {
  if (!value) return "";
  const v = String(value);
  if (!v.startsWith("/") || v.startsWith("//")) return v;
  return PATH_PREFIX.replace(/\/$/, "") + v;
}
const isDraft = item => item.data.draft === true;
const byOrder = (a, b) => (a.data.order ?? 999) - (b.data.order ?? 999) || a.data.title.localeCompare(b.data.title);

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets", "src/media": "media", "src/admin": "admin" });
  eleventyConfig.addWatchTarget("src/assets/");

  // Drafts never get built.
  eleventyConfig.addPreprocessor("drafts", "*", (data) => {
    if (data.draft === true) return false;
  });

  eleventyConfig.addFilter("md", (value) => (value ? md.render(String(value)) : ""));
  eleventyConfig.addFilter("mdInline", (value) => (value ? md.renderInline(String(value)) : ""));
  eleventyConfig.addFilter("link", link);
  eleventyConfig.addFilter("asset", asset);
  eleventyConfig.addFilter("isExternal", (v) => /^(https?:)?\/\//.test(String(v || "")) );
  eleventyConfig.addFilter("year", () => String(new Date().getFullYear()));
  eleventyConfig.addFilter("pad2", (n) => String(n).padStart(2, "0"));
  eleventyConfig.addFilter("readableDate", (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }));
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("limit", (arr, n) => (Array.isArray(arr) ? (n ? arr.slice(0, n) : arr) : []));
  eleventyConfig.addFilter("where", (arr, key, value) => (arr || []).filter((i) => (i.data ? i.data[key] : i[key]) === value));
  eleventyConfig.addFilter("findBy", (arr, key, value) => (arr || []).find((i) => (i.data ? i.data[key] : i[key]) === value));
  eleventyConfig.addFilter("excludeUrl", (arr, url) => (arr || []).filter((i) => i.url !== url));
  eleventyConfig.addFilter("json", (value) => JSON.stringify(value ?? null).split("<").join("\\" + "u003c"));
  eleventyConfig.addFilter("videoId", (url) => {
    // returns a YouTube id when possible (for thumbnails)
    try {
      const u = new URL(url);
      if (u.hostname === "youtu.be") return u.pathname.slice(1);
      if (u.hostname.includes("youtube")) return u.searchParams.get("v") || u.pathname.split("/").filter(Boolean)[1] || "";
    } catch {}
    return "";
  });

  // Data handed to the browser script (menus, reel, services cards, brief, contact).
  eleventyConfig.addFilter("siteData", (collections, data) => {
    const services = (collections.services || []).map((s) => ({
      id: s.data.slug || s.fileSlug,
      title: s.data.title,
      description: s.data.description || "",
      deliverables: s.data.deliverables || [],
      turnaround: s.data.turnaround || "",
      format: s.data.format || "",
      image: asset(s.data.image || ""),
      video: s.data.video || "",
      cat: s.data.category,
      art: s.data.art || s.data.slug || s.fileSlug,
      reel: s.data.in_reel !== false,
      url: s.data.detail_page ? asset(s.url) : "",
    }));
    const menus = (data.menus.groups || []).map((g) => ({
      id: g.id, name: g.name,
      items: (g.items || []).map((i) => ({ ...i, image: asset(i.image || ""), link: i.link ? asset(link(i.link)) : "" })),
    }));
    const nav = (data.navigation.items || []).map((i) => ({
      ...i,
      link: i.link ? asset(link(i.link)) : "",
      children: (i.children || []).map((c) => ({ ...c, link: asset(link(c.link)), image: asset(c.image || "") })),
    }));
    const st = data.settings;
    return {
      base: PATH_PREFIX,
      categories: data.categories.categories,
      services, menus, nav,
      contact: st.contact,
      cta: { ...st.header_cta, link: asset(link(st.header_cta?.link)) },
      footer: { zones: st.footer.zones, hours: st.footer.working_hours },
    };
  });

  // ----- Collections -----
  const sortedServices = (api, categories) => {
    const catOrder = (id) => {
      const i = categories.findIndex((c) => c.id === id);
      return i < 0 ? 999 : i;
    };
    return api.getFilteredByGlob("src/content/services/*.md").filter((s) => !isDraft(s))
      .sort((a, b) => catOrder(a.data.category) - catOrder(b.data.category) || byOrder(a, b));
  };
  eleventyConfig.addCollection("services", (api) => {
    const cats = api.getAll()[0]?.data?.categories?.categories || [];
    return sortedServices(api, cats);
  });
  eleventyConfig.addCollection("work", (api) =>
    api.getFilteredByGlob("src/content/work/*.md").filter((s) => !isDraft(s))
      .sort((a, b) => byOrder(a, b) || b.date - a.date));
  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/content/blog/*.md").filter((s) => !isDraft(s)).sort((a, b) => b.date - a.date));
  eleventyConfig.addCollection("pages", (api) =>
    api.getFilteredByGlob("src/content/pages/*.md").filter((s) => !isDraft(s)).sort(byOrder));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md", "html"],
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
    pathPrefix: PATH_PREFIX,
  };
}
