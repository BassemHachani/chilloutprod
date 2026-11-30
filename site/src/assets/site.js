/* Chillout Prod — site behaviour (menus, reel, services, brief, contact, video).
   All content comes from window.SITE, which is generated from the CMS content at build time. */
const S = window.SITE || {};
const BASE = S.base || '/';
const ALL = (S.services || []);
const CATS = (S.categories || []);
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const catName = id => (CATS.find(c => c.id === id) || {}).name || '';
const store = {
  get(k, f) { try { const v = sessionStorage.getItem('cp-' + k); return v ? JSON.parse(v) : f; } catch { return f; } },
  set(k, v) { try { sessionStorage.setItem('cp-' + k, JSON.stringify(v)); } catch {} },
};

/* ---------- navigation helpers ---------- */
function go(id) {
  const el = $(id);
  closeMob();
  if (el) el.scrollIntoView({ behavior: 'smooth' });
  else location.href = BASE + '#' + id;
}
function goTop(e) { if ($('home')) { e && e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); } closeMob(); }
function closeMob() { $('mobNav')?.classList.add('hidden'); $('burger')?.setAttribute('aria-expanded', 'false'); }

/* ---------- generated artwork (used when a service or menu item has no image) ---------- */
const bars = (n, f) => [...Array(n)].map((_, k) => { const h = f(k); return `<rect x='${100 + k * (600 / n)}' y='${225 - h}' width='${600 / n * .6}' height='${2 * h}' rx='4'/>`; }).join('');
const M = id => ({
  edit: `<g fill='#fff' fill-opacity='.8'><rect x='90' y='140' width='180' height='34' rx='4'/><rect x='280' y='140' width='120' height='34' rx='4' fill-opacity='.5'/><rect x='410' y='140' width='260' height='34' rx='4'/><rect x='130' y='190' width='220' height='34' rx='4' fill-opacity='.5'/><rect x='360' y='190' width='150' height='34' rx='4'/><rect x='90' y='240' width='580' height='24' rx='4' fill-opacity='.35'/></g><path d='M330 110V290' stroke='#FF7A1F' stroke-width='4'/><path d='M318 100h24l-12 16z' fill='#FF7A1F'/>`,
  grade: `<g fill='none' stroke='#fff' stroke-width='3'><circle cx='230' cy='215' r='70'/><circle cx='400' cy='215' r='70'/><circle cx='570' cy='215' r='70'/></g><circle cx='248' cy='195' r='10' fill='#FF7A1F'/><circle cx='382' cy='235' r='10' fill='#2FD2FF'/><circle cx='570' cy='215' r='10' fill='#fff'/><path d='M150 340h500' stroke='#fff' stroke-width='6' stroke-opacity='.5'/>`,
  motion: `<g fill='none' stroke='#fff' stroke-width='3'><path d='M300 150l100-40 100 40v110l-100 40-100-40z'/><path d='M300 150l100 40 100-40M400 190v110'/></g><path d='M130 340Q250 250 330 320' stroke='#FF7A1F' stroke-width='4' fill='none'/><circle cx='130' cy='340' r='7' fill='#FF7A1F'/><path d='M620 120l12 30 30 12-30 12-12 30-12-30-30-12 30-12z' fill='#fff'/>`,
  sound: `<g fill='#fff' fill-opacity='.85'>${bars(40, k => 12 + Math.abs(Math.sin(k * .6)) * 80)}</g><path d='M90 225h620' stroke='#FF7A1F' stroke-width='2'/>`,
  sub: `<rect x='170' y='270' width='460' height='50' rx='8' fill='#000' fill-opacity='.7'/><text x='400' y='303' text-anchor='middle' fill='#fff' font-family='sans-serif' font-size='24'>Hello world · Bonjour · مرحبا</text><rect x='250' y='335' width='300' height='36' rx='8' fill='#000' fill-opacity='.55'/><text x='400' y='360' text-anchor='middle' fill='#FF7A1F' font-family='monospace' font-size='16'>EN · FR · AR · TR · ES</text>`,
  remote: `<g fill='none' stroke='#fff' stroke-width='3'><circle cx='400' cy='215' r='100'/><ellipse cx='400' cy='215' rx='42' ry='100'/><path d='M300 215h200M315 165h170M315 265h170'/></g><circle cx='330' cy='160' r='8' fill='#2FD2FF'/><circle cx='480' cy='270' r='8' fill='#2FD2FF'/><circle cx='520' cy='170' r='8' fill='#2FD2FF'/><path d='M330 160L480 270M330 160L520 170' stroke='#2FD2FF' stroke-width='2' stroke-dasharray='6 6'/>`,
  brand: `<path d='M330 70L250 330h300L470 70z' fill='#fff' fill-opacity='.12'/><rect x='350' y='150' width='100' height='160' rx='14' fill='#fff' fill-opacity='.9'/><rect x='380' y='112' width='40' height='40' fill='#FF7A1F'/><rect x='365' y='215' width='70' height='44' rx='4' fill='#09090B' fill-opacity='.45'/>`,
  podcast: `<g fill='#fff' fill-opacity='.9'><rect x='235' y='120' width='50' height='95' rx='25'/><rect x='515' y='120' width='50' height='95' rx='25'/></g><g stroke='#fff' stroke-width='4' fill='none'><path d='M220 195q40 65 80 0M500 195q40 65 80 0M260 255v55M540 255v55M235 310h50M515 310h50'/></g><rect x='350' y='170' width='100' height='40' rx='8' fill='#E6358F'/><text x='400' y='198' text-anchor='middle' fill='#fff' font-family='monospace' font-weight='700' font-size='20'>● LIVE</text>`,
  doc: `<rect x='300' y='140' width='150' height='90' rx='10' fill='#fff' fill-opacity='.9'/><path d='M450 165l55-28v96l-55-28z' fill='#fff' fill-opacity='.9'/><path d='M375 230l-55 125M375 230l55 125M375 230v125' stroke='#fff' stroke-width='5'/><circle cx='325' cy='160' r='7' fill='#E6358F'/>`,
  ai: `<path d='M400 110l24 72 72 24-72 24-24 72-24-72-72-24 72-24z' fill='#fff' fill-opacity='.92'/><g fill='#2FD2FF'><circle cx='220' cy='150' r='10'/><circle cx='235' cy='295' r='10'/><circle cx='580' cy='155' r='10'/><circle cx='565' cy='295' r='10'/></g><path d='M220 150L400 206L235 295M580 155L400 206L565 295' stroke='#2FD2FF' stroke-width='2' fill='none'/>`,
  short: `<rect x='325' y='55' width='150' height='310' rx='24' fill='#000' fill-opacity='.6' stroke='#fff' stroke-width='4'/><path d='M382 170l44 28-44 28z' fill='#fff'/><rect x='345' y='320' width='110' height='8' rx='4' fill='#FF7A1F'/><g fill='#fff'><circle cx='505' cy='220' r='9'/><circle cx='505' cy='255' r='9'/><circle cx='505' cy='290' r='9'/></g>`,
  yt: `<rect x='180' y='95' width='440' height='250' rx='16' fill='#000' fill-opacity='.55' stroke='#fff' stroke-width='3'/><rect x='330' y='165' width='140' height='98' rx='24' fill='#E6358F'/><path d='M384 192l38 22-38 22z' fill='#fff'/><rect x='205' y='310' width='390' height='7' rx='3' fill='#fff' fill-opacity='.3'/><rect x='205' y='310' width='230' height='7' rx='3' fill='#E6358F'/>`,
  social: `<g fill='#fff' fill-opacity='.75'>${[...Array(21)].map((_, k) => `<rect x='${130 + (k % 7) * 38}' y='${130 + Math.floor(k / 7) * 38}' width='30' height='30' rx='5' fill-opacity='${k % 4 ? .35 : .9}'/>`).join('')}${[70, 110, 90, 150, 190].map((h, k) => `<rect x='${480 + k * 38}' y='${330 - h}' width='28' height='${h}' rx='4'/>`).join('')}</g><path d='M480 260L560 220L600 240L670 160' stroke='#FF7A1F' stroke-width='4' fill='none'/>`,
  brandid: `<g fill='#fff' fill-opacity='.92'><circle cx='270' cy='215' r='58'/><rect x='370' y='157' width='116' height='116' rx='16' fill='#FF7A1F'/><path d='M545 273L600 157L655 273z'/></g><path d='M200 340h400' stroke='#fff' stroke-width='4' stroke-opacity='.5'/>`,
  live: `<rect x='170' y='115' width='120' height='46' rx='8' fill='#E6358F'/><text x='230' y='147' text-anchor='middle' fill='#fff' font-family='monospace' font-weight='700' font-size='24'>● LIVE</text><g fill='none' stroke='#fff' stroke-width='4'><path d='M360 300a60 60 0 0 1 80 0M325 270a110 110 0 0 1 150 0M290 240a160 160 0 0 1 220 0'/></g><circle cx='400' cy='330' r='10' fill='#fff'/>`
})[id] || `<path d='M375 170l70 45-70 45z' fill='#fff' fill-opacity='.85'/>`;
const _art = {};
function art(s) {
  const i = Math.max(0, ALL.indexOf(s));
  const h = (i * 53 + 15) % 360, k = CATS.findIndex(c => c.id === s.cat);
  let seed = i * 9301 + 49297; const r = () => (seed = (seed * 9301 + 49297) % 233280) / 233280; let L = '';
  for (let n = 0; n < 3; n++) { const y = 250 + n * 55; let p = `M0 450 L0 ${y}`; for (let x = 0; x <= 800; x += 80) p += ` L${x} ${y - r() * (70 - n * 15)}`; L += `<path d="${p} L800 450Z" fill="hsl(${h + n * 12},35%,${14 - n * 4}%)"/>`; }
  const ex = k === 0 ? [0, 1, 2, 3, 4, 5].map(n => `<rect x="700" y="${50 + n * 24}" width="64" height="18" fill="hsl(${h + n * 40},80%,55%)"/>`).join('') : k === 1 ? '<path d="M30 80V50h50M770 80V50h-50M30 370v30h50M770 370v30h-50" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none"/>' : '';
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${h},60%,10%)"/><stop offset=".6" stop-color="hsl(${h + 25},80%,40%)"/><stop offset="1" stop-color="hsl(${h + 40},90%,60%)"/></linearGradient><radialGradient id="s"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><filter id="f"><feTurbulence baseFrequency=".9" numOctaves="2"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .08 0"/></filter></defs><rect width="800" height="450" fill="url(#g)"/><circle cx="${120 + r() * 560}" cy="${200 + r() * 60}" r="${60 + r() * 40}" fill="url(#s)"/>${L}${ex}${M(s.art)}<rect width="800" height="450" filter="url(#f)"/><rect width="800" height="34" opacity=".55"/><rect y="416" width="800" height="34" opacity=".55"/><text x="16" y="438" fill="#fff" fill-opacity=".7" font-family="monospace" font-size="14">${esc((s.format || '').toUpperCase())}</text></svg>`);
}
const IMG = id => { const s = ALL.find(x => x.id === id); if (!s) return ''; return s.image || (_art[id] ??= art(s)); };
window.CP_IMG = IMG;

const w = (n = 3) => `fill='none' stroke='#fff' stroke-width='${n}' stroke-linecap='round' stroke-linejoin='round'`;
const MG = {
  uiux: `<rect x='22' y='20' width='116' height='80' rx='8' ${w()} stroke-opacity='.9'/><path d='M22 34h116' ${w()} stroke-opacity='.5'/><rect x='32' y='44' width='42' height='46' rx='4' fill='#fff' fill-opacity='.85'/><rect x='82' y='44' width='46' height='10' rx='3' fill='#fff' fill-opacity='.5'/><rect x='82' y='60' width='34' height='10' rx='3' fill='#fff' fill-opacity='.3'/><rect x='82' y='76' width='22' height='14' rx='4' fill='#FF7A1F'/><path d='M110 80l18 8-8 3-3 8z' fill='#fff' stroke='#09090B' stroke-width='2'/>`,
  website: `<rect x='16' y='22' width='96' height='64' rx='6' ${w()}/><rect x='24' y='30' width='80' height='14' rx='3' fill='#fff' fill-opacity='.85'/><rect x='24' y='50' width='38' height='28' rx='3' fill='#fff' fill-opacity='.35'/><rect x='66' y='50' width='38' height='28' rx='3' fill='#fff' fill-opacity='.35'/><path d='M50 98h28M64 86v12' ${w()}/><rect x='104' y='42' width='40' height='64' rx='8' fill='#09090B' fill-opacity='.55' stroke='#fff' stroke-width='3'/><rect x='111' y='52' width='26' height='10' rx='2' fill='#2FD2FF'/><rect x='111' y='66' width='26' height='22' rx='2' fill='#fff' fill-opacity='.4'/>`,
  ecom: `<path d='M34 40h76l-8 54H42z' fill='#fff' fill-opacity='.9'/><path d='M54 40v-6a18 18 0 0 1 36 0v6' ${w()}/><rect x='92' y='60' width='50' height='32' rx='6' fill='#09090B' fill-opacity='.7' stroke='#FF7A1F' stroke-width='3'/><path d='M92 70h50' stroke='#FF7A1F' stroke-width='5'/><rect x='99' y='80' width='16' height='5' rx='2' fill='#fff' fill-opacity='.8'/>`,
  cms: `<path d='M52 38L28 60l24 22M108 38l24 22-24 22M90 30L70 90' ${w(5)}/><rect x='36' y='96' width='88' height='6' rx='3' fill='#FF7A1F'/>`,
  speed: `<path d='M30 86a50 50 0 0 1 100 0' ${w(8)} stroke-opacity='.35'/><path d='M30 86a50 50 0 0 1 82-38' fill='none' stroke='#2FD2FF' stroke-width='8' stroke-linecap='round'/><path d='M80 86l26-30' ${w(5)}/><circle cx='80' cy='86' r='7' fill='#FF7A1F'/><text x='80' y='110' text-anchor='middle' fill='#fff' font-family='monospace' font-weight='700' font-size='14'>98</text>`,
  stationery: `<rect x='58' y='14' width='64' height='88' rx='4' fill='#fff' fill-opacity='.9' transform='rotate(6 90 58)'/><rect x='70' y='28' width='20' height='6' rx='2' fill='#E6358F' transform='rotate(6 90 58)'/><g fill='#09090B' fill-opacity='.25' transform='rotate(6 90 58)'><rect x='70' y='44' width='40' height='3'/><rect x='70' y='52' width='34' height='3'/><rect x='70' y='60' width='38' height='3'/></g><rect x='22' y='56' width='66' height='40' rx='5' fill='#09090B' fill-opacity='.85' stroke='#fff' stroke-width='2' transform='rotate(-8 55 76)'/><circle cx='38' cy='72' r='7' fill='#FF7A1F' transform='rotate(-8 55 76)'/><rect x='50' y='68' width='28' height='4' rx='2' fill='#fff' transform='rotate(-8 55 76)'/><rect x='50' y='77' width='18' height='3' rx='1.5' fill='#fff' fill-opacity='.5' transform='rotate(-8 55 76)'/>`,
  brochure: `<path d='M24 26l38 8v66l-38-8z' fill='#fff' fill-opacity='.65'/><path d='M62 34l38-8v66l-38 8z' fill='#fff' fill-opacity='.95'/><path d='M100 26l38 8v66l-38-8z' fill='#fff' fill-opacity='.75'/><rect x='70' y='42' width='22' height='18' rx='2' fill='#E6358F'/><g fill='#09090B' fill-opacity='.3'><rect x='70' y='66' width='22' height='3'/><rect x='70' y='73' width='16' height='3'/></g><circle cx='120' cy='56' r='9' fill='#FF7A1F'/>`,
  signage: `<rect x='56' y='12' width='48' height='86' rx='3' fill='#fff' fill-opacity='.92'/><rect x='62' y='20' width='36' height='28' rx='2' fill='#E6358F'/><g fill='#09090B' fill-opacity='.35'><rect x='62' y='56' width='36' height='5'/><rect x='62' y='66' width='26' height='4'/></g><rect x='62' y='80' width='20' height='8' rx='2' fill='#FF7A1F'/><rect x='48' y='98' width='64' height='10' rx='3' fill='#fff' fill-opacity='.55'/><path d='M80 98V12' stroke='#09090B' stroke-opacity='.15'/>`,
  catalog: `<path d='M80 30c-14-8-32-10-52-8v72c20-2 38 0 52 8z' fill='#fff' fill-opacity='.9'/><path d='M80 30c14-8 32-10 52-8v72c-20-2-38 0-52 8z' fill='#fff' fill-opacity='.72'/><rect x='38' y='34' width='32' height='22' rx='2' fill='#E6358F'/><g fill='#09090B' fill-opacity='.3'><rect x='38' y='62' width='32' height='3'/><rect x='38' y='70' width='26' height='3'/><rect x='90' y='34' width='32' height='3'/><rect x='90' y='42' width='28' height='3'/><rect x='90' y='50' width='32' height='3'/></g><rect x='90' y='62' width='32' height='20' rx='2' fill='#FF7A1F'/>`,
  packaging: `<path d='M42 44l38-18 38 18-38 18z' fill='#fff'/><path d='M42 44v40l38 18V62z' fill='#fff' fill-opacity='.7'/><path d='M118 44v40l-38 18V62z' fill='#fff' fill-opacity='.45'/><rect x='52' y='68' width='18' height='12' rx='2' fill='#E6358F' transform='skewY(25) translate(0 -26)'/><g><circle cx='30' cy='104' r='6' fill='#00AEEF'/><circle cx='46' cy='104' r='6' fill='#EC008C'/><circle cx='62' cy='104' r='6' fill='#FFF200'/><circle cx='78' cy='104' r='6' fill='#111' stroke='#fff' stroke-width='1.5'/></g>`
};
const _menuArt = {};
function menuArt(id, gi) {
  const warm = gi % 2 === 1;
  return _menuArt[id] ??= ('data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>${!warm ? "<stop offset='0' stop-color='#0B2A5C'/><stop offset='.55' stop-color='#2F5BFF'/><stop offset='1' stop-color='#2FD2FF'/>" : "<stop offset='0' stop-color='#3A0F3A'/><stop offset='.55' stop-color='#E6358F'/><stop offset='1' stop-color='#FF7A1F'/>"}</linearGradient></defs><rect width='160' height='120' fill='url(#g)'/><circle cx='130' cy='18' r='46' fill='#fff' fill-opacity='.08'/>${MG[id] || `<path d='M70 45l30 15-30 15z' fill='#fff' fill-opacity='.85'/>`}</svg>`));
}
const MENUS = (S.menus || []).map((g, gi) => ({ ...g, items: (g.items || []).map(i => ({ ...i, groupName: g.name, img: i.image || menuArt(i.id, gi) })) }));

