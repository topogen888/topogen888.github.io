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
      assert.ok(video.includes(`src="${base}media/more-results/${stem}.mp4?v=20261207-opt"`));
      assert.ok(video.includes(`poster="${base}media/more-results/${stem}.jpg?v=20261207-opt"`));
      for (const attr of ['controls', 'muted', 'loop', 'playsinline']) assert.match(video.toLowerCase(), new RegExp(`\\b${attr}\\b`));
      assert.match(video, /preload="none"/);
      assert.match(video, new RegExp(`aria-label="${title}"`));
    }
    assert.ok(source.includes(`${base}images/comparison-table.png?v=20261207`));
  }
  assert.match(readFileSync(resolve(site, 'index.html'), 'utf8'), /static-gallery\.js\?v=20261207-opt/);
  assert.match(readFileSync(resolve(site, 'public/static-gallery.js'), 'utf8'), /more-results\.js\?v=20261207-opt/);
});

// Inspect container metadata directly so this suite needs no globally installed ffprobe.
function boxes(buffer, start = 0, end = buffer.length) {
  const result = [];
  while (start < end) {
    assert.ok(start + 8 <= end, 'Truncated MP4 box header');
    let size = buffer.readUInt32BE(start);
    let header = 8;
    if (size === 1) { size = Number(buffer.readBigUInt64BE(start + 8)); header = 16; }
    if (size === 0) size = end - start;
    assert.ok(size >= header && start + size <= end, 'Invalid MP4 box size');
    result.push({ type: buffer.toString('ascii', start + 4, start + 8), start, data: start + header, end: start + size });
    start += size;
  }
  return result;
}

function jpegDimensions(buffer) {
  let offset = 2;
  while (offset < buffer.length) {
    assert.equal(buffer[offset++], 0xff);
    const marker = buffer[offset++];
    const length = buffer.readUInt16BE(offset);
    if ([0xc0, 0xc1, 0xc2].includes(marker)) {
      return [buffer.readUInt16BE(offset + 5), buffer.readUInt16BE(offset + 3)];
    }
    assert.notEqual(marker, 0xda, 'Missing JPEG dimensions before scan');
    offset += length;
  }
  assert.fail('Missing JPEG frame');
}

test('More Results is lightweight faststart H.264 at 270脳422 and 15fps with no audio and unchanged speed', () => {
  const originalDurations = {
    bi_block2: 21.9, bi_block3: 33.1, bi_build: 35.9, bi_build2: 35.4,
    bi_debuild: 35.7, bi_debuild2: 36, bi_debuild3: 35.3,
    bi_knock: 32, bi_knock2: 52, bi_knock3: 54, bi_knock4: 54.45, bi_knock5: 64.9,
    bi_pour: 33, bi_pour2: 43.8, bi_rebuild: 30, bi_rebuild2: 42,
    bi_stir: 37, bi_stir2: 56, bi_stir3: 63, bi_sweep2: 45,
  };
  let total = 0;
  for (const [stem, duration] of Object.entries(originalDurations)) {
    const buffer = readFileSync(resolve(media, 'more-results', `${stem}.mp4`));
    total += buffer.length;
    const top = boxes(buffer);
    const moov = top.find(box => box.type === 'moov');
    const mdat = top.find(box => box.type === 'mdat');
    assert.ok(moov && mdat && moov.end <= mdat.start, `${stem}: faststart`);
    const children = box => boxes(buffer, box.data, box.end);
    const child = (box, type) => {
      const found = children(box).find(box => box.type === type);
      assert.ok(found, `${stem}: missing ${type}`);
      return found;
    };
    const tracks = children(moov).filter(box => box.type === 'trak');
    assert.equal(tracks.length, 1, `${stem}: only a video track`);
    const mdia = child(tracks[0], 'mdia');
    assert.equal(buffer.toString('ascii', child(mdia, 'hdlr').data + 8, child(mdia, 'hdlr').data + 12), 'vide');
    const mdhd = child(mdia, 'mdhd');
    assert.equal(buffer[mdhd.data], 0);
    const timescale = buffer.readUInt32BE(mdhd.data + 12);
    const seconds = buffer.readUInt32BE(mdhd.data + 16) / timescale;
    assert.ok(Math.abs(seconds - duration) <= 1 / 15 + 0.01, `${stem}: preserved duration`);
    const stbl = child(child(mdia, 'minf'), 'stbl');
    const stsd = child(stbl, 'stsd');
    const entries = boxes(buffer, stsd.data + 8, stsd.end);
    assert.equal(entries.length, 1);
    const avc = entries[0];
    assert.equal(avc.type, 'avc1', `${stem}: H.264`);
    assert.deepEqual([buffer.readUInt16BE(avc.data + 24), buffer.readUInt16BE(avc.data + 26)], [270, 422]);
    assert.ok(boxes(buffer, avc.data + 78, avc.end).some(box => box.type === 'avcC'), 'H.264 decoder configuration');
    const stts = child(stbl, 'stts');
    const count = buffer.readUInt32BE(stts.data + 4);
    for (let i = 0; i < count; i++) assert.equal(timescale / buffer.readUInt32BE(stts.data + 12 + i * 8), 15);
    const poster = readFileSync(resolve(media, 'more-results', `${stem}.jpg`));
    assert.deepEqual(jpegDimensions(poster), [270, 422]);
    assert.ok(poster.length < 30_000, `${stem}: lightweight poster`);
  }
  assert.ok(total < 25_000_000, `More Results MP4 total: ${total} bytes`);
});

