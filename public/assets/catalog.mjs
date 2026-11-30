export const C=[
{id:'post',n:'Post-Production',ic:'◐',s:[
['edit','Video Editing & Assembly','Commercials, documentaries, YouTube & long-form narrative','✂',['Rough → fine cut','Story assembly','Review-ready exports'],'3–7 days','H.264 · ProRes'],
['grade','Color Grading & Finishing','DaVinci Resolve cinema grading, LUT creation, HDR mastering','◑',['Graded master','Custom LUTs','HDR / SDR trims'],'2–5 days','Rec.709 · HDR10'],
['motion','Motion Graphics & VFX','2D/3D animation, title sequences, compositing, cleanup','✦',['Titles & lower thirds','Composites','Clean plates'],'4–10 days','AE · Blender'],
['sound','Sound Design & Mixing','Audio restoration, Foley, spatial mixing, broadcast loudness','♫',['Restored dialogue','Foley & SFX','Loudness-compliant mix'],'2–5 days','-23 LUFS · 5.1'],
['sub','Subtitling & Localization','Multi-language captions, dubbing sync, global delivery specs','Ⓐ',['SRT / VTT / burned-in','Dub sync','Delivery packages'],'1–4 days','40+ languages']]},
{id:'prod',n:'Video Production',ic:'●',s:[
['remote','Remote Directed Shoots','Live cloud-monitored shoots via global crew network','◎',['Local crew booking','Live cloud monitor','Camera-original RAW'],'5–10 days','24 fps · 4K RAW'],
['brand','Commercial & Brand Films','High-impact product storytelling & corporate promos','▣',['Concept & script','Hero film + cutdowns','Usage-ready masters'],'2–4 weeks','4K · 23.976'],
['podcast','Podcast & Studio Show Setup','Multi-cam video podcasts, live switching & remote recording','◉',['Studio / remote setup','Multi-cam edit','Clips + audio feed'],'Setup 1 week','3-cam · 48 kHz'],
['doc','Documentary & Event Coverage','Field production, interviews, multi-day event capture','▤',['Interview capture','Multi-day coverage','Highlights + full cut'],'1–3 weeks','Multi-cam · 4K'],
['ai','AI-Enhanced Visual Production','Generative B-roll, concept pre-visualization, hybrid VFX','❖',['Generative B-roll','Pre-vis boards','Hybrid VFX plates'],'3–6 days','Gen-AI · Comp']]},
{id:'dig',n:'Digital & Social Media',ic:'▲',s:[
['short','Short-Form Content Engine','High-retention Reels, TikToks, and YouTube Shorts','▷',['12–60 clips / month','Hook & retention edits','Captions & sound'],'48h per batch','9:16 · 30 fps'],
['yt','YouTube Channel Management','Packaging, thumbnails, retention editing & SEO','▶',['Titles & thumbnails','Retention editing','SEO & analytics'],'Weekly cadence','16:9 · 4K'],
['social','Social Media Strategy & Campaigns','Content calendars, paid social ad creatives, analytics','◈',['Content calendar','Paid ad creatives','Monthly reporting'],'1–2 weeks','Multi-platform'],
['brandid','Brand Identity & Visual Design','Channel branding, motion toolkits, social templates','❋',['Logo & channel kit','Motion toolkit','Template library'],'1–3 weeks','Vector · Lottie'],
['live','Live Streaming & Broadcast','Multi-platform live production, overlays & remote guests','◍',['Multi-platform stream','Overlays & graphics','Remote guest feeds'],'Per event','RTMP · SRT']]}];
export const ST=[['01','Cloud Ingest','Frame.io / MASV / LucidLink raw footage upload with checksum verification.','UPLOAD · 10 Gbps'],['02','Live Remote Review','Real-time color-accurate streaming and timecoded feedback from anywhere.','REVIEW · Timecoded'],['03','Multi-Format Mastering','16:9 broadcast, 9:16 social and localized masters from a single grade.','MASTER · 16:9 / 9:16'],['04','Publish & Scale','Direct channel deployment and performance-driven iteration.','DEPLOY · Analytics']];
export const testimonials = [['“Sample quote — the cut, grade and delivery all arrived on one schedule.”','Creative Director · Brand client'],['“Sample quote — remote review made approvals painless across time zones.”','Head of Content · Media company'],['“Sample quote — our Shorts output tripled without adding headcount.”','Founder · Creator brand']];
export const faq = [['How fast can you turn projects around?','Rapid edits ship in about 48 hours; each service card lists its typical turnaround.'],['How do we send raw footage?','Through a cloud ingest link (Frame.io, MASV or LucidLink), with checksum verification.'],['How does review and approval work?','You review color-accurate streams and leave timecoded notes in real time, from anywhere.'],['Which formats do you deliver?','16:9 broadcast, 9:16 social and localized masters, plus captions and subtitle files.'],['Where are you based?','Our head office is in Kağıthane, Istanbul (Chillout Seyahat ve Eğlence Hizmetleri Ltd. Şti.), and our remote pipeline and crew network let us deliver for clients worldwide.'],['Can you handle a whole project, from shoot to publish?','Yes — remote directed shoots, post-production and channel publishing all run in one pipeline.']];

