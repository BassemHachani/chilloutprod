import {
  copyGroups, imageUrl, maxPortfolioItems, portfolioFormats, portfolioId, slots, videoSource,
} from '../../public/assets/catalog.mjs';

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = value => typeof value === 'string' && value.length <= 2000 && !value.includes('\0');

export function validateContent(input) {
  if (!record(input) || !Number.isSafeInteger(input.revision) || input.revision < 0 ||
      !record(input.copy) || !record(input.media)) return null;
  const copy = {};
  const media = {};
  const copyKeys = new Set(copyGroups.flatMap(([, fields]) => fields.map(([key]) => key)));
  for (const [key, value] of Object.entries(input.copy)) {
    if (!copyKeys.has(key) || !text(value)) return null;
    copy[key] = value;
  }
  for (const [id, fields] of Object.entries(input.media)) {
    const slot = slots.find(entry => entry.id === id);
    if (!slot || !record(fields)) return null;
    const allowedText = new Set(slot.fields.map(([key]) => key));
    for (const [key, value] of Object.entries(fields)) {
      const valid = key === 'image' ? imageUrl(value)
        : key === 'video' ? !id.startsWith('client-') && slot.video !== false && videoSource(value)
        : allowedText.has(key) && text(value);
      if (!valid) return null;
    }
    if (Object.keys(fields).length) media[id] = fields;
  }
  const portfolio = validatePortfolio(input.portfolio ?? []);
  if (!portfolio) return null;
  return { revision: input.revision, copy, media, portfolio };
}

function validatePortfolio(items) {
  if (!Array.isArray(items) || items.length > maxPortfolioItems) return null;
  const ids = new Set();
  const result = [];
  for (const item of items) {
    if (!record(item) || !portfolioId(item.id) || ids.has(item.id)) return null;
    ids.add(item.id);
    const allowed = new Set(['id', 'title', 'description', 'image', 'video', 'format']);
    if (Object.keys(item).some(key => !allowed.has(key))) return null;
    if (!text(item.title) || !item.title.trim() || item.title.length > 200) return null;
    if (item.description !== undefined && !text(item.description)) return null;
    if (item.image !== undefined && !imageUrl(item.image)) return null;
    if (item.video !== undefined && !videoSource(item.video)) return null;
    if (!Object.hasOwn(portfolioFormats, item.format)) return null;
    result.push({
      id: item.id, title: item.title, format: item.format,
      ...(item.description ? { description: item.description } : {}),
      ...(item.image ? { image: item.image } : {}),
      ...(item.video ? { video: item.video } : {}),
    });
  }
  return result;
}

export function detectImage(bytes) {
  if (bytes.length < 12) return null;
  const prefix = bytes.subarray(0, 8).toString('hex');
  if (prefix.startsWith('ffd8ff')) return 'jpg';
  if (prefix === '89504e470d0a1a0a') return 'png';
  const name = bytes.toString('ascii', 0, 6);
  if (name === 'GIF87a' || name === 'GIF89a') return 'gif';
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}
