// Folder defaults: layout + public URL (drafts and items without a page get no URL).
const slugOf = (d) => String(d.slug || d.page.fileSlug).replace(/^\/+|\/+$/g, "");
export default {
  layout: "layouts/post.njk",
  eleventyComputed: {
    permalink: (d) => (d.draft === true ? false : `/blog/${slugOf(d)}/`),
  },
};