export const serviceSlots = C.flatMap(category => category.s.map(service => ({
  id: `service-${service[0]}`, label: service[1], category: category.n,
  fields: [['title', 'Title', service[1]], ['description', 'Description', service[2]],
    ['turnaround', 'Turnaround', service[5]], ['format', 'Format badge', service[6]],
    ...service[4].map((text, index) => [`deliverable-${index}`, `Deliverable ${index + 1}`, text])],
})));

// Portfolio projects are added in the Content Studio. Each entry is stored in content.portfolio.
export const maxPortfolioItems = 60;
export const portfolioFormats = { horizontal: 'Horizontal · 16:9', vertical: 'Vertical · 9:16' };
export const portfolioId = value => typeof value === 'string' && /^[a-z0-9-]{1,40}$/.test(value);

export const logoSlots = Array.from({ length: 6 }, (_, index) => ({
  id: `client-${index + 1}`, label: `Client logo ${index + 1}`, fields: [['name', 'Client name (image description)', '']],
}));

export const copyGroups = [
  ['Homepage', [
    ['hero-eyebrow', 'Hero eyebrow', '#heroEyebrow'],
    ['hero-title', 'Hero headline', '#heroTitle'],
    ['hero-accent', 'Hero headline highlight', '#heroAccent'],
    ['hero-description', 'Hero introduction', '#heroDescription'],
    ['hero-services', 'Explore services button', '#heroServices'],
    ['hero-brief', 'Project brief button', '#heroBrief'],
    ['hero-reel', 'Watch the reel button', '#heroReel'],
    ...Array.from({ length: 4 }, (_, index) => [
      [`hero-stat-${index}`, `Hero stat ${index + 1}`, `#heroStats > div:nth-child(${index + 1}) > div:first-child`],
      [`hero-stat-label-${index}`, `Hero stat ${index + 1} label`, `#heroStats > div:nth-child(${index + 1}) > div:last-child`],
    ]).flat(),
    ...['reel', 'services', 'pipeline', 'portfolio', 'brief', 'about', 'faq', 'contact'].map(section => [
      `${section}-heading`, `${section[0].toUpperCase()}${section.slice(1)} heading`, `#${section} h2`,
    ]),
    ['brief-description', 'Brief introduction', '#brief h2 + p'],
    ['contact-description', 'Contact introduction', '#contact h2 + p'],
    ['brief-name-placeholder', 'Brief name placeholder', '#fName', 'placeholder'],
    ['brief-email-placeholder', 'Brief email placeholder', '#fMail', 'placeholder'],
    ['contact-name-placeholder', 'Contact name placeholder', '#cName', 'placeholder'],
    ['contact-email-placeholder', 'Contact email placeholder', '#cMail', 'placeholder'],
    ['contact-message-placeholder', 'Contact message placeholder', '#cMsg', 'placeholder'],
  ]],
  ['About', [
    ...Array.from({ length: 3 }, (_, index) => [
      [`about-title-${index}`, `Benefit ${index + 1} title`, `#aboutBenefits > div:nth-child(${index + 1}) h3`],
      [`about-description-${index}`, `Benefit ${index + 1} description`, `#aboutBenefits > div:nth-child(${index + 1}) p`],
    ]).flat(),
    ['about-company', 'Company introduction', '#companyCopy'],
    ...Array.from({ length: 2 }, (_, index) => [
      [`leader-name-${index}`, `Leader ${index + 1} name`, `#leadership li:nth-child(${index + 1}) span:first-child`],
      [`leader-role-${index}`, `Leader ${index + 1} role`, `#leadership li:nth-child(${index + 1}) span:last-child`],
    ]).flat(),
  ]],
  ['Workflow', ST.flatMap((step, index) => [
    [`step-title-${index}`, `Step ${index + 1} title`, null, null, step[1]],
    [`step-description-${index}`, `Step ${index + 1} description`, null, null, step[2]],
    [`step-detail-${index}`, `Step ${index + 1} detail`, null, null, step[3]],
  ])],
  ['FAQs', faq.flatMap(([question, answer], index) => [
    [`faq-question-${index}`, `Question ${index + 1}`, null, null, question],
    [`faq-answer-${index}`, `Answer ${index + 1}`, null, null, answer],
  ])],
  ['Testimonials', testimonials.flatMap(([quote, credit], index) => [
    [`testimonial-quote-${index}`, `Quote ${index + 1}`, null, null, quote],
    [`testimonial-credit-${index}`, `Attribution ${index + 1}`, null, null, credit],
  ])],
];

