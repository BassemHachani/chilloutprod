#!/usr/bin/env python3
"""Generates src/admin/config.yml (the Decap CMS setup) for the Chillout Prod site.

Edit this file, then run:  python3 tools/make-cms-config.py
The section types (blocks) are defined once here and reused everywhere they appear.
"""
import pathlib
import yaml

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "src/admin/config.yml"
REPO = "BassemHachani/chilloutprod"
SITE_URL = "https://bassemhachani.github.io/chilloutprod"
# Sign-in: Sveltia CMS with a GitHub personal access token (no login server needed).


# ---------- field helpers ----------
def s(name, label, **kw):    return {"name": name, "label": label, "widget": "string", **kw}
def t(name, label, **kw):    return {"name": name, "label": label, "widget": "text", **kw}
def mdw(name, label, **kw):  return {"name": name, "label": label, "widget": "markdown", "editor_components": ["image"], **kw}
def img(name, label, **kw):  return {"name": name, "label": label, "widget": "image", "choose_url": True, **kw}
def num(name, label, **kw):  return {"name": name, "label": label, "widget": "number", "value_type": "int", **kw}
def b(name, label, **kw):    return {"name": name, "label": label, "widget": "boolean", **kw}
def sel(name, label, options, **kw): return {"name": name, "label": label, "widget": "select", "options": options, **kw}
def lst(name, label, fields, **kw):  return {"name": name, "label": label, "widget": "list", "fields": fields, **kw}
def obj(name, label, fields, **kw):  return {"name": name, "label": label, "widget": "object", "fields": fields, **kw}
def strs(name, label, **kw): return {"name": name, "label": label, "widget": "list", "field": {"name": "item", "label": "Item", "widget": "string"}, **kw}
def opt(f):                  return {**f, "required": False}

LINK_HINT = "Where it goes: #contact (a homepage section), /blog/ or /about/ (a page), or a full https:// address."
VIDEO_HINT = "YouTube, Vimeo or a direct .mp4/.webm link."

cat_relation = lambda name="category", label="Category", **kw: {
    "name": name, "label": label, "widget": "relation", "collection": "settings", "file": "categories",
    "value_field": "categories.*.id", "search_fields": ["categories.*.name"], "display_fields": ["categories.*.name"], **kw}
group_relation = {
    "name": "group", "label": "Menu group", "widget": "relation", "collection": "settings", "file": "menus",
    "value_field": "groups.*.id", "search_fields": ["groups.*.name"], "display_fields": ["groups.*.name"], "required": False}

def section_common():
    return [
        opt(s("anchor", "Section ID", hint="Optional. Lets menus and buttons jump here, e.g. 'services' → link with #services.")),
        opt(sel("background", "Background", [{"label": "Plain", "value": "plain"}, {"label": "Tinted band", "value": "tinted"}])),
        opt(b("hidden", "Hide this section", default=False)),
    ]

def heading_fields(intro=True):
    f = [opt(s("eyebrow", "Small label (eyebrow)", hint="e.g. // SERVICES")), opt(s("heading", "Heading"))]
    if intro:
        f.append(opt(t("intro", "Intro text")))
    return f

BUTTON = [s("label", "Label"), opt(s("link", "Link", hint=LINK_HINT)),
          opt(sel("style", "Style", ["primary", "outline", "text"], default="primary")),
          opt(s("video", "…or play a video", hint="If set, the button opens this video instead of a link. " + VIDEO_HINT))]

