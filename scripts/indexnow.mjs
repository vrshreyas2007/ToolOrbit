import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const origin = 'https://toolorbitapp.pages.dev';
const key = process.env.INDEXNOW_KEY?.trim();
const [mode, ...paths] = process.argv.slice(2);

async function main() {
  if (mode === 'prepare' && !key) {
    console.log('INDEXNOW_KEY not configured; skipping verification file.');
    return;
  }
  if (!key || !/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
    throw new Error('Set INDEXNOW_KEY to a valid IndexNow key.');
  }
  if (mode === 'prepare') {
    // Next.js static export has already completed.
    await mkdir('out', { recursive: true });
    await writeFile(resolve('out', key + '.txt'), key, 'utf8');
    console.log('IndexNow verification file prepared.');
    return;
  }
  if (mode !== 'submit' || !paths.length) {
    throw new Error('Usage: node scripts/indexnow.mjs submit /updated-page [...]');
  }
  const urls = [...new Set(paths.map((path) => {
    const url = new URL(path, origin);
    if (url.origin !== origin || url.username || url.password || url.hash) {
      throw new Error('Only canonical ToolOrbit URLs without fragments are allowed: ' + path);
    }
    return url.href;
  }))];
  if (urls.length > 10000) throw new Error('Maximum 10,000 URLs per submission.');
  const keyLocation = origin + '/' + key + '.txt';
  const verification = await fetch(keyLocation, { redirect: 'error', signal: AbortSignal.timeout(15000) });
  if (!verification.ok || (await verification.text()).trim() !== key) {
    throw new Error('Live verification file not ready. Check the production deployment first.');
  }
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(origin).hostname, key, keyLocation, urlList: urls }),
    signal: AbortSignal.timeout(30000),
  });
  if (response.status === 200 || response.status === 202) {
    console.log('IndexNow accepted ' + urls.length + ' URL(s), HTTP ' + response.status + '. This does not guarantee indexing.');
    return;
  }
  throw new Error('IndexNow rejected submission (HTTP ' + response.status + '): ' + (await response.text()).slice(0, 300));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
