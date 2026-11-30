import {
  acceptInvite, getSettings, getUser, handleAuthCallback, login, logout,
  requestPasswordRecovery, signup, updateUser,
} from '@netlify/identity';
import {
  copyGroups, imageTypes, imageUrl, logoSlots, maxImageSize, maxPortfolioItems, menuSlots,
  portfolioFormats, serviceSlots, videoSource,
} from '../public/assets/catalog.mjs';

const $ = id => document.getElementById(id);
const editorHeaders = { 'X-Editor-Request': '1' };
const fields = [];
const images = new Map();
const portfolio = [];
let published;
let dirty = false;
let busy = false;
let invite;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

async function api(path, options) {
  const response = await fetch(`/api/editor/${path}`, { cache: 'no-store', ...options });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || 'The editor could not connect. Try again shortly.');
  return body;
}

function message(id, text, isError = false) {
  const status = $(id);
  status.textContent = text;
  status.dataset.error = String(isError);
}

function changed() {
  dirty = true;
  $('publish').disabled = busy;
  message('publish-status', 'You have unpublished changes.');
}

function currentStatus() {
  return published.publishedAt ? `Last published ${new Date(published.publishedAt).toLocaleString()}.` : 'The site uses its original content.';
}

function accountBusy(active) {
  for (const button of $('account').querySelectorAll('button')) button.disabled = active;
}

async function accountAction(callback) {
  accountBusy(true);
  try { await callback(); }
  catch (error) { message('account-status', error.message, true); }
  finally { accountBusy(false); }
}

function signedOut(status = '', isError = false) {
  $('workspace').hidden = true;
  $('account').hidden = false;
  $('set-password').hidden = true;
  $('login').hidden = false;
  $('account-title').textContent = 'Sign in to edit';
  message('account-status', status, isError);
}

async function openEditor() {
  message('account-status', 'Checking publishing access…');
  await api('session');
  const [content, homepage] = await Promise.all([
    api('content'),
    fetch('/', { cache: 'no-store' }).then(response => {
      if (!response.ok) throw new Error('Could not load original site copy. Try again shortly.');
      return response.text();
    }),
  ]);
  published = content;
  const original = new DOMParser().parseFromString(homepage, 'text/html');
  renderWorkspace(original);
  $('password').value = '';
  $('account').hidden = true;
  $('workspace').hidden = false;
  message('publish-status', currentStatus());
}

function renderWorkspace(original) {
  $('sections').replaceChildren();
  $('panels').replaceChildren();
  for (const image of images.values()) if (image.previewUrl) URL.revokeObjectURL(image.previewUrl);
  images.clear();
  fields.length = 0;
  portfolio.length = 0;
  dirty = false;
  $('publish').disabled = true;

  const panel = (title, hint) => {
    const nav = element('button');
    nav.type = 'button';
    const index = $('sections').children.length;
    nav.append(element('span', '', String(index + 1).padStart(2, '0')), title);
    const section = element('section', 'content-panel panel');
    section.id = `section-${index}`;
    section.hidden = index !== 0;
    section.append(element('h2', '', title), element('p', 'section-help', hint));
    nav.setAttribute('aria-controls', section.id);
    nav.setAttribute('aria-current', String(index === 0));
    nav.onclick = () => activate(section);
    $('sections').append(nav);
    $('panels').append(section);
    return section;
  };

  for (const [title, entries] of copyGroups) {
    const section = panel(title, 'Edit the text below. Clear a field to restore its original wording.');
    const group = element('div', 'fields');
    for (const [key, label, selector, attribute, fallback] of entries) {
      const target = selector && original.querySelector(selector);
      const originalValue = fallback ?? (attribute ? target?.getAttribute(attribute) : target?.textContent?.trim()) ?? '';
      group.append(textField(key, label, originalValue));
    }
    section.append(group);
  }
  for (const [title, slots, hint] of [
    ['Services & Reel', serviceSlots, 'Each still is used in the reel, service card and menu. Video links add a Play video button to the reel.'],
    ['Web & print menus', menuSlots, 'Edit the entries in the Web Design & Development and Print Design header menus. Upload a thumbnail to replace the illustrated one.'],
    ['Client logos', logoSlots, 'Replace the sample logos with approved client artwork. Add the client name for screen readers.'],
  ]) {
    const section = panel(title, hint);
    for (const slot of slots) {
      const detail = element('details');
      const title = element('summary', '', published.media[slot.id]?.title || published.media[slot.id]?.name || slot.label);
      if (slot.category) title.append(element('small', '', slot.category));
      const group = element('div', 'fields');
      for (const [key, label, fallback] of slot.fields) group.append(textField(key, label, fallback, slot.id));
      group.append(imageField(slot.id));
      if (!slot.id.startsWith('client-') && slot.video !== false) group.append(videoField(slot.id));
      detail.append(title, group);
      section.append(detail);
    }
    if (title === 'Services & Reel') portfolioPanel(panel('Portfolio',
      'Add your projects one by one. Each needs a title; add a description, a thumbnail image and a video link, and choose whether the video is vertical or horizontal. The portfolio stays empty until you publish projects.'));
  }
}

