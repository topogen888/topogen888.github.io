import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mountResults } from '../public/results-gallery.js';
import { mountMoreResults } from '../public/more-results.js';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const media = resolve(site, 'public/media');
const manifest = JSON.parse(readFileSync(resolve(media, 'manifest.json'), 'utf8'));
const tick = () => new Promise(resolve => setImmediate(resolve));

test('More Results links all 20 titled videos and JPEG posters in both entries', () => {
  const examples = [
    ['bi_block2', 'Block1'], ['bi_block3', 'Block2'],
    ['bi_build', 'Build1'], ['bi_build2', 'Build2'],
    ['bi_debuild', 'Debuild1'], ['bi_debuild2', 'Debuild2'], ['bi_debuild3', 'Debuild3'],
    ['bi_knock', 'Knock1'], ['bi_knock2', 'Knock2'], ['bi_knock3', 'Knock3'], ['bi_knock4', 'Knock4'], ['bi_knock5', 'Knock5'],
    ['bi_pour', 'Pour1'], ['bi_pour2', 'Pour2'],
    ['bi_rebuild', 'Rebuild1'], ['bi_rebuild2', 'Rebuild2'],
    ['bi_stir', 'Stir1'], ['bi_stir2', 'Stir2'], ['bi_stir3', 'Stir3'],
    ['bi_sweep2', 'Sweep1'],
  ];
  const directory = resolve(media, 'more-results');
  assert.deepEqual(readdirSync(directory).sort(), examples.flatMap(([stem]) => [`${stem}.mp4`, `${stem}.jpg`]).sort());
  for (const [stem] of examples) {
    const video = readFileSync(resolve(directory, `${stem}.mp4`));
    assert.ok(video.length > 0);
    assert.equal(video.toString('ascii', 4, 8), 'ftyp');
    const poster = readFileSync(resolve(directory, `${stem}.jpg`));
    assert.equal(poster.subarray(0, 3).toString('hex'), 'ffd8ff');
    assert.equal(poster.subarray(-2).toString('hex'), 'ffd9');
  }
  for (const [file, base] of [['index.html', 'public/'], ['app/page.tsx', '']]) {
    const source = readFileSync(resolve(site, file), 'utf8');
    assert.match(source, /<section id="comparison"[\s\S]*?<\/section>\s*<section id="more-results"/);
    const section = source.match(/<section id="more-results"[\s\S]*?<\/section>/)[0];
    assert.match(section, /class(?:Name)?="section"/);
    assert.match(section, /class(?:Name)?="page-shell"/);
    assert.match(section, /class(?:Name)?="section-heading more-results-heading"/);
    assert.match(section, /<span>06<\/span><h2>More Results<\/h2>/);
    assert.match(source, file.endsWith('.html') ? /<a href="#more-results">More Results<\/a>/ : /\['More Results', '#more-results'\]/);
    assert.match(section, file.endsWith('.html') ? /data-more-results-toggle/ : /<MoreResultsToggle \/>/);
    assert.ok(!/<(?:details|select)\b|\bhidden\b|\bautoplay\b/i.test(section));
    const cards = [...section.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)];
    assert.equal(cards.length, 20);
    for (const [index, [stem, title]] of examples.entries()) {
      const card = cards[index][1];
      assert.ok(card.indexOf(`<h3>${title}</h3>`) < card.indexOf('<video '));
      assert.ok(card.includes(`<h3>${title}</h3>`));
      const video = card.match(/<video\b[^>]*>/)[0];
      assert.ok(video.includes(`src="${base}media/more-results/${stem}.mp4"`));
      assert.ok(video.includes(`poster="${base}media/more-results/${stem}.jpg"`));
      for (const attr of ['controls', 'muted', 'loop', 'playsinline']) assert.match(video.toLowerCase(), new RegExp(`\\b${attr}\\b`));
      assert.match(video, /preload="none"/);
      assert.match(video, new RegExp(`aria-label="${title}"`));
    }
    assert.ok(source.includes(`${base}images/comparison-table.png?v=20261207`));
  }
});

