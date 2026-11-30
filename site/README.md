# Chillout Prod website

The public site at **https://bassemhachani.github.io/chilloutprod/**, built with [Eleventy](https://www.11ty.dev/) and edited with [Decap CMS](https://decapcms.org/).

## Editing content

Open **https://bassemhachani.github.io/chilloutprod/admin/** and sign in with GitHub.
Every save is a commit to `main`; GitHub Actions rebuilds and republishes the site in about a minute.

| In the admin | What it controls | File(s) |
|---|---|---|
| Site & homepage → Site settings | Titles, SEO, logo text, header button, contact details, footer, analytics code | `src/_data/settings.json` |
| Site & homepage → Homepage | Every homepage section, in order (add / remove / reorder) | `src/_data/home.json` |
| Site & homepage → Main menu | Header and mobile menu | `src/_data/navigation.json` |
| Site & homepage → Service categories | Category names and order | `src/_data/categories.json` |
| Site & homepage → Web & print menus | The Web Design and Print Design menus | `src/_data/menus.json` |
| Pages | Custom pages built from sections → `/<address>/` | `src/content/pages/` |
| Services | Service cards, reel, optional detail page → `/services/<id>/` | `src/content/services/` |
| Portfolio & case studies | Portfolio items, optional case study → `/work/<address>/` | `src/content/work/` |
| Blog posts | Blog → `/blog/` and `/blog/<address>/` | `src/content/blog/` |

Images uploaded in the admin go to `src/media/`.
**Draft** switches hide an item from the site without deleting it.

## Section types (usable on the homepage, pages, services, case studies and posts)

Hero · Services reel · Services catalogue · Services grid · Workflow steps · Portfolio grid · Project brief builder ·
About · Client logos + testimonials · Testimonials · FAQ · Contact · Text · Image · Gallery · Video · Image + text ·
Cards · Call-to-action · Latest blog posts · Custom HTML · Spacer

## Developers

```bash
cd site
npm install
python3 tools/make-cms-config.py   # writes src/admin/config.yml (the CMS setup)
npx eleventy --serve               # local preview at http://localhost:8080
```

- Templates: `src/_includes/` (layouts, one file per section type in `blocks/`).
- Browser behaviour (menus, reel, brief, contact, video): `src/assets/site.js`.
- The CMS setup is generated from `tools/make-cms-config.py` — edit that script, not `config.yml`.
- Deployment: `.github/workflows/pages.yml` builds this folder with `PATH_PREFIX=/chilloutprod/`.
  If the site moves to its own domain, set `PATH_PREFIX` to `/` there and update `site_url` in Site settings
  and `SITE_URL` in `tools/make-cms-config.py`.
- The `public/` folder at the repo root is the old Netlify version and is not used by GitHub Pages.