function portfolioPanel(section) {
  const list = element('div', 'portfolio-list');
  const empty = element('p', 'portfolio-empty', 'No projects yet. Choose Add project to create the first one.');
  const add = element('button', 'primary add-project', '+ Add project');
  add.type = 'button';
  const refresh = () => {
    empty.hidden = portfolio.length > 0;
    add.disabled = portfolio.length >= maxPortfolioItems;
    portfolio.forEach((item, index) => {
      item.number.textContent = String(index + 1).padStart(2, '0');
      item.up.disabled = index === 0;
      item.down.disabled = index === portfolio.length - 1;
    });
  };
  const create = (data, open) => {
    const item = { id: data.id || crypto.randomUUID(), image: { key: data.image, file: null, previewUrl: null } };
    const detail = element('details', 'portfolio-item');
    detail.open = open;
    const summary = element('summary');
    item.number = element('small', 'item-number');
    const heading = element('span', '', data.title || 'Untitled project');
    const badge = element('small');
    summary.append(item.number, heading, badge);
    const group = element('div', 'fields');

    const titleLabel = element('label', '', 'Title');
    item.title = element('input');
    item.title.maxLength = 200;
    item.title.value = data.title || '';
    item.title.placeholder = 'Project title';
    titleLabel.append(item.title);

    const descriptionLabel = element('label', '', 'Description');
    item.description = element('textarea');
    item.description.rows = 3;
    item.description.maxLength = 2000;
    item.description.value = data.description || '';
    item.description.placeholder = 'A short line about the project';
    descriptionLabel.append(item.description);

    const formatLabel = element('label', '', 'Video format');
    item.format = element('select');
    for (const [value, name] of Object.entries(portfolioFormats)) {
      const option = element('option', '', name);
      option.value = value;
      item.format.append(option);
    }
    item.format.value = Object.hasOwn(portfolioFormats, data.format) ? data.format : 'horizontal';
    formatLabel.append(item.format);

    const video = videoInput(data.video || '');
    item.video = video.input;

    const preview = imageControl(item.image, 'Replacement image (thumbnail)', 'Remove thumbnail', 'No thumbnail yet');
    const setFormat = () => {
      badge.textContent = portfolioFormats[item.format.value];
      preview.querySelector('.preview').dataset.format = item.format.value;
    };
    item.title.addEventListener('input', () => { heading.textContent = item.title.value.trim() || 'Untitled project'; changed(); });
    item.description.addEventListener('input', changed);
    item.format.addEventListener('change', () => { setFormat(); changed(); });

    const tools = element('div', 'item-tools');
    item.up = element('button', '', '↑ Move up');
    item.down = element('button', '', '↓ Move down');
    const remove = element('button', 'danger', 'Delete project');
    for (const button of [item.up, item.down, remove]) button.type = 'button';
    const move = offset => {
      const index = portfolio.indexOf(item);
      const target = index + offset;
      if (target < 0 || target >= portfolio.length) return;
      portfolio.splice(index, 1);
      portfolio.splice(target, 0, item);
      list.replaceChildren(...portfolio.map(entry => entry.node));
      refresh();
      changed();
    };
    item.up.onclick = () => move(-1);
    item.down.onclick = () => move(1);
    remove.onclick = () => {
      if (!confirm(`Delete “${item.title.value.trim() || 'Untitled project'}” from the portfolio?`)) return;
      if (item.image.previewUrl) URL.revokeObjectURL(item.image.previewUrl);
      portfolio.splice(portfolio.indexOf(item), 1);
      detail.remove();
      refresh();
      changed();
    };
    tools.append(item.up, item.down, remove);

    group.append(titleLabel, descriptionLabel, preview, video.group, formatLabel, tools);
    detail.append(summary, group);
    item.node = detail;
    portfolio.push(item);
    list.append(detail);
    setFormat();
    refresh();
    return item;
  };
  add.onclick = () => {
    const item = create({}, true);
    item.title.focus();
    changed();
  };
  for (const data of published.portfolio ?? []) create(data, false);
  refresh();
  section.append(empty, list, add);
}