function moreResultsFixture() {
  class Button extends EventTarget {
    textContent = 'Play all';
    attributes = { 'aria-pressed': 'false' };
    setAttribute(name, value) { this.attributes[name] = value; }
    getAttribute(name) { return this.attributes[name]; }
  }
  class Video extends EventTarget {
    muted = false;
    paused = true;
    plays = 0;
    rejectPlayback = false;
    play() {
      assert.equal(this.muted, true);
      this.plays++;
      if (this.rejectPlayback) return Promise.reject(new Error('NotAllowedError'));
      this.paused = false;
      this.dispatchEvent(new Event('play'));
      return Promise.resolve();
    }
    pause() {
      this.paused = true;
      this.dispatchEvent(new Event('pause'));
    }
  }
  const button = new Button();
  const videos = Array.from({ length: 20 }, () => new Video());
  const cleanup = mountMoreResults({ querySelector: () => button, querySelectorAll: () => videos });
  return { button, videos, cleanup, click: () => button.dispatchEvent(new Event('click')) };
}

test('More Results plays and pauses all 20 muted clips and tracks native controls', async () => {
  const f = moreResultsFixture();
  try {
    assert.ok(f.videos.every(video => video.plays === 0));
    f.click();
    await tick();
    assert.ok(f.videos.every(video => !video.paused && video.muted && video.plays === 1));
    assert.equal(f.button.textContent, 'Pause all');
    assert.equal(f.button.getAttribute('aria-pressed'), 'true');
    f.click();
    assert.ok(f.videos.every(video => video.paused));
    assert.equal(f.button.textContent, 'Play all');
    await f.videos[0].play();
    assert.equal(f.button.textContent, 'Pause all');
    f.click();
    assert.ok(f.videos.every(video => video.paused));
    f.click();
    f.videos.forEach(video => video.pause());
    assert.equal(f.button.textContent, 'Play all');
  } finally { f.cleanup(); }
  const plays = f.videos.map(video => video.plays);
  f.click();
  assert.deepEqual(f.videos.map(video => video.plays), plays);
  assert.ok(f.videos.every(video => video.paused));
});

test('More Results recovers from rejected playback and permits immediate pause', async () => {
  const f = moreResultsFixture();
  try {
    f.videos.forEach(video => { video.rejectPlayback = true; });
    f.click();
    await tick();
    assert.equal(f.button.textContent, 'Play all');
    assert.equal(f.button.getAttribute('aria-pressed'), 'false');
    f.videos.forEach(video => { video.rejectPlayback = false; });
    f.click();
    f.click();
    await tick();
    assert.ok(f.videos.every(video => video.paused));
    assert.equal(f.button.textContent, 'Play all');
    f.videos[1].rejectPlayback = true;
    f.click();
    await tick();
    assert.equal(f.button.textContent, 'Pause all');
    assert.equal(f.videos.filter(video => !video.paused).length, 19);
    f.click();
    assert.ok(f.videos.every(video => video.paused));
  } finally { f.cleanup(); }
  assert.equal(typeof mountMoreResults(null), 'function');
});

test('all scene recordings have matching viewer metadata and both entries share the PDF abstract', () => {
  for (const asset of manifest.assets.filter(a => a.path.endsWith('.viser'))) {
    assert.equal(asset.scene.version, '1.0.24');
    assert.equal(asset.scene.representation, 'point-cloud');
    assert.ok(asset.scene.duration > 0);
    for (const key of ['cameraPosition', 'cameraLookAt', 'cameraUp']) {
      assert.equal(asset.scene[key].length, 3);
      assert.ok(asset.scene[key].every(Number.isFinite));
    }
  }
  const html = readFileSync(resolve(site, 'index.html'), 'utf8');
  const react = readFileSync(resolve(site, 'app/page.tsx'), 'utf8');
  const normalize = text => text.trim().replace(/\s+/g, ' ');
  const original = html.match(/<p class="body-copy">([\s\S]*?)<\/p>/)[1];
  assert.equal(normalize(original), normalize(react.match(/<p className="body-copy">([\s\S]*?)<\/p>/)[1]));
  assert.match(original, /^Imitation learning \(IL\)/);
  assert.match(original, /both simulation and real-world environments\.$/);
});

