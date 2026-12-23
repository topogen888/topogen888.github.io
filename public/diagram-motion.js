// A figure starts at its first step when it enters the viewport.
(() => {
  if (!('IntersectionObserver' in window)) return;
  const motion = matchMedia('screen and (prefers-reduced-motion: no-preference)');

  function playMethod(diagram) {
    // All layers share one timeline. Each includes its incoming connector.
    const layers = [...diagram.querySelectorAll('img')];
    const interval = 1000;
    const wipe = 600;
    const duration = (layers.length - 1) * interval + 5000;
    const timing = { duration, iterations: Infinity };
    // Move only the bottom clip edge. Artwork above it stays fully opaque.
    const hidden = 'inset(0 0 100% 0)';
    const shown = 'inset(0 0 0% 0)';
    layers.forEach((layer, i) => {
      const start = i * interval;
      layer.animate([
        { clipPath: hidden, offset: 0 },
        { clipPath: hidden, offset: start / duration },
        { clipPath: shown, offset: (start + wipe) / duration },
        { clipPath: shown, offset: 1 },
      ], timing);
    });
  }

  function updateMethod(diagram) {
    if (!diagram.classList.contains('method-steps') || !diagram.animate) return;
    for (const animation of diagram.getAnimations({ subtree: true })) animation.cancel();
    if (motion.matches && diagram.classList.contains('is-playing')) playMethod(diagram);
  }

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle('is-waiting', !isIntersecting);
      target.classList.toggle('is-playing', isIntersecting);
      updateMethod(target);
    }
  });

  motion.addEventListener('change', () => {
    document.querySelectorAll('.method-steps').forEach(updateMethod);
  });

  for (const diagram of document.querySelectorAll('.diagram-motion')) {
    diagram.classList.add('is-waiting');
    const layers = [...diagram.querySelectorAll('img')];
    Promise.all(layers.map(image => image.decode())).then(
      () => observer.observe(diagram),
      () => diagram.classList.remove('is-waiting')
    );
  }
})();