BLOCKS = [
    {"name": "hero", "label": "Hero (big headline)", "summary": "{{fields.title}}", "fields": [
        opt(s("eyebrow", "Small label above the title")), s("title", "Headline"),
        opt(s("accent", "Headline highlight (orange)")), opt(mdw("text", "Introduction")),
        opt(lst("buttons", "Buttons", BUTTON, summary="{{fields.label}}")),
        opt(lst("stats", "Stats row", [s("value", "Value"), s("label", "Label")], summary="{{fields.value}} · {{fields.label}}")),
        opt(img("background", "Background image")), opt(b("glow", "Glow effect", default=True)),
        opt(sel("size", "Size", ["large", "small"], default="large")), opt(s("anchor", "Section ID")), opt(b("hidden", "Hide this section", default=False))]},
    {"name": "reel", "label": "Services reel (slideshow)", "summary": "{{fields.heading}}", "fields":
        heading_fields(False) + [opt(num("seconds", "Seconds per slide", default=6, min=2, max=30)),
        opt(s("anchor", "Section ID")), opt(b("hidden", "Hide this section", default=False))]},
    {"name": "services", "label": "Services catalogue (tabs + cards + add to brief)", "summary": "{{fields.heading}}", "fields":
        heading_fields() + [opt(s("all_label", "'All' tab label", default="All Services"))] + section_common()},
    {"name": "services_grid", "label": "Services grid (simple links)", "summary": "{{fields.heading}}", "fields":
        heading_fields() + [opt(cat_relation(label="Only this category")), opt(num("limit", "Max items"))] + section_common()},
    {"name": "pipeline", "label": "Workflow steps", "summary": "{{fields.heading}}", "fields":
        heading_fields() + [lst("steps", "Steps", [opt(s("number", "Number")), s("title", "Title"), t("text", "Text"), opt(s("detail", "Detail line"))], summary="{{fields.number}} {{fields.title}}")] + section_common()},
    {"name": "portfolio", "label": "Portfolio grid", "summary": "{{fields.heading}}", "fields":
        heading_fields() + [opt(num("limit", "Max projects")), opt(b("featured_only", "Only 'featured' projects", default=False)),
        opt(s("view_all_label", "'View all' link text")), opt(t("empty_text", "Text when there are no projects"))] + section_common()},
    {"name": "brief", "label": "Project brief builder", "summary": "{{fields.heading}}", "fields": [
        opt(s("eyebrow", "Small label")), s("heading", "Heading"), opt(t("text", "Text")),
        strs("timeline_options", "Timeline choices"), opt(s("timeline_default", "Default timeline")),
        strs("footage_options", "Footage volume choices"), opt(s("footage_default", "Default footage volume")),
        opt(s("name_placeholder", "Name placeholder")), opt(s("email_placeholder", "Email placeholder")),
        opt(s("button_label", "Button label")), opt(s("summary_title", "Summary title")),
        opt(s("anchor", "Section ID")), opt(b("hidden", "Hide this section", default=False))]},
    {"name": "about", "label": "About / why us", "summary": "{{fields.heading}}", "fields":
        heading_fields() + [
        opt(lst("benefits", "Benefit cards", [opt(s("number", "Number")), s("title", "Title"), t("text", "Text")], summary="{{fields.title}}")),
        opt(s("company_label", "Company card label")), opt(mdw("company_text", "Company text")),
        opt(s("leadership_label", "Leadership card label")),
        opt(lst("leaders", "People", [s("name", "Name"), s("role", "Role"), opt(img("photo", "Photo"))], summary="{{fields.name}}"))] + section_common()},
    {"name": "clients", "label": "Client logos + testimonials", "summary": "{{fields.eyebrow}}", "fields":
        heading_fields(False) + [
        opt(lst("logos", "Client logos", [s("name", "Client name"), opt(sel("group", "Group", ["Broadcasters", "Brands", "Institutions"], default="Brands")), opt(img("image", "Logo (optional: the name shows until you add one)")), opt(s("link", "Website"))], summary="{{fields.name}}")),
        opt(num("placeholder_count", "Placeholder boxes when no logos", default=6)),
        opt(lst("testimonials", "Testimonials", [t("quote", "Quote"), s("credit", "Name · role"), opt(b("sample", "Mark as sample", default=False))], summary="{{fields.credit}}"))] + section_common()},
    {"name": "testimonials", "label": "Testimonials", "summary": "{{fields.heading}}", "fields":
        heading_fields() + [lst("items", "Testimonials", [t("quote", "Quote"), s("credit", "Name · role"), opt(img("photo", "Photo"))], summary="{{fields.credit}}")] + section_common()},
    {"name": "faq", "label": "FAQ", "summary": "{{fields.heading}}", "fields":
        heading_fields(False) + [lst("items", "Questions", [s("question", "Question"), mdw("answer", "Answer")], summary="{{fields.question}}")] + section_common()},
    {"name": "contact", "label": "Contact (details + form)", "summary": "{{fields.heading}}", "fields": [
        opt(s("eyebrow", "Small label")), s("heading", "Heading"), opt(t("text", "Text")),
        opt(b("show_form", "Show the message form", default=True)),
        opt(s("name_placeholder", "Name placeholder")), opt(s("email_placeholder", "Email placeholder")),
        opt(s("message_placeholder", "Message placeholder")), opt(s("button_label", "Button label")),
        opt(s("anchor", "Section ID")), opt(b("hidden", "Hide this section", default=False))],
        "hint": "Emails, phones and address come from Site settings → Contact."},
    {"name": "text", "label": "Text", "summary": "{{fields.heading}}", "fields":
        heading_fields(False) + [mdw("body", "Text"), opt(sel("width", "Width", ["normal", "wide"], default="normal")),
        opt(sel("align", "Alignment", ["left", "center"], default="left"))] + section_common()},
    {"name": "image", "label": "Image", "summary": "{{fields.caption}}", "fields": [
        img("image", "Image"), opt(s("alt", "Description for screen readers")), opt(s("caption", "Caption")),
        opt(s("link", "Link", hint=LINK_HINT)), opt(sel("width", "Width", ["narrow", "normal", "wide"], default="normal"))] + section_common()},
    {"name": "gallery", "label": "Gallery", "summary": "{{fields.heading}}", "fields":
        heading_fields(False) + [lst("images", "Images", [img("image", "Image"), opt(s("caption", "Caption"))], summary="{{fields.caption}}"),
        opt(sel("columns", "Columns", ["2", "3", "4"], default="3"))] + section_common()},
    {"name": "video", "label": "Video", "summary": "{{fields.title}}", "fields":
        heading_fields(False) + [s("url", "Video link", hint=VIDEO_HINT), opt(s("title", "Title")), opt(img("poster", "Cover image", hint="Optional — YouTube videos get their thumbnail automatically.")),
        opt(sel("format", "Format", ["horizontal", "vertical"], default="horizontal")), opt(s("caption", "Caption"))] + section_common()},
    {"name": "split", "label": "Image + text", "summary": "{{fields.heading}}", "fields":
        heading_fields(False) + [mdw("body", "Text"), img("image", "Image"), opt(s("video", "Video on the image", hint=VIDEO_HINT)),
        opt(sel("image_side", "Image side", ["left", "right"], default="left")),
        opt(s("button_label", "Button label")), opt(s("button_link", "Button link", hint=LINK_HINT))] + section_common()},
    {"name": "cards", "label": "Cards (features, offers, links)", "summary": "{{fields.heading}}", "fields":
        heading_fields() + [opt(sel("columns", "Columns", ["2", "3", "4"], default="3")),
        lst("items", "Cards", [opt(s("icon", "Icon or number", hint="e.g. 01, ★, ✦")), s("title", "Title"), opt(mdw("text", "Text")),
            opt(img("image", "Image")), opt(s("link", "Link", hint=LINK_HINT)), opt(s("link_label", "Link label"))], summary="{{fields.title}}")] + section_common()},
    {"name": "cta", "label": "Call-to-action banner", "summary": "{{fields.heading}}", "fields": [
        opt(s("eyebrow", "Small label")), s("heading", "Heading"), opt(t("text", "Text")), opt(img("image", "Background image")),
        opt(s("button_label", "Button label")), opt(s("button_link", "Button link", hint=LINK_HINT)),
        opt(s("second_label", "Second button label")), opt(s("second_link", "Second button link"))] + section_common()},
    {"name": "blog", "label": "Latest blog posts", "summary": "{{fields.heading}}", "fields":
        heading_fields() + [opt(num("limit", "How many posts", default=3)), opt(s("view_all_label", "'View all' link text"))] + section_common()},
    {"name": "html", "label": "Custom HTML / embed", "summary": "{{fields.heading}}", "fields":
        heading_fields(False) + [{"name": "code", "label": "HTML code", "widget": "code", "default_language": "html", "output_code_only": True,
                                  "hint": "For embeds (maps, forms, calendars…). Only paste code from sources you trust."}] + section_common()},
    {"name": "spacer", "label": "Spacer / divider", "summary": "{{fields.size}}", "fields": [
        opt(sel("size", "Size", ["small", "medium", "large"], default="medium")), opt(b("line", "Show a line", default=False)),
        opt(b("hidden", "Hide", default=False))]},
]