/* ---------- header navigation ---------- */
const linkCls = 'px-2 py-2 rounded-lg whitespace-nowrap text-zinc-300 hover:text-white hover:bg-white/5';
function pv(el) { const p = el.closest('.mega'); const i = p && p.querySelector('[data-prev]'); if (i && el.dataset.img) i.src = el.dataset.img; }
function megaRow(o) {
  const tag = o.href ? 'a' : 'button';
  const attrs = o.href ? `href="${esc(o.href)}"` : o.attrs || '';
  return `<${tag} ${attrs} data-img="${esc(o.img)}" onmouseenter="CP.pv(this)" onfocus="CP.pv(this)" class="flex gap-3 text-left p-3 rounded-lg hover:bg-white/5">${o.img ? `<img src="${esc(o.img)}" alt="" loading="lazy" class="mt w-24 h-16 shrink-0 rounded-md object-cover bd">` : ''}<span><span class="block font-semibold text-white text-sm">${esc(o.title)}</span>${o.text ? `<span class="block text-xs text-zinc-400 mt-0.5">${esc(o.text)}</span>` : ''}</span></${tag}>`;
}
function rowsFor(item) {
  if (item.type === 'category') return ALL.filter(s => s.cat === item.category).map(s => ({ title: s.title, text: s.description, img: IMG(s.id), attrs: `type="button" onclick="CP.goService('${esc(s.id)}')"` }));
  if (item.type === 'menu_group') {
    const g = MENUS.find(m => m.id === item.group); if (!g) return [];
    return g.items.map(i => i.link ? { title: i.title, text: i.description, img: i.img, href: i.link } : { title: i.title, text: i.description, img: i.img, attrs: `type="button" data-design="${esc(i.id)}"` });
  }
  if (item.type === 'dropdown') return (item.children || []).map(c => ({ title: c.label, text: c.description, img: c.image, href: c.link }));
  return [];
}
function renderNavigation() {
  const desk = $('deskNav'), mob = $('mobNav'); if (!desk) return;
  const items = S.nav || [];
  desk.innerHTML = items.map((item, i) => {
    if (item.type === 'link') return `<a href="${esc(item.link)}" class="${linkCls} flex items-center"${/^https?:/.test(item.link) && item.new_tab ? ' target="_blank" rel="noopener"' : ''}>${esc(item.label)}</a>`;
    const rows = rowsFor(item); if (!rows.length) return '';
    const withImg = rows.some(r => r.img);
    return `<div class="nav-item relative h-full flex items-center"><button type="button" class="nav-trigger ${linkCls} inline-flex items-center gap-1" aria-haspopup="true" aria-expanded="false" aria-controls="navMenu${i}">${esc(item.label)}<span class="chev text-[10px]">▾</span></button><div id="navMenu${i}" class="mega absolute ${i < 2 ? 'left-0' : 'left-1/2 -translate-x-1/2'} top-full pt-2 w-[620px]"><div class="card p-3 grid grid-cols-2 gap-1 shadow-2xl shadow-black/60">${withImg ? `<div class="col-span-2 relative h-32 rounded-lg overflow-hidden mb-1"><img data-prev src="${esc(rows.find(r => r.img)?.img || '')}" alt="" class="w-full h-full object-cover"><div class="absolute inset-0 bg-gradient-to-r from-obs/80 to-transparent"></div><span class="absolute left-4 bottom-3 font-extrabold text-lg">${esc(item.label)}</span></div>` : ''}${rows.map(megaRow).join('')}</div></div></div>`;
  }).join('');
  if (mob) {
    mob.innerHTML = `<a href="${esc(BASE)}" class="block py-3 font-semibold">Home</a>` + items.map(item => {
      const label = item.mobile_label || item.label;
      if (item.type === 'link') return `<a href="${esc(item.link)}" class="block w-full text-left py-3 border-t border-white/[.08] font-semibold">${esc(label)}</a>`;
      const rows = rowsFor(item); if (!rows.length) return '';
      return `<div class="border-t border-white/[.08]"><button class="acc-btn w-full flex justify-between py-3 font-semibold" aria-expanded="false">${esc(label)}<span class="chev">▾</span></button><div class="acc pb-2">${rows.map(megaRow).join('')}</div></div>`;
    }).join('') + (S.cta?.label ? `<a href="${esc(S.cta.link)}" class="mt-2 block text-center w-full bg-amber text-obs font-bold py-3 rounded-lg">${esc(S.cta.label)}</a>` : '');
    mob.querySelectorAll('.acc-btn').forEach(b => b.addEventListener('click', () => { const o = b.classList.toggle('open'); b.setAttribute('aria-expanded', o); b.nextElementSibling.style.display = o ? 'block' : 'none'; }));
  }
  wireDeskNav();
}
function closeMenus() { document.querySelectorAll('#deskNav .nav-item').forEach(n => { n.classList.add('shut'); n.querySelector('.nav-trigger')?.setAttribute('aria-expanded', 'false'); }); document.activeElement?.closest?.('#deskNav') && document.activeElement.blur(); }
function wireDeskNav() {
  document.querySelectorAll('#deskNav .nav-item').forEach(n => {
    const b = n.querySelector('button');
    const sync = () => b.setAttribute('aria-expanded', String(!n.classList.contains('shut') && (n.matches(':hover') || n.matches(':focus-within') || n.classList.contains('open'))));
    b.addEventListener('click', () => { const open = !n.classList.contains('open') || n.classList.contains('shut'); n.classList.remove('shut'); n.classList.toggle('open', open); if (!open) n.classList.add('shut'); sync(); });
    n.addEventListener('mouseenter', () => { n.classList.remove('shut'); sync(); });
    n.addEventListener('mouseleave', () => { n.classList.remove('open'); sync(); });
    n.addEventListener('focusin', e => { if (e.target !== b) n.classList.remove('shut'); sync(); });
    n.addEventListener('focusout', e => { if (!n.contains(e.relatedTarget)) { n.classList.remove('open'); setTimeout(sync); } });
  });
}
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const item = document.activeElement?.closest?.('#deskNav .nav-item'); if (item) { const b = item.querySelector('.nav-trigger'); b?.focus(); item.classList.remove('open'); item.classList.add('shut'); b?.setAttribute('aria-expanded', 'false'); } });