function moreResultsFixture({ reduced = false, observer = true } = {}) {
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
    throwPlayback = false;
    deferPlayback = false;
    resolvePlayback = null;
    play() {
      assert.equal(this.muted, true);
      this.plays++;
      if (this.throwPlayback) throw new Error('NotSupportedError');
      if (this.rejectPlayback) return Promise.reject(new Error('NotAllowedError'));
      if (this.deferPlayback) return new Promise(resolve => {
        this.resolvePlayback = () => { this.paused = false; this.dispatchEvent(new Event('play')); resolve(); };
      });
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
  const motion = new EventTarget();
  motion.matches = reduced;
  let intersection;
  let disconnected = false;
  const root = { querySelector: () => button, querySelectorAll: () => videos, ownerDocument: { defaultView: {
    matchMedia(query) { assert.equal(query, '(prefers-reduced-motion: reduce)'); return motion; },
    IntersectionObserver: observer ? class {
      constructor(callback, options) { intersection = callback; assert.equal(options.rootMargin, '0px'); }
      observe(target) { assert.equal(target, root); }
      disconnect() { disconnected = true; }
    } : undefined,
  } } };
  const cleanup = mountMoreResults(root);
  return {
    button, videos, cleanup, click: () => button.dispatchEvent(new Event('click')),
    viewport: visible => intersection([{ target: root, isIntersecting: visible }]),
    motion: reduced => { motion.matches = reduced; motion.dispatchEvent(new Event('change')); },
    disconnected: () => disconnected,
  };
}

test('More Results plays and pauses all 20 muted clips and tracks native controls', async () => {
  const f = moreResultsFixture({ observer: false });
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
    await tick();
    assert.equal(f.button.textContent, 'Play all');
  } finally { f.cleanup(); }
  const plays = f.videos.map(video => video.plays);
  f.click();
  assert.deepEqual(f.videos.map(video => video.plays), plays);
  assert.ok(f.videos.every(video => video.paused));
});