// Header menus: Web Design & Development and Print Design. Each entry: [id, title, micro-description]
export const SM = [
  { id: 'web', n: 'Web Design & Development', s: [
    ['uiux', 'UI/UX Design', 'Wireframes, prototypes & design systems'],
    ['website', 'Custom Website Design', 'Responsive corporate sites & landing pages'],
    ['ecom', 'E-Commerce Development', 'Online stores & payment integrations'],
    ['cms', 'CMS & Front-End Builds', 'WordPress, Webflow & custom development'],
    ['speed', 'Redesign & Speed Optimization', 'Modern refreshes, SEO & Core Web Vitals'],
  ] },
  { id: 'print', n: 'Print Design', s: [
    ['stationery', 'Brand Stationery', 'Business cards, letterheads & folders'],
    ['brochure', 'Brochures & Flyers', 'Marketing & promotional print collateral'],
    ['signage', 'Large Format & Signage', 'Roll-up banners, booths & posters'],
    ['catalog', 'Catalogs & Profiles', 'Editorial layouts & company reports'],
    ['packaging', 'Packaging & Pre-Press', 'Labels, boxes & press-ready CMYK files'],
  ] },
];

export const menuSlots = SM.flatMap(column => column.s.map(([id, title, description]) => ({
  id: `menu-${id}`, label: title, category: column.n, video: false,
  fields: [['title', 'Title', title], ['description', 'Micro-description', description]],
})));

export const slots = [...serviceSlots, ...logoSlots, ...menuSlots];
export const maxImageSize = 5 * 1024 * 1024;
export const imageTypes = {
  jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif',
};

export function imageUrl(key) {
  return typeof key === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(jpg|png|webp|gif)$/.test(key)
    ? `/api/editor/images/${key}` : '';
}

export function videoSource(value) {
  if (typeof value !== 'string' || value.length > 2048) return null;
  let url;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
  const parts = url.pathname.split('/').filter(Boolean);
  const [first, second, third] = parts;
  const youtube = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(url.hostname);
  const youtubeId = url.hostname === 'youtu.be' ? first : youtube && (
    first === 'watch' ? url.searchParams.get('v') : ['shorts', 'embed', 'live'].includes(first) ? second : null
  );
  if (youtubeId && /^[\w-]{11}$/.test(youtubeId)) {
    return { type: 'embed', url: `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1` };
  }
  const vimeo = ['vimeo.com', 'www.vimeo.com', 'player.vimeo.com'].includes(url.hostname);
  const vimeoId = first === 'video' ? second : first;
  if (vimeo && vimeoId && /^\d{1,12}$/.test(vimeoId)) {
    const player = new URL(`https://player.vimeo.com/video/${vimeoId}?autoplay=1`);
    const hash = url.searchParams.get('h') || (first === 'video' ? third : second);
    if (hash && /^[a-f\d]{6,32}$/i.test(hash)) player.searchParams.set('h', hash);
    return { type: 'embed', url: player.href };
  }
  return /\.(mp4|webm)$/i.test(url.pathname) ? { type: 'file', url: url.href } : null;
}