/* clicking a web/print menu item pre-fills the contact message */
function pickDesign(id) {
  const s = MENUS.flatMap(g => g.items).find(x => x.id === id); if (!s) return;
  const text = `Hello Chillout Prod, I'd like to discuss ${s.title} (${s.groupName}).`;
  closeMenus(); closeMob();
  const msg = $('cMsg');
  if (!msg) { store.set('msg', text); location.href = BASE + '#contact'; return; }
  if (!msg.value.trim() || msg.dataset.auto === msg.value) { msg.value = text; msg.dataset.auto = text; }
  $('contact')?.scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => $($('cName')?.value ? 'cMsg' : 'cName')?.focus({ preventScroll: true }), 500);
}
document.addEventListener('click', e => {
  const d = e.target.closest('[data-design]'); if (d) { e.preventDefault(); pickDesign(d.dataset.design); return; }
  const a = e.target.closest('a[href]'); if (a && a.getAttribute('href').includes('#')) closeMob();
});
$('burger')?.addEventListener('click', () => { const h = $('mobNav').classList.toggle('hidden'); $('burger').setAttribute('aria-expanded', !h); });

/* ---------- services (tabs + cards) ---------- */
const brief = new Set(store.get('brief', []).filter(id => ALL.some(s => s.id === id)));
let tab = 'all';
function saveBrief() { store.set('brief', [...brief]); }
function renderTabs() {
  const el = $('tabs'); if (!el) return;
  const all = { id: 'all', name: el.dataset.allLabel || 'All Services' };
  el.innerHTML = [all, ...CATS.filter(c => ALL.some(s => s.cat === c.id))].map(c => `<button role="tab" aria-selected="${tab === c.id}" onclick="CP.setTab('${esc(c.id)}')" class="bd px-4 py-2 rounded-full text-sm font-semibold ${tab === c.id ? 'tab-on' : 'hover:bg-white/5'}">${esc(c.name)}</button>`).join('');
}
function renderCards() {
  const el = $('cards'); if (!el) return;
  const list = ALL.filter(s => tab === 'all' || s.cat === tab);
  el.innerHTML = list.map(s => {
    const on = brief.has(s.id);
    return `<article id="svc-${esc(s.id)}" class="card p-6 flex flex-col"><div class="relative -mx-6 -mt-6 aspect-video overflow-hidden rounded-t-[14px]"><img src="${esc(IMG(s.id))}" alt="${esc(s.title)}" loading="lazy" class="zoom w-full h-full object-cover"><span class="mono absolute top-3 right-3 text-[10px] text-cyan bg-obs/70 rounded px-2 py-1">${esc(s.format)}</span></div><p class="mono text-[10px] text-zinc-500 mt-4 uppercase tracking-wider">${esc(catName(s.cat))}</p><h3 class="mt-1 text-xl font-bold">${s.url ? `<a href="${esc(s.url)}" class="hover:text-amber">${esc(s.title)}</a>` : esc(s.title)}</h3><p class="mt-2 text-sm text-zinc-400">${esc(s.description)}</p><ul class="mt-4 space-y-1.5 text-sm text-zinc-300">${s.deliverables.map(d => `<li class="flex gap-2"><span class="text-amber">→</span>${esc(d)}</li>`).join('')}</ul>${s.url ? `<a href="${esc(s.url)}" class="mt-4 text-sm font-semibold text-cyan hover:text-white">View service details →</a>` : ''}<div class="mt-auto pt-5 flex items-center justify-between"><span class="mono text-xs text-zinc-400">⏱ ${esc(s.turnaround)}</span><button onclick="CP.toggle('${esc(s.id)}')" aria-pressed="${on}" class="text-sm font-bold px-3.5 py-2 rounded-lg ${on ? 'bg-amber text-obs' : 'bd hover:bg-white/5'}">${on ? '✓ Added' : '+ Add to Brief'}</button></div></article>`;
  }).join('');
}
function setTab(t) { tab = t; renderTabs(); renderCards(); }
function goService(id) {
  const s = ALL.find(x => x.id === id); if (!s) return;
  closeMob(); closeMenus();
  if (!$('cards')) { location.href = s.url || (BASE + '#svc-' + id); return; }
  setTab(s.cat); document.activeElement && document.activeElement.blur();
  $('cards').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => { const el = $('svc-' + id); if (!el) return; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('hl'); setTimeout(() => el.classList.remove('hl'), 2400); }, 450);
}
function toggle(id) {
  brief.has(id) ? brief.delete(id) : brief.add(id); saveBrief();
  renderCards(); renderChips(); rAdd();
  document.querySelectorAll(`[data-add="${CSS.escape(id)}"]`).forEach(b => { b.textContent = brief.has(id) ? '✓ Added to brief' : '+ Add to Brief'; });
}

