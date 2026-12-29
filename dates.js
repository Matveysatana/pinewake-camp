const dateOf = (iso) => new Date(iso + 'T12:00:00');
const digits = (n) => String(n).padStart(2, '0');
const isoOf = (d) =>
  [d.getFullYear(), digits(d.getMonth() + 1), digits(d.getDate())].join('-');
export const formatDate = (iso) =>
  iso
    ? dateOf(iso).toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Выберите дату';
const monthOf = (iso) => iso.slice(0, 7) + '-01';

// Calendar keys follow the local date inputs. A date range ends on the day of departure.
export function calendar(root, { min, range = false, onSelect }) {
  root.innerHTML =
    '<div class="month"><button type="button" aria-label="Предыдущий месяц">‹</button><strong aria-live="polite"></strong><button type="button" aria-label="Следующий месяц">›</button></div><div class="week" aria-hidden="true">' +
    ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
      .map((day) => '<span>' + day + '</span>')
      .join('') +
    '</div><div class="days"></div>';
  const [prev, next] = root.querySelectorAll('.month button');
  const grid = root.querySelector('.days');
  const label = root.querySelector('strong');
  let page = monthOf(min),
    from = '',
    to = '',
    pending = false;
  function paint() {
    const d = dateOf(page);
    const title = d
      .toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })
      .replace(/ г\.$/, '');
    label.textContent = title.charAt(0).toUpperCase() + title.slice(1);
    prev.disabled = page <= monthOf(min);
    next.disabled = d.getFullYear() === 9999 && d.getMonth() === 11;
    const start = (d.getDay() + 6) % 7;
    grid.replaceChildren();
    const m = d.getMonth();
    while (d.getMonth() === m) {
      const value = isoOf(d);
      const day = document.createElement('button');
      day.type = 'button';
      day.textContent = d.getDate();
      day.dataset.day = value;
      day.setAttribute('aria-label', formatDate(value));
      day.setAttribute('aria-pressed', value === from || value === to);
      day.classList.toggle('within', value > from && value < to);
      day.disabled = value < min;
      if (d.getDate() === 1) day.style.gridColumnStart = start + 1;
      grid.append(day);
      d.setDate(d.getDate() + 1);
    }
  }
  function move(step) {
    const d = dateOf(page);
    d.setMonth(d.getMonth() + step);
    page = isoOf(d);
    paint();
  }
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  grid.onclick = (e) => {
    const value = e.target.dataset.day;
    if (!value || value < min) return;
    if (!range) from = value;
    else if (!pending || value <= from) {
      from = value;
      to = '';
      pending = true;
    } else {
      to = value;
      pending = false;
    }
    paint();
    grid
      .querySelector('[data-day="' + value + '"]')
      .focus({ preventScroll: true });
    onSelect(from, to);
  };
  return {
    sync(start, end = '') {
      from = start;
      to = end;
      pending = range && !!start && !end;
      page = monthOf(start >= min ? start : min);
      paint();
    },
  };
}