def blocks_field(name="blocks", label="Page sections"):
    return {"name": name, "label": label, "widget": "list", "types": BLOCKS, "required": False,
            "hint": "Add, reorder (drag) and remove sections. Each section type has its own options."}

SEO = [opt(s("seo_title", "SEO title", hint="Browser tab / Google title. Leave empty to use the title.")),
       opt(t("seo_description", "SEO description", hint="One or two sentences for Google and link previews.")),
       opt(img("og_image", "Link preview image"))]

DRAFT = b("draft", "Draft (hidden from the site)", default=False, required=False)


# ---------- collections ----------
settings_files = [
    {"name": "site", "label": "⚙️ Site settings", "file": "site/src/_data/settings.json", "fields": [
        s("site_title", "Default page title (homepage)"), opt(s("title_suffix", "Title suffix for other pages", hint="e.g. ' — Chillout Prod'")),
        t("seo_description", "Default SEO description"), s("og_title", "Brand name (link previews)"), t("og_description", "Link preview description"),
        img("og_image", "Default link preview image"), s("site_url", "Site domain", hint="e.g. https://bassemhachani.github.io (or your own domain)"),
        img("logo", "Logo mark"), s("brand_line1", "Brand name (logo text)"), s("brand_line2", "Brand tagline (logo text)"),
        obj("header_cta", "Header button", [s("label", "Label"), s("link", "Link", hint=LINK_HINT), b("show_count", "Show brief counter", default=True)]),
        obj("contact", "Contact details", [
            s("email", "Email"),
            lst("phones", "Phone numbers", [s("label", "Label", hint="e.g. TÜRKİYE · PHONE / WHATSAPP"), s("display", "Number as shown"),
                s("number", "Number, digits only with country code", hint="e.g. 905825508279"), b("whatsapp", "Also on WhatsApp", default=True),
                opt(s("whatsapp_label", "WhatsApp button label"))], summary="{{fields.display}}"),
            opt(t("address", "Address")), opt(s("map_link", "Map link")),
            opt(s("whatsapp_message", "Default WhatsApp message")), opt(s("email_subject_prefix", "Email subject prefix"))]),
        obj("footer", "Footer", [
            s("about_title", "About title"), t("about_text", "About text"),
            lst("quick_links", "Quick links", [s("label", "Label"), s("link", "Link", hint=LINK_HINT)], summary="{{fields.label}}"),
            b("show_service_columns", "Show a column per service category", default=True),
            opt(lst("extra_columns", "Extra link columns", [s("title", "Column title"), lst("links", "Links", [s("label", "Label"), s("link", "Link")], summary="{{fields.label}}")], summary="{{fields.title}}")),
            opt(lst("social_links", "Social media links", [s("label", "Label", hint="e.g. Instagram"), s("link", "Link")], summary="{{fields.label}}")),
            opt(s("zones_title", "Time-zones title")),
            opt(lst("zones", "Time zones", [s("name", "City"), s("timezone", "Time zone", hint="IANA name, e.g. Europe/Istanbul")], summary="{{fields.name}}")),
            obj("working_hours", "Working hours (for the time zones)", [num("start", "Start hour", min=0, max=23), num("end", "End hour", min=1, max=24),
                s("live_label", "Label during hours"), s("off_label", "Label outside hours")]),
            s("company_title", "Company info title"),
            lst("company_info", "Company information", [s("label", "Label"), t("value", "Value"), opt(s("link", "Link")), opt(b("mono", "Monospace font", default=False))], summary="{{fields.label}}"),
            t("copyright", "Copyright line (after © year)")]),
        obj("blog", "Blog page", [s("eyebrow", "Small label"), s("title", "Title"), t("intro", "Intro")]),
        obj("work", "Work page (all projects)", [s("eyebrow", "Small label"), s("title", "Title"), t("intro", "Intro")]),
        opt({"name": "head_html", "label": "Extra code in <head>", "widget": "code", "default_language": "html", "output_code_only": True,
             "hint": "For analytics or verification tags (Google Analytics, Search Console…)."}),
        opt({"name": "body_html", "label": "Extra code before </body>", "widget": "code", "default_language": "html", "output_code_only": True}),
    ]},
    {"name": "home", "label": "🏠 Homepage", "file": "site/src/_data/home.json", "fields": [
        opt(s("seo_title", "SEO title", hint="Leave empty to use the default page title.")),
        opt(t("seo_description", "SEO description")),
        {**blocks_field("sections", "Homepage sections"), "required": True},
    ]},
    {"name": "navigation", "label": "🧭 Main menu", "file": "site/src/_data/navigation.json", "fields": [
        lst("items", "Menu items", [
            s("label", "Label"), opt(s("mobile_label", "Label on mobile (optional)")),
            sel("type", "Type", [
                {"label": "Simple link", "value": "link"},
                {"label": "Dropdown: services of a category", "value": "category"},
                {"label": "Dropdown: web/print menu group", "value": "menu_group"},
                {"label": "Dropdown: custom links", "value": "dropdown"}], default="link"),
            opt(s("link", "Link (simple link)", hint=LINK_HINT)), opt(b("new_tab", "Open in new tab", default=False)),
            opt(cat_relation(label="Category (services dropdown)")), group_relation,
            opt(lst("children", "Dropdown links (custom links)", [s("label", "Label"), opt(s("description", "Short description")),
                s("link", "Link", hint=LINK_HINT), opt(img("image", "Image"))], summary="{{fields.label}}")),
        ], summary="{{fields.label}} ({{fields.type}})"),
    ]},
    {"name": "categories", "label": "🗂️ Service categories", "file": "site/src/_data/categories.json", "fields": [
        lst("categories", "Categories", [s("id", "ID", hint="Short code, no spaces (e.g. post). Don't change it once services use it."),
            s("name", "Name"), opt(s("icon", "Icon")), opt(t("description", "Description"))], summary="{{fields.name}}"),
    ]},
    {"name": "menus", "label": "🖥️ Web & print menus", "file": "site/src/_data/menus.json", "fields": [
        lst("groups", "Menu groups", [s("id", "ID", hint="Short code, no spaces (e.g. web)."), s("name", "Name"),
            lst("items", "Items", [s("id", "ID", hint="Short code (e.g. uiux) — also picks the built-in illustration."), s("title", "Title"),
                opt(s("description", "Micro-description")), opt(img("image", "Image")),
                opt(s("link", "Link", hint="Leave empty to open the contact form with a pre-filled message. " + LINK_HINT))], summary="{{fields.title}}")],
            summary="{{fields.name}}"),
    ]},
]

