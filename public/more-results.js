// Shared by the static entry and the React preview; native controls stay independent.
export function mountMoreResults(root) {
  const button = root?.querySelector('[data-more-results-toggle]');
  const videos = [...(root?.querySelectorAll('video') ?? [])];
  if (!button || !videos.length) return () => {};

  const view = root.ownerDocument?.defaultView ?? globalThis;
  const motion = view.matchMedia?.('(prefers-reduced-motion: reduce)');
  const Observer = view.IntersectionObserver;
  let visible = !Observer;
  let manual = null;
  let disposed = false;
  let revision = 0;
  let pending = 0;
  let requestedPlaying = false;
  const update = () => {
    if (disposed) return;
    const playing = pending > 0 || videos.some(video => !video.paused);
    button.textContent = playing ? 'Pause all' : 'Play all';
    button.setAttribute('aria-pressed', String(playing));
  };
  const pause = () => {
    requestedPlaying = false;
    revision++;
    pending = 0;
    videos.forEach(video => video.pause());
    update();
  };
  const play = () => {
    requestedPlaying = true;
    const request = ++revision;
    pending = videos.length;
    update();
    for (const video of videos) {
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      const settled = () => {
        // A late play() resolution must never undo a pause, viewport exit, or unmount.
        if (disposed || !requestedPlaying) video.pause();
        if (!disposed && request === revision) {
          pending--;
          update();
        }
      };
      try {
        Promise.resolve(video.play()).then(settled, settled);
      } catch {
        settled();
      }
    }
  };
  const reconcile = () => {
    if (disposed) return;
    const shouldPlay = visible && (manual === 'play' || (manual !== 'pause' && !motion?.matches && !!Observer));
    if (shouldPlay) play();
    else pause();
  };
  const toggle = () => {
    manual = button.getAttribute('aria-pressed') === 'true' ? 'pause' : 'play';
    reconcile();
  };
  const observer = Observer ? new Observer(entries => {
    if (disposed) return;
    const entry = entries.find(entry => entry.target === root);
    if (!entry) return;
    visible = entry.isIntersecting;
    reconcile();
  }, { rootMargin: '0px', threshold: 0 }) : null;

  button.addEventListener('click', toggle);
  motion?.addEventListener('change', reconcile);
  for (const video of videos) {
    for (const event of ['play', 'pause', 'ended', 'error']) video.addEventListener(event, update);
  }
  observer?.observe(root);
  update();
  return () => {
    disposed = true;
    observer?.disconnect();
    motion?.removeEventListener('change', reconcile);
    button.removeEventListener('click', toggle);
    for (const video of videos) {
      for (const event of ['play', 'pause', 'ended', 'error']) video.removeEventListener(event, update);
    }
    pause();
  };
}
