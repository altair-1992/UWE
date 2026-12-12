// Floating scroll shortcuts: ▲ (top) and ▼ (latest) fade in only when there is somewhere to scroll to.
// DEBUG: buttons stuck hidden -> updateScrollButtons() runs on scroll/resize and after every paint().
// -----------------------------------------------------------
    // shows/hides the two buttons based on the window scroll position
    function updateScrollButtons() {
      const fab = document.getElementById('scroll-fab');
      if (!fab) return;
      const fromBottom = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
      fab.querySelector('.up').classList.toggle('show', window.scrollY > 400);
      fab.querySelector('.down').classList.toggle('show', fromBottom > 400);
    }
    (function initScrollButtons() {
      if (document.getElementById('scroll-fab')) return;
      document.body.append(h('div', { id: 'scroll-fab' },
        h('button', { class: 'up', type: 'button', 'aria-label': 'Scroll to top', onclick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) }, '▲'),
        h('button', { class: 'down', type: 'button', 'aria-label': 'Scroll to latest', onclick: () => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' }) }, '▼')));
      let raf = 0;
      window.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(updateScrollButtons); }, { passive: true });
      window.addEventListener('resize', updateScrollButtons);
    })();