/* ---------- reel ---------- */
const REEL = ALL.filter(s => s.reel);
let ri = 0, rp = !matchMedia('(prefers-reduced-motion:reduce)').matches, rt = 0, tc = 0, rh = false;
const RD = (Number($('stage')?.dataset.seconds) || 6) * 1000;
function rAdd() { if ($('rAdd') && REEL[ri]) $('rAdd').textContent = brief.has(REEL[ri].id) ? '✓ Added' : '+ Add to Brief'; }
function showReel(i, fade) {
  if (!REEL.length || !$('stage')) return;
  ri = (i + REEL.length) % REEL.length; rt = 0; const s = REEL[ri], im = $('rImg'); im.style.opacity = 0;
  setTimeout(() => { im.src = IMG(s.id); im.classList.remove('kb'); void im.offsetWidth; im.classList.add('kb'); im.style.opacity = 1; }, fade ? 250 : 0);
  $('rCat').textContent = catName(s.cat); $('rTitle').textContent = s.title; $('rDesc').textContent = s.description; $('rTag').textContent = s.format + ' · ' + s.turnaround;
  $('reelVideo').hidden = !videoSource(s.video); rAdd();
  const st = $('strip');
  [...st.children].forEach((b, k) => b.className = 'shrink-0 w-36 aspect-video rounded-lg overflow-hidden relative transition ' + (k === ri ? 'ring-2 ring-amber' : 'opacity-60 hover:opacity-100'));
  const a = st.children[ri]; if (a) st.scrollTo({ left: a.offsetLeft - st.clientWidth / 2 + a.clientWidth / 2, behavior: 'smooth' });
}
function initReel() {
  const g = $('stage'); if (!g || !REEL.length) return;
  $('strip').innerHTML = REEL.map((s, k) => `<button onclick="CP.showReel(${k},true)" aria-label="${esc(s.title)}"><img src="${esc(IMG(s.id))}" alt="" class="w-full h-full object-cover"><span class="mono absolute bottom-1 left-1 text-[9px] bg-obs/70 px-1 rounded">${String(k + 1).padStart(2, '0')}</span></button>`).join('');
  $('rPlay').textContent = rp ? '❚❚' : '▶'; showReel(0);
  g.onmouseenter = () => rh = true; g.onmouseleave = () => rh = false;
  setInterval(() => {
    if (!rp || rh || $('videoDialog').open || g.contains(document.activeElement)) return;
    rt += 100; tc += 100; const f = Math.floor(tc % 1000 / 1000 * 24), p = n => String(n).padStart(2, '0'), t = Math.floor(tc / 1000);
    $('rTc').textContent = `${p(Math.floor(t / 3600))}:${p(Math.floor(t / 60) % 60)}:${p(t % 60)}:${p(f)}`; $('rBar').style.width = (rt / RD * 100) + '%';
    if (rt >= RD) showReel(ri + 1, true);
  }, 100);
  $('reelPrevious').onclick = () => showReel(ri - 1, true);
  $('reelNext').onclick = () => showReel(ri + 1, true);
  $('reelService').onclick = () => goService(REEL[ri].id);
  $('rAddB').onclick = () => toggle(REEL[ri].id);
  $('rPlay').onclick = () => { rp = !rp; $('rPlay').textContent = rp ? '❚❚' : '▶'; };
  $('reelVideo').onclick = () => playVideo(videoSource(REEL[ri].video), REEL[ri].title, false);
}

