// Shared by the static entry and the React preview; native controls stay independent.
export function mountMoreResults(root) {
  const button = root?.querySelector('[data-more-results-toggle]');
  const videos = [...(root?.querySelectorAll('video') ?? [])];
  if (!button || !videos.length) return () => {};

  let disposed = false;
  let revision = 0;
  const setPlaying = playing => {
    button.textContent = playing ? 'Pause all' : 'Play all';
    button.setAttribute('aria-pressed', String(playing));
  };
  const update = () => {
    if (!disposed) setPlaying(videos.some(video => !video.paused));
  };
  const toggle = () => {
    const pause = button.getAttribute('aria-pressed') === 'true';
    const request = ++revision;
    if (pause) {
      videos.forEach(video => video.pause());
      update();
      return;
    }
    setPlaying(true);
    for (const video of videos) {
      video.muted = true;
      try {
        Promise.resolve(video.play()).catch(() => {
          if (!disposed && request === revision) update();
        });
      } catch {
        update();
      }
    }
  };

  button.addEventListener('click', toggle);
  for (const video of videos) {
    for (const event of ['play', 'pause', 'ended', 'error']) video.addEventListener(event, update);
  }
  update();
  return () => {
    disposed = true;
    revision++;
    button.removeEventListener('click', toggle);
    for (const video of videos) {
      for (const event of ['play', 'pause', 'ended', 'error']) video.removeEventListener(event, update);
      video.pause();
    }
  };
}
