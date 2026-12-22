// Each figure starts at its first panel when it comes into view.
(() => {
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('is-waiting', !entry.isIntersecting);
      entry.target.classList.toggle('is-playing', entry.isIntersecting);
    }
  });

  for (const diagram of document.querySelectorAll('.diagram-motion')) {
    const image = diagram.querySelector('img');
    // Keep the connectors hidden while the much larger panel image loads.
    diagram.classList.add('is-waiting');
    if (image.complete && image.naturalWidth) observer.observe(diagram);
    else if (!image.complete) {
      image.addEventListener('load', () => observer.observe(diagram), { once: true });
      image.addEventListener('error', () => diagram.classList.remove('is-waiting'), { once: true });
    } else diagram.classList.remove('is-waiting');
  }
})();