/* ---------- project brief ---------- */
let BT = '';
function renderChips() {
  if ($('navCount')) $('navCount').textContent = brief.size;
  const el = $('chips'); if (!el) return;
  el.innerHTML = brief.size ? [...brief].map(id => { const s = ALL.find(x => x.id === id); return s ? `<button onclick="CP.toggle('${esc(id)}')" class="bd bg-obs rounded-full pl-3 pr-2 py-1.5 text-sm flex items-center gap-2">${esc(s.title)}<span class="text-zinc-500">✕</span></button>` : ''; }).join('') : '<p class="text-sm text-zinc-500">No services added yet — use “+ Add to Brief” in the Services section.</p>';
}
const waLines = () => (S.contact?.phones || []).filter(p => p.whatsapp && p.number);
function genBrief() {
  const items = [...brief].map(id => ALL.find(x => x.id === id)).filter(Boolean);
  if (!items.length) { $('summary').innerHTML = '<p class="text-amber">Add at least one service to generate a summary.</p>'; if ($('cards')) go($('services') ? 'services' : 'cards'); return; }
  const by = CATS.map(c => ({ n: c.name, l: items.filter(i => i.cat === c.id) })).filter(g => g.l.length);
  const name = $('fName').value, mail = $('fMail').value, time = $('fTime').value, vol = $('fVol').value;
  const txt = `CHILLOUT PROD — PROJECT BRIEF\nName: ${name || '—'} | Email: ${mail || '—'}\nTimeline: ${time} | Footage: ${vol}\n\n` + by.map(g => g.n + ':\n' + g.l.map(i => ' • ' + i.title + ' (' + i.turnaround + ')').join('\n')).join('\n\n');
  $('summary').innerHTML = `<dl class="grid grid-cols-2 gap-3 mono text-xs"><div class="bd rounded-lg p-3"><dt class="text-zinc-500">SERVICES</dt><dd class="text-amber text-lg">${items.length}</dd></div><div class="bd rounded-lg p-3"><dt class="text-zinc-500">PILLARS</dt><dd class="text-amber text-lg">${by.length}/${CATS.length}</dd></div><div class="bd rounded-lg p-3"><dt class="text-zinc-500">TIMELINE</dt><dd class="text-white">${esc(time)}</dd></div><div class="bd rounded-lg p-3"><dt class="text-zinc-500">FOOTAGE</dt><dd class="text-white">${esc(vol)}</dd></div></dl>` + by.map(g => `<p class="mt-5 mono text-[10px] text-cyan uppercase tracking-wider">${esc(g.n)}</p><ul class="mt-2 space-y-1 text-zinc-300">${g.l.map(i => `<li class="flex justify-between gap-3"><span>${esc(i.title)}</span><span class="mono text-xs text-zinc-500">${esc(i.turnaround)}</span></li>`).join('')}</ul>`).join('') + `<p class="mt-5 text-zinc-400">Contact: <span class="text-white">${esc(name || '—')}</span> · ${esc(mail || '—')}</p><div class="mt-4 flex flex-wrap gap-2"><button onclick="CP.sendBrief()" class="bg-amber text-obs font-bold text-sm px-4 py-2 rounded-lg">✉ Send by Email</button>${waLines().map(p => `<button onclick="CP.sendBrief('${esc(p.number)}')" class="bd text-sm font-bold px-4 py-2 rounded-lg">${esc(p.whatsapp_label || 'WhatsApp')}</button>`).join('')}<button id="cp" class="bd text-sm font-bold px-4 py-2 rounded-lg">Copy Brief</button></div>`;
  BT = txt;
  $('cp').onclick = async () => { try { await navigator.clipboard.writeText(txt); $('cp').textContent = 'Copied ✓'; } catch { $('cp').textContent = 'Copy not available'; } };
}

