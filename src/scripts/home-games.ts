const hero = document.querySelector<HTMLElement>('#hero');
if (hero) {
  const candidates = [...hero.querySelectorAll<HTMLAnchorElement>('[data-slide]')].map((slide) => ({
    slug: slide.dataset.slide!,
    slide,
  }));
  const dots = new Map([...hero.querySelectorAll<HTMLButtonElement>('[data-dot]')].map((dot) => [dot.dataset.dot!, dot]));
  const playlist = new Map([...hero.querySelectorAll<HTMLButtonElement>('[data-pl]')].map((button) => [button.dataset.pl!, button]));
  let active = '';
  let rotation: number | undefined;

  function show(slug: string) {
    active = slug;
    for (const { slug: candidate, slide } of candidates) {
      const on = candidate === slug;
      slide.classList.toggle('opacity-100', on);
      slide.classList.toggle('z-10', on);
      slide.classList.toggle('opacity-0', !on);
      slide.classList.toggle('pointer-events-none', !on);
      slide.setAttribute('aria-hidden', String(!on));
      slide.tabIndex = on ? 0 : -1;

      const dot = dots.get(candidate)!;
      dot.setAttribute('aria-pressed', String(on));
      dot.classList.toggle('w-6', on);
      dot.classList.toggle('w-1.5', !on);
      dot.classList.toggle('bg-tap', on);
      dot.classList.toggle('bg-black/20', !on);
      dot.classList.toggle('dark:bg-white/30', !on);
      const button = playlist.get(candidate)!;
      if (on && document.activeElement === button) slide.focus({ preventScroll: true });
      button.hidden = on;
    }
  }

  // Chỉ dừng tự chạy khi rê chuột trên máy có chuột thật; trên cảm ứng
  // :hover dính lại sau lần chạm đầu tiên nên sẽ kẹt luôn vòng xoay.
  const canHover = window.matchMedia('(hover: hover)').matches;

  function restart() {
    window.clearInterval(rotation);
    if (candidates.length < 2 || document.hidden || !hero || hero.matches(':focus-within') || (canHover && hero.matches(':hover'))) return;
    rotation = window.setInterval(() => {
      const index = candidates.findIndex(({ slug }) => slug === active);
      show(candidates[(index + 1) % candidates.length].slug);
    }, 10_000);
  }

  for (const [slug, button] of [...dots, ...playlist]) {
    button.addEventListener('click', () => { show(slug); restart(); });
  }

  const viewport = hero.querySelector<HTMLElement>('.hero-viewport');
  if (viewport && candidates.length > 1) {
    let drag: { id: number; x: number; y: number } | undefined;
    let suppressClick = false;

    viewport.addEventListener('dragstart', event => event.preventDefault());
    viewport.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      suppressClick = false;
      (event.target as Element).setPointerCapture(event.pointerId);
      window.clearInterval(rotation);
    });
    viewport.addEventListener('pointerup', event => {
      if (drag?.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag = undefined;
      suppressClick = Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.2;
      if (suppressClick) {
        const current = candidates.findIndex(({ slug }) => slug === active);
        const offset = dx < 0 ? 1 : -1;
        show(candidates[(current + offset + candidates.length) % candidates.length].slug);
      }
      restart();
    });
    viewport.addEventListener('lostpointercapture', event => {
      if (drag?.id !== event.pointerId) return;
      drag = undefined;
      restart();
    });
    viewport.addEventListener('click', event => {
      if (suppressClick && event.detail) {
        event.preventDefault();
        suppressClick = false;
      }
    }, true);
  }
  if (canHover) {
    hero.addEventListener('mouseenter', () => window.clearInterval(rotation));
    hero.addEventListener('mouseleave', restart);
  }
  hero.addEventListener('focusin', restart);
  hero.addEventListener('focusout', () => window.setTimeout(restart));
  document.addEventListener('visibilitychange', restart);
  window.addEventListener('pageshow', restart);
  if (candidates.length) show(candidates[0].slug);
  restart();
}


const hotTrack = document.querySelector<HTMLElement>('[data-hot-track]');
if (hotTrack) {
  let drag: { id: number; x: number; scrollLeft: number } | undefined;
  let suppressClick = false;

  const updateDraggable = () => {
    hotTrack.toggleAttribute('data-draggable', hotTrack.scrollWidth > hotTrack.clientWidth + 1);
  };
  updateDraggable();
  new ResizeObserver(updateDraggable).observe(hotTrack);

  hotTrack.addEventListener('dragstart', event => event.preventDefault());
  hotTrack.addEventListener('pointerdown', event => {
    suppressClick = false;
    if (event.pointerType !== 'mouse' || event.button !== 0 || !event.isPrimary ||
      !hotTrack.hasAttribute('data-draggable')) return;

    drag = { id: event.pointerId, x: event.clientX, scrollLeft: hotTrack.scrollLeft };
  });

  hotTrack.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const offset = event.clientX - drag.x;
    if (!suppressClick && Math.abs(offset) < 6) return;
    if (!suppressClick) {
      suppressClick = true;
      hotTrack.setAttribute('data-dragging', '');
      hotTrack.setPointerCapture(event.pointerId);
    }
    hotTrack.scrollLeft = drag.scrollLeft - offset;
  });

  const endDrag = (event: PointerEvent) => {
    if (drag?.id !== event.pointerId) return;
    drag = undefined;
    hotTrack.removeAttribute('data-dragging');
  };
  hotTrack.addEventListener('pointerup', endDrag);
  hotTrack.addEventListener('pointercancel', endDrag);
  hotTrack.addEventListener('lostpointercapture', endDrag);
  hotTrack.addEventListener('pointerleave', event => {
    if (!suppressClick) endDrag(event);
  });
  hotTrack.addEventListener('click', event => {
    if (suppressClick && event.detail > 0) {
      event.preventDefault();
      suppressClick = false;
    }
  }, true);
}
