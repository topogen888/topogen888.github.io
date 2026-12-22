// A figure starts at its first step when it enters the viewport.
(() => {
  if (!('IntersectionObserver' in window)) return;
  const motion = matchMedia('screen and (prefers-reduced-motion: no-preference)');

  function playMethod(diagram) {
    // All layers share one timeline. Each includes its incoming connector.
    const layers = [...diagram.querySelectorAll('img')];
    const interval = 1000;
    const duration = (layers.length - 1) * interval + 5000;
    const timing = { duration, iterations: Infinity };
    layers.forEach((layer, i) => {
      const start = i * interval;
      layer.animate([
        { opacity: 0, offset: 0 },
        { opacity: 0, offset: start / duration, easing: 'ease-in-out' },
        { opacity: 1, offset: (start + 500) / duration },
        { opacity: 1, offset: 1 },
      ], timing);
    });
    diagram.animate([
      { opacity: 1, offset: 0 },
      { opacity: 1, offset: 1 - 400 / duration },
      { opacity: 0, offset: 1 },
    ], timing);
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