function activate(section) {
  for (const sibling of $('panels').children) sibling.hidden = sibling !== section;
  for (const nav of $('sections').children) nav.setAttribute('aria-current', String(nav.getAttribute('aria-controls') === section.id));
}

function textField(key, title, fallback, slot) {
  const label = element('label', '', title);
  const multiline = fallback.length > 85 || /description|quote|introduction|answer/i.test(title);
  const input = element(multiline ? 'textarea' : 'input');
  if (multiline) input.rows = 3;
  input.maxLength = 2000;
  input.value = (slot ? published.media[slot]?.[key] : published.copy[key]) ?? fallback;
  input.placeholder = fallback;
  input.addEventListener('input', changed);
  label.append(input);
  fields.push({ key, slot, input, fallback });
  return label;
}

function imageField(slot) {
  const image = { key: published.media[slot]?.image, file: null, previewUrl: null };
  images.set(slot, image);
  return imageControl(image, 'Replacement image', 'Restore default image', 'Default placeholder');
}

function imageControl(image, title, removeText, emptyText) {
  const area = element('div', 'media-box');
  const preview = element('figure', 'preview');
  const group = element('div', 'fields');
  const label = element('label', '', title);
  const input = element('input');
  input.type = 'file';
  input.accept = Object.values(imageTypes).join(',');
  const remove = element('button', '', removeText);
  remove.type = 'button';

  function show() {
    const src = image.previewUrl || imageUrl(image.key);
    const img = element('img');
    img.alt = 'Replacement image preview';
    img.loading = 'lazy';
    if (src) img.src = src;
    preview.replaceChildren(src ? img : emptyText);
    remove.disabled = !src;
  }
  input.onchange = () => {
    const file = input.files[0];
    if (!file) return;
    if (file.size > maxImageSize || !Object.values(imageTypes).includes(file.type)) {
      input.value = '';
      message('publish-status', 'Choose a JPG, PNG, WebP or GIF image up to 5 MB.', true);
      return;
    }
    if (image.previewUrl) URL.revokeObjectURL(image.previewUrl);
    image.file = file;
    image.previewUrl = URL.createObjectURL(file);
    show();
    changed();
  };
  remove.onclick = () => {
    if (image.previewUrl) URL.revokeObjectURL(image.previewUrl);
    Object.assign(image, { key: undefined, file: null, previewUrl: null });
    input.value = '';
    show();
    changed();
  };
  label.append(input);
  group.append(label, element('p', 'field-hint', 'JPG, PNG, WebP or GIF · up to 5 MB'), remove);
  area.append(preview, group);
  show();
  return area;
}

function videoField(slot) {
  const { group, input } = videoInput(published.media[slot]?.video || '');
  fields.push({ key: 'video', slot, input, fallback: '' });
  return group;
}

function videoInput(value) {
  const group = element('div', 'fields');
  const label = element('label', '', 'Video link');
  const input = element('input');
  input.type = 'url';
  input.maxLength = 2048;
  input.placeholder = 'https://…';
  input.value = value;
  const preview = element('a', 'video-preview', 'Open video link ↗');
  preview.target = '_blank';
  preview.rel = 'noopener noreferrer';
  const refresh = () => {
    const url = input.value.trim();
    const valid = Boolean(videoSource(url));
    preview.hidden = !valid;
    if (valid) preview.href = url;
    input.setAttribute('aria-invalid', String(Boolean(url) && !valid));
  };
  input.addEventListener('input', () => { refresh(); changed(); });
  refresh();
  label.append(input);
  group.append(label, element('p', 'field-hint', 'YouTube (including Shorts), Vimeo or a direct HTTPS MP4/WebM link.'), preview);
  return { group, input };
}

function showProblem(input, text) {
  activate(input.closest('.content-panel'));
  input.closest('details').open = true;
  input.focus();
  message('publish-status', text, true);
}

