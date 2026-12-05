// Zero-JS CSP-safe image fallback handler for static Astro pages (ADR-008).
document.addEventListener(
  'error',
  function (event) {
    var img = event.target;
    if (!img || img.tagName !== 'IMG' || !img.dataset || !img.dataset.fallbackUrls) return;
    var queue = img.dataset.fallbackUrls.split('|').filter(Boolean);
    if (queue.length === 0) {
      delete img.dataset.fallbackUrls;
      return;
    }
    var next = queue.shift();
    img.dataset.fallbackUrls = queue.join('|');
    if (next && img.getAttribute('src') !== next) {
      img.setAttribute('src', next);
    }
  },
  true
);
