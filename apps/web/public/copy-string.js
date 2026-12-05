// Zero-JS CSP-safe 1-click copy handler for static Astro pages (Weekly Search Strings).
document.addEventListener('click', function (event) {
  var target = event.target;
  if (!target || typeof target.closest !== 'function') return;
  var btn = target.closest('[data-copy-text]');
  if (!btn) return;
  var text = btn.getAttribute('data-copy-text');
  if (!text || !navigator.clipboard) return;
  var original = btn.textContent;
  var copiedLabel = btn.getAttribute('data-copied-label') || original;
  navigator.clipboard
    .writeText(text)
    .then(function () {
      btn.textContent = copiedLabel;
      window.setTimeout(function () {
        btn.textContent = original;
      }, 1800);
    })
    .catch(function () {});
});
