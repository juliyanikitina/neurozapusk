document.querySelectorAll('[data-case-carousel]').forEach((carousel) => {
  const track = carousel.querySelector('.case-track');
  const cards = Array.from(track.children);
  const previous = carousel.querySelector('[data-case-direction="-1"]');
  const next = carousel.querySelector('[data-case-direction="1"]');
  const count = carousel.querySelector('.case-carousel-count');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = null;

  function update() {
    const viewport = track.getBoundingClientRect();
    const visible = cards.map((card, index) => {
      const rect = card.getBoundingClientRect();
      const overlap = Math.min(rect.right, viewport.right) - Math.max(rect.left, viewport.left);
      return overlap >= rect.width / 2 ? index + 1 : null;
    }).filter(Boolean);
    const first = visible[0] || 1;
    const last = visible[visible.length - 1] || first;
    count.textContent = `${first === last ? first : `${first}–${last}`} / ${cards.length}`;
    previous.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
  }

  function move(direction) {
    const left = track.getBoundingClientRect().left;
    let closest = 0;
    let distance = Infinity;
    cards.forEach((card, index) => {
      const current = Math.abs(card.getBoundingClientRect().left - left);
      if (current < distance) {
        distance = current;
        closest = index;
      }
    });
    const target = cards[Math.max(0, Math.min(cards.length - 1, closest + direction))];
    track.scrollTo({
      left: track.scrollLeft + target.getBoundingClientRect().left - left,
      behavior: reduceMotion.matches ? 'instant' : 'smooth',
    });
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('keydown', (event) => {
    if (event.target !== track || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home' || event.key === 'End') {
      track.scrollTo({left: event.key === 'Home' ? 0 : track.scrollWidth, behavior: reduceMotion.matches ? 'instant' : 'smooth'});
    } else {
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  track.addEventListener('scroll', () => {
    if (frame !== null) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      update();
    });
  }, {passive: true});
  new ResizeObserver(update).observe(track);
  update();
});