/* ---------- contact ---------- */
function mailTo(subject, body) { location.href = 'mailto:' + (S.contact?.email || '') + '?subject=' + encodeURIComponent((S.contact?.email_subject_prefix || '') + subject) + '&body=' + encodeURIComponent(body || ''); }
function waTo(text, number) { const n = number || waLines()[0]?.number; if (n) window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(text || S.contact?.whatsapp_message || ''), '_blank', 'noopener'); }
function sendBrief(number) { if (number) waTo(BT, number); else mailTo('Project brief', BT); }
function sendContact() {
  const n = $('cName').value.trim(), m = $('cMail').value.trim(), g = $('cMsg').value.trim();
  if (!n || !/^\S+@\S+\.\S+$/.test(m) || !g) { $('cNote').textContent = 'Please add your name, a valid email and a message.'; return; }
  $('cNote').textContent = 'Opening your email app…'; mailTo('Enquiry from ' + n, g + '\n\n— ' + n + ' (' + m + ')');
}

/* ---------- time zones ---------- */
function zones() {
  const el = $('zones'); if (!el) return;
  const hrs = S.footer?.hours || { start: 9, end: 19, live_label: 'Live crew', off_label: 'Async queue' };
  el.innerHTML = (S.footer?.zones || []).map(z => {
    let h = 0, t = '';
    try { const d = new Date(); h = +new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: z.timezone }).format(d) % 24; t = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: z.timezone }).format(d); } catch { return ''; }
    const on = h >= hrs.start && h < hrs.end;
    return `<div class="bd rounded-lg px-4 py-3 mono text-xs"><div class="flex items-center gap-2"><span class="w-2 h-2 rounded-full ${on ? 'bg-cyan' : 'bg-zinc-600'}"></span>${esc(z.name)}</div><div class="mt-1 ${on ? 'text-white' : 'text-zinc-500'}">${t} · ${esc(on ? hrs.live_label : hrs.off_label)}</div></div>`;
  }).join('');
}

