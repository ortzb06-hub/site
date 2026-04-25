/* ==========================================================
   Onyx Pristine — Shared script
   - Hover dropdown that also works on tap (mobile)
   - Services dropdown preview-image swap
   - Sticky-nav active link helper
   ========================================================== */

(function () {
  // Mobile-friendly tap-to-open for "Services ▾"
  const triggers = document.querySelectorAll('.services-trigger');
  triggers.forEach((trigger) => {
    const li = trigger.closest('li');
    if (!li) return;

    trigger.addEventListener('click', (e) => {
      // On small screens, toggle .open instead of navigating to "#services"
      if (window.matchMedia('(max-width: 720px)').matches) {
        e.preventDefault();
        li.classList.toggle('open');
      } else {
        // On desktop, the hover already shows it. If user clicks the trigger,
        // just scroll to the services section on the home page (or stay).
        if (trigger.getAttribute('href') === '#services') {
          // default behavior — scroll
        } else {
          // do nothing — hover handles it
        }
      }
    });
  });

  // Click outside to close mobile dropdown
  document.addEventListener('click', (e) => {
    document.querySelectorAll('.has-dropdown.open').forEach((li) => {
      if (!li.contains(e.target)) li.classList.remove('open');
    });
  });

  /* ----- Services dropdown: preview pane image swap ----- */
  document.querySelectorAll('.services-dropdown').forEach((dd) => {
    const items = dd.querySelectorAll('.svc-item');
    const cards = dd.querySelectorAll('.svc-preview-card');
    if (!items.length || !cards.length) return;

    const setActive = (key) => {
      cards.forEach((c) => c.classList.toggle('is-active', c.dataset.key === key));
      items.forEach((i) => i.classList.toggle('is-active', i.dataset.previewKey === key));
    };

    // default state on first show
    setActive('default');

    items.forEach((item) => {
      const key = item.dataset.previewKey;
      if (!key) return;
      item.addEventListener('mouseenter', () => setActive(key));
      item.addEventListener('focus', () => setActive(key));
    });

    // when leaving the dropdown, fall back to default
    dd.addEventListener('mouseleave', () => setActive('default'));
  });
})();