test('paper diagrams use animated GIFs with static reduced-motion fallbacks', () => {
  const html = readFileSync(resolve(site, 'index.html'), 'utf8');
  const react = readFileSync(resolve(site, 'app/page.tsx'), 'utf8');
  for (const name of ['overview', 'method-pipeline']) {
    assert.ok(existsSync(resolve(site, `public/images/${name}.png`)));
    assert.ok(existsSync(resolve(site, `public/images/${name}-animated.gif`)));
    assert.match(html, new RegExp(`prefers-reduced-motion: reduce[\\s\\S]*?${name}\\.png[\\s\\S]*?${name}-animated\\.gif`));
    assert.match(react, new RegExp(`prefers-reduced-motion: reduce[\\s\\S]*?${name}\\.png[\\s\\S]*?${name}-animated\\.gif`));
  }
});

test('category, task, and example selection start all non-temporal videos muted', async () => {
  const previousDocument = globalThis.document;
  const previousFetch = globalThis.fetch;
  globalThis.document = { activeElement: null, addEventListener() {} };
  globalThis.fetch = async () => ({ ok: true, json: async () => manifest });
  const handlers = {};
  let plays = 0;
  const clip = { muted: false, play() { assert.equal(this.muted, true); plays++; return Promise.resolve(); }, pause() {}, load() {}, removeAttribute() {} };
  const root = {
    innerHTML: '', contains: () => false, querySelectorAll: () => [clip, clip, clip], querySelector: () => null,
    addEventListener: (event, callback) => { handlers[event] = callback; }, replaceChildren() {},
  };
  try {
    const cleanup = mountResults(root);
    await tick();
    assert.equal(plays, 0);
    handlers.click({ target: { closest: () => ({ dataset: { mode: 'generation' } }) } });
    assert.equal(plays, 3);
    handlers.change({ target: { dataset: { choice: 'low' }, value: '1' } });
    assert.equal(plays, 6);
    handlers.click({ target: { closest: () => ({ dataset: { task: 'bread' } }) } });
    assert.equal(plays, 9);
    cleanup();
  } finally {
    globalThis.document = previousDocument;
    globalThis.fetch = previousFetch;
  }
});

test('all 320 source assets and 216 video posters exist', () => {
  assert.equal(manifest.assets.length, 320);
  assert.equal(new Set(manifest.assets.map(a => a.path)).size, 320);
  assert.equal(manifest.assets.filter(a => a.poster).length, 216);
  for (const asset of manifest.assets) {
    assert.match(asset.path, /^[a-zA-Z0-9_./-]+$/);
    assert.ok(!asset.path.split('/').includes('..'));
    assert.equal(statSync(resolve(media, asset.path)).size, asset.bytes);
    if (asset.path.endsWith('.mp4')) {
      assert.equal(asset.codec, 'h264');
      assert.ok(asset.duration > 0 && asset.width > 0 && asset.height > 0);
      assert.ok(existsSync(resolve(media, asset.poster)));
    }
  }
});