async function publish() {
  if (busy || !dirty) return;
  const data = { revision: published.revision, copy: {}, media: {}, portfolio: [] };
  for (const item of portfolio) {
    const video = item.video.value.trim();
    if (!item.title.value.trim()) return showProblem(item.title, 'Give every portfolio project a title, or delete the empty project.');
    if (video && !videoSource(video)) return showProblem(item.video, 'Use a YouTube, Vimeo or direct HTTPS MP4/WebM video link.');
  }
  for (const { slot, key, input, fallback } of fields) {
    const value = input.value.trim();
    if (key === 'video' && value && !videoSource(value)) return showProblem(input, 'Use a YouTube, Vimeo or direct HTTPS MP4/WebM video link.');
    if (value && value !== fallback) {
      const target = slot ? (data.media[slot] ??= {}) : data.copy;
      target[key] = value;
    }
  }
  busy = true;
  $('publish').disabled = true;
  $('signout').disabled = true;
  $('panels').inert = true;
  try {
    for (const [slot, image] of images) {
      if (image.file) {
        message('publish-status', 'Uploading replacement images…');
        const { key } = await api('images', {
          method: 'POST', headers: { ...editorHeaders, 'Content-Type': image.file.type }, body: image.file,
        });
        image.key = key;
        image.file = null;
      }
      if (image.key) (data.media[slot] ??= {}).image = image.key;
    }
    for (const item of portfolio) {
      if (item.image.file) {
        message('publish-status', 'Uploading portfolio thumbnails…');
        const { key } = await api('images', {
          method: 'POST', headers: { ...editorHeaders, 'Content-Type': item.image.file.type }, body: item.image.file,
        });
        item.image.key = key;
        item.image.file = null;
      }
      const description = item.description.value.trim();
      const video = item.video.value.trim();
      data.portfolio.push({
        id: item.id, title: item.title.value.trim(), format: item.format.value,
        ...(description ? { description } : {}),
        ...(item.image.key ? { image: item.image.key } : {}),
        ...(video ? { video } : {}),
      });
    }
    message('publish-status', 'Publishing your changes…');
    published = await api('content', {
      method: 'PUT', headers: { ...editorHeaders, 'Content-Type': 'application/json' }, body: JSON.stringify(data),
    });
    dirty = false;
    message('publish-status', `Changes are live for this site. ${currentStatus()}`);
  } catch (error) {
    message('publish-status', error.message, true);
  } finally {
    busy = false;
    $('publish').disabled = !dirty;
    $('signout').disabled = false;
    $('panels').inert = false;
  }
}

$('login').onsubmit = event => {
  event.preventDefault();
  accountAction(async () => {
    await login($('email').value.trim().toLowerCase(), $('password').value);
    await openEditor();
  });
};
$('setup').onclick = () => accountAction(async () => {
  const email = $('email');
  const password = $('password');
  if (!email.reportValidity() || !password.reportValidity()) return;
  if (password.value.length < 8) throw new Error('Choose a password with at least eight characters.');
  const settings = await getSettings();
  if (settings.disableSignup || settings.autoconfirm) throw new Error('Self-setup is unavailable. Use your existing login or an invitation from the site owner.');
  await api('setup', {
    method: 'POST', headers: { ...editorHeaders, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.value }),
  });
  await signup(email.value.trim().toLowerCase(), password.value);
  password.value = '';
  message('account-status', 'Check your inbox for a confirmation link. Open it to finish setting up access.');
});
$('forgot').onclick = () => accountAction(async () => {
  if (!$('email').reportValidity()) return;
  await requestPasswordRecovery($('email').value.trim().toLowerCase());
  message('account-status', 'If this address has an account, check your inbox for a reset link.');
});
$('set-password').onsubmit = event => {
  event.preventDefault();
  accountAction(async () => {
    if (invite) await acceptInvite(invite, $('new-password').value);
    else await updateUser({ password: $('new-password').value });
    $('new-password').value = '';
    invite = undefined;
    await openEditor();
  });
};
$('signout').onclick = async () => {
  if (dirty) {
    message('publish-status', 'There are unpublished changes. Publish them or reload the page to discard them before signing out.', true);
    return;
  }
  try { await logout(); signedOut(); }
  catch (error) { message('publish-status', error.message, true); }
};
$('publish').onclick = publish;
window.addEventListener('beforeunload', event => {
  if (!dirty) return;
  event.preventDefault();
  event.returnValue = '';
});

try {
  const callback = await handleAuthCallback();
  if (callback?.type === 'invite' || callback?.type === 'recovery') {
    invite = callback.type === 'invite' ? callback.token : undefined;
    $('account-title').textContent = callback.type === 'invite' ? 'Accept your invitation' : 'Reset your password';
    $('set-password').hidden = false;
    message('account-status', 'Choose a password with at least eight characters.');
  } else {
    try { await getUser(); await openEditor(); }
    catch (error) { signedOut(error.message === 'Sign in to open the editor.' ? 'First time here? Enter your approved email and choose Set up access.' : error.message); }
  }
} catch (error) {
  signedOut(error.message, true);
}