test('More Results recovers from rejected playback and permits immediate pause', async () => {
  const f = moreResultsFixture({ observer: false });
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

test('More Results autoplays only in view and preserves manual pause and play across scrolling', async () => {
  const f = moreResultsFixture();
  try {
    assert.ok(f.videos.every(video => video.plays === 0));
    f.viewport(false);
    assert.ok(f.videos.every(video => video.plays === 0));
    f.viewport(true);
    await tick();
    assert.ok(f.videos.every(video => !video.paused && video.muted && video.loop && video.playsInline));
    assert.equal(f.button.textContent, 'Pause all');
    f.viewport(false);
    assert.ok(f.videos.every(video => video.paused));
    assert.equal(f.button.textContent, 'Play all');
    f.viewport(true);
    await tick();
    f.click();
    f.viewport(false);
    f.viewport(true);
    await tick();
    assert.ok(f.videos.every(video => video.paused));
    assert.equal(f.button.getAttribute('aria-pressed'), 'false');
    f.click();
    await tick();
    f.viewport(false);
    assert.ok(f.videos.every(video => video.paused));
    f.viewport(true);
    await tick();
    assert.ok(f.videos.every(video => !video.paused));
  } finally { f.cleanup(); }
  assert.ok(f.disconnected());
  const plays = f.videos.map(video => video.plays);
  f.viewport(true);
  f.motion(false);
  f.click();
  assert.deepEqual(f.videos.map(video => video.plays), plays);
});

test('More Results respects reduced motion, its live changes, and explicit Play all', async () => {
  const f = moreResultsFixture({ reduced: true });
  try {
    f.viewport(true);
    await tick();
    assert.ok(f.videos.every(video => video.plays === 0));
    f.motion(false);
    await tick();
    assert.ok(f.videos.every(video => !video.paused));
    f.motion(true);
    assert.ok(f.videos.every(video => video.paused));
    f.click();
    await tick();
    assert.ok(f.videos.every(video => !video.paused));
    f.viewport(false);
    f.viewport(true);
    await tick();
    assert.ok(f.videos.every(video => !video.paused));
    f.click();
    f.motion(false);
    f.viewport(false);
    f.viewport(true);
    assert.ok(f.videos.every(video => video.paused));
  } finally { f.cleanup(); }
});

test('More Results handles blocked or throwing viewport playback without claiming to play', async () => {
  const f = moreResultsFixture();
  try {
    f.videos.forEach(video => { video.rejectPlayback = true; });
    f.videos[0].throwPlayback = true;
    f.viewport(true);
    await tick();
    assert.ok(f.videos.every(video => video.paused));
    assert.equal(f.button.textContent, 'Play all');
    f.videos.forEach(video => { video.rejectPlayback = false; video.throwPlayback = false; });
    f.click();
    await tick();
    assert.ok(f.videos.every(video => !video.paused));
  } finally { f.cleanup(); }
});

test('More Results cancels late play resolutions after pause, viewport exit, or cleanup', async () => {
  for (const stop of ['pause', 'viewport', 'cleanup']) {
    const f = moreResultsFixture();
    try {
      f.videos.forEach(video => { video.deferPlayback = true; });
      f.viewport(true);
      assert.equal(f.button.textContent, 'Pause all');
      if (stop === 'pause') f.click();
      if (stop === 'viewport') f.viewport(false);
      if (stop === 'cleanup') f.cleanup();
      f.videos.forEach(video => video.resolvePlayback());
      await tick();
      assert.ok(f.videos.every(video => video.paused), stop);
      if (stop !== 'cleanup') assert.equal(f.button.textContent, 'Play all');
    } finally { f.cleanup(); }
  }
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

test('paper diagrams load layered artwork and only animate with motion enabled', () => {
  const css = readFileSync(resolve(site, 'app/globals.css'), 'utf8');
  for (const entry of ['index.html', 'app/page.tsx']) {
    const page = readFileSync(resolve(site, entry), 'utf8');
    assert.match(page, /diagram-motion\.js/);
    assert.doesNotMatch(page, /-animated\.gif/);
    assert.ok(page.includes('images/overview-panels.webp'));
    const steps = [...page.matchAll(/images\/method\/([\w-]+)\.webp/g)].map(match => match[1]);
    assert.deepEqual(steps, [
      'perception', 'skill-extraction', 'topology',
      'scheduler', 'avoidance', 'sorting', 'augmentation',
      'inputs', 'policy', 'simulation', 'real-world',
    ]);
    steps.forEach((name, i) => {
      assert.ok(existsSync(resolve(site, 'public/images/method', name + '.webp')));
      assert.ok(css.includes('.method-steps img:nth-child(' + (i + 1) + ')'));
    });
  }
  assert.ok(existsSync(resolve(site, 'public/images/overview-panels.webp')));
  assert.match(css, /prefers-reduced-motion: no-preference[\s\S]*?diagram-panels[\s\S]*?diagram-arrow-one[\s\S]*?diagram-arrow-two/);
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
