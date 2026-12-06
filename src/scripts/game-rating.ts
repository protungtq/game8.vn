const panel = document.querySelector<HTMLElement>('[data-game-rating]');
if (panel) {
  const slug = panel.dataset.gameRating;
  const buttons = [...panel.querySelectorAll<HTMLButtonElement>('[data-rating-star]')];
  const summary = panel.querySelector<HTMLElement>('[data-rating-summary]')!;
  const status = panel.querySelector<HTMLElement>('[data-rating-status]')!;
  const key = `game-rating:${slug}`;
  const voterKey = 'game-rating-voter';

  function getSaved(key: string): string | null {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function save(key: string, value: string): boolean {
    try { localStorage.setItem(key, value); return true; } catch { return false; }
  }

  function select(score: number) {
    buttons.forEach((button, index) => {
      button.classList.toggle('filled', index < score);
      button.textContent = index < score ? '★' : '☆';
      button.setAttribute('aria-pressed', String(index + 1 === score));
    });
  }

  const previous = getSaved(key);
  if (previous) {
    const score = Number(previous.split(':')[0]);
    select(score);
    status.textContent = previous.endsWith(':local') ? `Bạn đã chọn ${score} sao · lưu trên máy này` : `Bạn đã đánh giá ${score} sao`;
  }

  for (const button of buttons) {
    button.disabled = false;
    button.addEventListener('click', async () => {
      const score = Number(button.dataset.ratingStar);
      buttons.forEach(star => star.disabled = true);
      status.textContent = 'Đang lưu…';
      try {
        const voter = getSaved(voterKey) || crypto.randomUUID();
        if (!save(voterKey, voter)) {
          select(score);
          status.textContent = `Bạn đã chọn ${score} sao · trình duyệt đang chặn bộ nhớ`;
          return;
        }
        const response = await fetch('/api/game-rating', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug, score, voter }),
        });
        if (!response.ok) throw new Error('Rating unavailable');
        const { count, average } = await response.json();
        select(score);
        save(key, `${score}:shared`);
        summary.textContent = `${average.toLocaleString('vi-VN')} / 5 · ${count} lượt đánh giá`;
        status.textContent = `Đã gửi đánh giá ${score} sao`;
      } catch {
        select(score);
        const saved = save(key, `${score}:local`);
        status.textContent = saved ? `Bạn đã chọn ${score} sao · lưu trên máy này` : 'Chưa lưu được đánh giá. Bạn có thể thử lại.';
      } finally {
        buttons.forEach(star => star.disabled = false);
      }
    });
  }
}