collections = [
    {"name": "settings", "label": "Site & homepage", "editor": {"preview": False}, "files": settings_files},
    {"name": "pages", "label": "📄 Pages", "label_singular": "Page", "folder": "site/src/content/pages", "create": True,
     "extension": "md", "format": "frontmatter", "slug": "{{slug}}", "identifier_field": "title",
     "summary": "{{title}}  ·  /{{slug}}/{{draft | ternary(' · DRAFT', '')}}", "sortable_fields": ["title", "order"],
     "preview_path": "{{slug}}/", "editor": {"preview": False}, "fields": [
        s("title", "Title"), s("slug", "Web address", hint="The page URL, e.g. about → /about/. Lowercase letters, numbers and dashes."),
        DRAFT, b("show_title", "Show a title banner at the top", default=True, required=False),
        opt(s("eyebrow", "Small label above the title")), opt(t("summary", "Subtitle")), opt(num("order", "Order")),
        blocks_field(), opt(mdw("body", "Extra text at the bottom")), *SEO]},
    {"name": "services", "label": "🎬 Services", "label_singular": "Service", "folder": "site/src/content/services", "create": True,
     "extension": "md", "format": "frontmatter", "slug": "{{slug}}", "identifier_field": "title",
     "summary": "{{title}}  ·  {{category}}", "sortable_fields": ["title", "order", "category"],
     "view_groups": [{"label": "Category", "field": "category"}], "preview_path": "services/{{slug}}/", "editor": {"preview": False}, "fields": [
        s("title", "Title"), s("slug", "ID / web address", hint="Short code, e.g. edit → /services/edit/. Don't change it later (briefs and links use it)."),
        cat_relation(), num("order", "Order in its category", default=100, hint="Lower comes first."),
        DRAFT, t("description", "Short description"), strs("deliverables", "Deliverables"),
        s("turnaround", "Turnaround"), s("format", "Format badge"), opt(img("image", "Image")),
        opt(s("video", "Video", hint=VIDEO_HINT)), opt(s("icon", "Icon")),
        b("in_reel", "Show in the services reel", default=True, required=False),
        b("detail_page", "Has its own detail page", default=False, required=False, hint="Turn on to publish /services/<id>/ with the text, gallery and sections below."),
        opt(mdw("body", "Detail page text")), opt(lst("gallery", "Detail page gallery", [img("image", "Image"), opt(s("caption", "Caption"))], summary="{{fields.caption}}")),
        blocks_field("blocks", "Detail page extra sections"),
        opt(s("art", "Illustration style (advanced)", hint="Used when there's no image: edit, grade, motion, sound, sub, remote, brand, podcast, doc, ai, short, yt, social, brandid, live.")),
        *SEO]},
    {"name": "work", "label": "🎞️ Portfolio & case studies", "label_singular": "Project", "folder": "site/src/content/work", "create": True,
     "extension": "md", "format": "frontmatter", "slug": "{{slug}}", "identifier_field": "title",
     "summary": "{{title}}  ·  {{client}}", "sortable_fields": ["title", "order", "date"], "preview_path": "work/{{slug}}/", "editor": {"preview": False}, "fields": [
        s("title", "Title"), s("slug", "Web address", hint="e.g. refugee-day-promo → /work/refugee-day-promo/"),
        opt(s("client", "Client / subtitle")), {"name": "date", "label": "Date", "widget": "datetime", "format": "YYYY-MM-DD", "date_format": "DD.MM.YYYY", "time_format": False},
        num("order", "Order", default=100, hint="Lower comes first."), DRAFT,
        b("featured", "Featured", default=True, required=False),
        opt(img("cover", "Cover image")), opt(s("video", "Video", hint=VIDEO_HINT)),
        sel("format", "Format", [{"label": "Horizontal · 16:9", "value": "horizontal"}, {"label": "Vertical · 9:16", "value": "vertical"}], default="horizontal"),
        b("case_study", "Has a case study page", default=False, required=False, hint="Turn on to publish /work/<address>/ with the story below."),
        opt(t("summary", "Short summary")),
        opt(lst("facts", "Key facts", [s("label", "Label", hint="e.g. Role, Year, Deliverables"), s("value", "Value")], summary="{{fields.label}}: {{fields.value}}")),
        opt(mdw("body", "Case study story")), opt(lst("gallery", "Stills / gallery", [img("image", "Image"), opt(s("caption", "Caption"))], summary="{{fields.caption}}")),
        blocks_field("blocks", "Extra sections"), *SEO]},
    {"name": "blog", "label": "📰 Blog posts", "label_singular": "Post", "folder": "site/src/content/blog", "create": True,
     "extension": "md", "format": "frontmatter", "slug": "{{slug}}", "identifier_field": "title",
     "summary": "{{title}}  ·  {{date | date('DD.MM.YYYY')}}{{draft | ternary(' · DRAFT', '')}}", "sortable_fields": ["date", "title"],
     "preview_path": "blog/{{slug}}/", "editor": {"preview": False}, "fields": [
        s("title", "Title"), s("slug", "Web address", hint="e.g. our-new-studio → /blog/our-new-studio/"),
        {"name": "date", "label": "Publish date", "widget": "datetime", "format": "YYYY-MM-DD", "date_format": "DD.MM.YYYY", "time_format": False},
        DRAFT, opt(s("author", "Author")), opt(t("excerpt", "Excerpt", hint="Shown on the blog list and in link previews.")),
        opt(img("cover", "Cover image")), opt(strs("tags_list", "Tags")),
        mdw("body", "Article"), blocks_field("blocks", "Extra sections after the article"), *SEO]},
]

config = {
    "backend": {"name": "github", "repo": REPO, "branch": "main",
                "commit_messages": {"create": "CMS: create {{collection}} “{{slug}}”", "update": "CMS: update {{collection}} “{{slug}}”",
                                    "delete": "CMS: delete {{collection}} “{{slug}}”", "uploadMedia": "CMS: upload “{{path}}”", "deleteMedia": "CMS: delete “{{path}}”"}},
    "site_url": SITE_URL, "display_url": SITE_URL, "logo_url": SITE_URL + "/assets/chillout-prod-mark.svg",
    "media_folder": "site/src/media", "public_folder": "/media",
    "slug": {"encoding": "ascii", "clean_accents": True, "sanitize_replacement": "-"},
    "collections": collections,
}

header = ("# Chillout Prod — CMS configuration (Decap CMS).\n"
          "# Generated by site/tools/make-cms-config.py — edit that script and re-run it instead of editing this file.\n")
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(header + yaml.safe_dump(config, sort_keys=False, allow_unicode=True, width=200), encoding="utf-8")
print("wrote", OUT, f"({len(BLOCKS)} section types)")