/* ---------- video ---------- */
function videoSource(value) {
  if (typeof value !== 'string' || !value || value.length > 2048) return null;
  let url; try { url = new URL(value); } catch { return null; }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
  const parts = url.pathname.split('/').filter(Boolean); const [first, second, third] = parts;
  const youtube = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(url.hostname);
  const youtubeId = url.hostname === 'youtu.be' ? first : youtube && (first === 'watch' ? url.searchParams.get('v') : ['shorts', 'embed', 'live'].includes(first) ? second : null);
  if (youtubeId && /^[\w-]{11}$/.test(youtubeId)) return { type: 'embed', url: `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1` };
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
function playVideo(source, title, vertical) {
  if (!source) return;
  const player = document.createElement(source.type === 'embed' ? 'iframe' : 'video');
  player.className = 'w-full h-full';
  if (source.type === 'embed') { player.title = title; player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; player.allowFullscreen = true; player.referrerPolicy = 'strict-origin-when-cross-origin'; }
  else { player.controls = true; player.playsInline = true; player.autoplay = true; }
  player.src = source.url;
  $('videoTitle').textContent = title;
  $('videoPlayer').replaceChildren(player);
  $('videoDialog').style.width = vertical ? 'min(92vw,calc(80vh * 9 / 16 + 2rem),26rem)' : '';
  $('videoPlayer').style.aspectRatio = vertical ? '9 / 16' : '';
  $('videoDialog').showModal();
}
$('videoDialog')?.addEventListener('close', () => $('videoPlayer').replaceChildren());
document.addEventListener('click', e => {
  const v = e.target.closest('[data-video]'); if (v) { e.preventDefault(); playVideo(videoSource(v.dataset.video), v.dataset.title || '', v.dataset.vertical === 'true'); }
  const a = e.target.closest('[data-add]'); if (a) { e.preventDefault(); toggle(a.dataset.add); }
});

/* ---------- start ---------- */
window.CP = { go, goTop, goService, pv, setTab, toggle, showReel, genBrief, mailTo, waTo, sendBrief, sendContact, pickDesign };
document.querySelectorAll('[data-svc-img]').forEach(i => { i.src = IMG(i.dataset.svcImg); });
renderNavigation(); renderTabs(); renderCards(); renderChips(); initReel(); zones(); setInterval(zones, 60000);
document.querySelectorAll('[data-add]').forEach(b => { if (brief.has(b.dataset.add)) b.textContent = '✓ Added to brief'; });
const pending = store.get('msg', ''); if (pending && $('cMsg') && !$('cMsg').value) { $('cMsg').value = pending; $('cMsg').dataset.auto = pending; store.set('msg', ''); }
if (location.hash.startsWith('#svc-')) setTimeout(() => goService(location.hash.slice(5)), 300);
