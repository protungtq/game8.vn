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
      button.setAttribute('aria-pressed', String(on));
      for (const cls of ['bg-tap/10', 'ring-1', 'ring-inset', 'ring-tap/35']) button.classList.toggle(cls, on);
      for (const cls of ['hover:bg-black/5', 'dark:hover:bg-white/5']) button.classList.toggle(cls, !on);
    }
  }

  // Chỉ dừng tự chạy khi rê chuột trên máy có chuột thật; trên cảm ứng
  // :hover dính lại sau lần chạm đầu tiên nên sẽ kẹt luôn vòng xoay.
  const canHover = window.matchMedia('(hover: hover)').matches;

  function restart() {
    window.clearInterval(rotation);
    if (candidates.length < 2 || document.hidden || !hero || (canHover && hero.matches(':hover'))) return;
    rotation = window.setInterval(() => {
      const index = candidates.findIndex(({ slug }) => slug === active);
      show(candidates[(index + 1) % candidates.length].slug);
    }, 10_000);
  }

  for (const [slug, button] of [...dots, ...playlist]) {
    button.addEventListener('click', () => { show(slug); restart(); });
  }

  // Vuốt ngang trên cảm ứng để chuyển slide (mobile). Chỉ nhận vuốt ngang
  // rõ ràng (tối thiểu 50px, ngang trội hơn dọc) để không chặn cuộn trang.
  const viewport = hero.querySelector<HTMLElement>('.hero-viewport');
  if (viewport) {
    let startX = 0;
    let startY = 0;
    let tracking = false;
    let swiped = false;
    const SWIPE_MIN = 50;

    const step = (dir: 1 | -1) => {
      const index = candidates.findIndex(({ slug }) => slug === active);
      const next = candidates[(index + dir + candidates.length) % candidates.length];
      if (next) { show(next.slug); restart(); }
    };

    viewport.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse') return;
      tracking = true;
      swiped = false;
      startX = event.clientX;
      startY = event.clientY;
    });
    viewport.addEventListener('pointermove', (event) => {
      if (!tracking) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (!swiped && Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(dy)) {
        swiped = true;
        tracking = false;
        step(dx < 0 ? 1 : -1);
      }
    });
    const stopTracking = () => { tracking = false; };
    viewport.addEventListener('pointerup', stopTracking);
    viewport.addEventListener('pointercancel', stopTracking);
    // Chặn click bấm nhầm vào link của slide ngay sau cú vuốt.
    viewport.addEventListener('click', (event) => {
      if (swiped) { event.preventDefault(); event.stopPropagation(); swiped = false; }
    }, true);
  }
  if (canHover) {
    hero.addEventListener('mouseenter', () => window.clearInterval(rotation));
    hero.addEventListener('mouseleave', restart);
  }
  document.addEventListener('visibilitychange', restart);
  window.addEventListener('pageshow', restart);
  if (candidates.length) show(candidates[0].slug);
  restart();
}