test('gallery renders every task/category/example with valid static and preview URLs', async () => {
  // Rendering/event unit test, without driving a browser or downloading video bodies.
  const previousDocument = globalThis.document;
  const previousFetch = globalThis.fetch;
  globalThis.document = { activeElement: null, addEventListener() {} };
  try {
    for (const base of ['public/media/', 'media/']) {
      globalThis.fetch = async (url) => {
        assert.equal(url, base + 'manifest.json');
        return { ok: true, json: async () => manifest };
      };
      const handlers = {};
      const root = {
        innerHTML: '', contains: () => false, querySelectorAll: () => [], querySelector: () => null,
        addEventListener: (event, callback) => { handlers[event] = callback; },
        replaceChildren() { this.innerHTML = ''; },
      };
      const cleanup = mountResults(root, base);
      await tick();
      const seen = new Set();
      const check = () => {
        assert.ok(!root.innerHTML.includes('not available'));
        assert.ok(!root.innerHTML.includes('undefined'));
        assert.ok(!/<video[^>]*autoplay/.test(root.innerHTML));
        assert.ok(!root.innerHTML.includes('<details'));
        for (const [, options] of root.innerHTML.matchAll(/<select[^>]*>([\s\S]*?)<\/select>/g)) {
          const numbers = [...options.matchAll(/<option[^>]*>(\d+)<\/option>/g)].map(match => Number(match[1]));
          assert.deepEqual(numbers, numbers.map((_, i) => i + 1));
        }
        if (root.innerHTML.includes('class="temporal-layout"')) {
          assert.match(root.innerHTML, /<iframe /);
          const source = root.innerHTML.match(/<iframe src="([^"]+)"/)[1].replaceAll('&amp;', '&');
          const viewer = new URL(source, 'http://localhost/');
          assert.match(viewer.pathname, /\/viser\/index.html$/);
          assert.ok(existsSync(resolve(site, 'public/viser/index.html')));
          assert.ok(existsSync(resolve(site, 'public/viser', viewer.searchParams.get('playbackPath'))));
          assert.equal(viewer.searchParams.get('initialCameraPosition').split(',').length, 3);
        }
        const videoCount = [...root.innerHTML.matchAll(/<video /g)].length;
        assert.equal([...root.innerHTML.matchAll(/preload="none"/g)].length, videoCount);
        assert.equal([...root.innerHTML.matchAll(/aria-pressed="true"/g)].length, 2);
        for (const [, link] of root.innerHTML.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
          if (!link.startsWith(base)) continue;
          const relative = decodeURIComponent(link.slice(base.length));
          assert.ok(existsSync(resolve(media, relative)), `Broken link: ${link}`);
          seen.add(relative);
        }
      };
      const click = (dataset) => {
        handlers.click({ target: { closest: () => ({ dataset, classList: { contains: () => false } }) } });
        check();
      };
      check();
      for (const task of manifest.tasks) {
        click({ task });
        for (const mode of ['temporal', 'generation', 'appearance', 'policy']) {
          click({ mode });
          const selects = [...root.innerHTML.matchAll(/<select data-choice="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)];
          for (const [, choice, options] of selects) {
            for (const [, value] of options.matchAll(/<option value="([^"]+)"/g)) {
              handlers.change({ target: { dataset: { choice }, value } });
              check();
            }
          }
        }
      }
      for (const asset of manifest.assets) assert.ok(seen.has(asset.path), `Unreachable asset: ${asset.path}`);
      cleanup();
      assert.equal(root.innerHTML, '');
    }
  } finally {
    globalThis.document = previousDocument;
    globalThis.fetch = previousFetch;
  }
});

test('failed manifest requests show a readable error', async () => {
  const previousDocument = globalThis.document;
  const previousFetch = globalThis.fetch;
  globalThis.document = { addEventListener() {} };
  globalThis.fetch = async () => ({ ok: false });
  const root = { innerHTML: '', addEventListener() {}, querySelectorAll: () => [], replaceChildren() {} };
  try {
    const cleanup = mountResults(root);
    await tick();
    assert.match(root.innerHTML, /Results could not be loaded/);
    cleanup();
  } finally {
    globalThis.document = previousDocument;
    globalThis.fetch = previousFetch;
  }
});
