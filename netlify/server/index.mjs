import { createHash, randomUUID } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { and, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/netlify-db';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { getCookie } from 'hono/cookie';
import { siteContent } from '../../db/schema.ts';
import { imageTypes, imageUrl, maxImageSize } from '../../public/assets/catalog.mjs';
import { detectImage, validateContent } from './content.mjs';

const app = new Hono().basePath('/api/editor');
const database = drizzle();
const store = () => getStore({ name: 'site-editor-images', consistency: 'strong' });
const owner = 'f07cc32e83ffd8379ea06f9b42594813b27eac800ed23573d3c564b39a2d641f';
const identity = 'https://chillout-prod.netlify.app/.netlify/identity/user';
const fingerprint = email => createHash('sha256').update(email.trim().toLowerCase()).digest('hex');

app.use('*', async (context, next) => {
  context.header('X-Content-Type-Options', 'nosniff');
  context.header('Cache-Control', 'no-store');
  await next();
});

async function authorize(context, next) {
  const cookie = getCookie(context, 'nf_jwt');
  if (!cookie) return context.json({ error: 'Sign in to open the editor.' }, 401);
  const response = await fetch(identity, {
    headers: { Authorization: `Bearer ${cookie}` },
    redirect: 'error', signal: AbortSignal.timeout(6000),
  });
  if (response.status === 401 || response.status === 403) {
    return context.json({ error: 'Your session has expired. Sign in again.' }, 401);
  }
  if (!response.ok) return context.json({ error: 'Sign-in verification is temporarily unavailable.' }, 503);
  const user = await response.json();
  const email = typeof user.email === 'string' ? user.email : '';
  if (!user.confirmed_at || !(user.confirmation_sent_at || user.invited_at) || fingerprint(email) !== owner) {
    return context.json({ error: 'This verified account is not authorized to publish.' }, 403);
  }
  await next();
}

async function sameSiteWrite(context, next) {
  if (context.req.header('X-Editor-Request') !== '1' || context.req.header('Sec-Fetch-Site') === 'cross-site') {
    return context.json({ error: 'Open the editor on this site to make changes.' }, 403);
  }
  await next();
}

const limit = maxSize => bodyLimit({
  maxSize, onError: context => context.json({ error: 'This upload exceeds the size limit.' }, 413),
});

app.get('/session', authorize, context => context.json({ authorized: true }));

app.post('/setup', sameSiteWrite, limit(1024), async context => {
  const body = await context.req.json().catch(() => null);
  if (typeof body?.email !== 'string' || fingerprint(body.email) !== owner) {
    return context.json({ error: 'Use the approved publishing email to set up access.' }, 403);
  }
  return context.json({ allowed: true });
});

app.get('/content', async context => {
  const [published] = await database.select().from(siteContent).where(eq(siteContent.id, 1));
  return context.json(published ? {
    portfolio: [], ...published.content, revision: published.revision, publishedAt: published.publishedAt,
  } : { copy: {}, media: {}, portfolio: [], revision: 0, publishedAt: null });
});

app.put('/content', sameSiteWrite, authorize, limit(2 * 1024 * 1024), async context => {
  const input = validateContent(await context.req.json().catch(() => null));
  if (!input) return context.json({ error: 'Check the text, images, video links and portfolio entries before publishing.' }, 400);
  const { revision, ...content } = input;
  const publishedAt = new Date();
  const next = { content, revision: revision + 1, publishedAt };
  const updated = revision === 0
    ? await database.insert(siteContent).values({ id: 1, ...next }).onConflictDoNothing().returning()
    : await database.update(siteContent).set(next)
      .where(and(eq(siteContent.id, 1), eq(siteContent.revision, revision))).returning();
  if (!updated.length) return context.json({ error: 'The site changed since you opened the editor. Copy any unsaved edits and reload before publishing.' }, 409);
  return context.json({ ...next.content, revision: next.revision, publishedAt });
});

app.post('/images', sameSiteWrite, authorize, limit(maxImageSize), async context => {
  const body = await context.req.arrayBuffer();
  const extension = detectImage(Buffer.from(body));
  if (!extension || context.req.header('Content-Type') !== imageTypes[extension]) {
    return context.json({ error: 'Choose a valid JPG, PNG, WebP, or GIF image.' }, 400);
  }
  const key = `${randomUUID()}.${extension}`;
  await store().set(key, body);
  return context.json({ key }, 201);
});

app.get('/images/:key', async context => {
  const key = context.req.param('key');
  if (!imageUrl(key)) return context.notFound();
  const image = await store().get(key, { type: 'stream' });
  if (!image) return context.notFound();
  context.header('Content-Type', imageTypes[key.split('.').at(-1)]);
  context.header('Cache-Control', 'public, max-age=31536000, immutable');
  return context.body(image);
});

app.onError((_error, context) => context.json({ error: 'The editor service is temporarily unavailable.' }, 503));

export default app;
